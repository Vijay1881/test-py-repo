"""
Celery tasks for message scheduling and posting
"""
from celery import shared_task
from django.utils import timezone
from django.core.mail import send_mass_mail
from messages.models import Message
from notifications.models import Notification
from analytics.models import Analytics
from logs.models import Log
from core.social_media_service import SocialMediaService
import logging

logger = logging.getLogger(__name__)

@shared_task(bind=True, max_retries=3)
def process_scheduled_messages(self):
    """
    Check for scheduled messages and post them
    Runs every minute via Celery Beat
    """
    try:
        now = timezone.now()
        
        # Get all scheduled messages that are past their scheduled time
        messages_to_post = Message.objects.filter(
            status='scheduled',
            scheduled_time__lte=now,
            is_active=True
        )
        
        for message in messages_to_post:
            try:
                post_message_to_social_media.delay(message.id)
            except Exception as e:
                logger.error(f"Failed to queue message {message.id}: {str(e)}")
                Task.objects.create(
                    user=message.user,
                    log_level='error',
                    action='post_scheduled_message',
                    message=f"Failed to post message {message.id}",
                    error_details={'error': str(e)}
                )
        
        return f"Processed {messages_to_post.count()} scheduled messages"
    
    except Exception as e:
        logger.error(f"Error in process_scheduled_messages: {str(e)}")
        raise self.retry(exc=e, countdown=60)  # Retry after 60 seconds


@shared_task(bind=True, max_retries=5)
def post_message_to_social_media(self, message_id):
    """
    Post a single message to all connected social media accounts
    """
    try:
        message = Message.objects.get(id=message_id)
        
        # Get all social accounts for this message
        social_accounts = message.social_accounts.filter(is_active=True)
        
        if not social_accounts.exists():
            message.status = 'failed'
            message.save()
            notify_user(
                message.user,
                'post_failed',
                'No active social accounts',
                f"Message '{message.title}' has no active accounts to post to"
            )
            return False
        
        posted_count = 0
        failed_platforms = []
        
        for account in social_accounts:
            try:
                response = SocialMediaService.post_to_platform(
                    account.platform,
                    account.access_token,
                    message
                )
                
                posted_count += 1
                logger.info(f"Posted to {account.platform}: {response}")
                
                # Refresh analytics
                Analytics.objects.get_or_create(message=message)
                
            except Exception as e:
                logger.error(f"Failed to post to {account.platform}: {str(e)}")
                failed_platforms.append(account.platform)
                Log.objects.create(
                    user=message.user,
                    log_level='error',
                    action='post_to_social_platform',
                    message=f"Failed to post to {account.platform}",
                    error_details={'error': str(e), 'platform': account.platform}
                )
        
        # Update message status
        if posted_count > 0:
            message.status = 'posted'
            message.posted_at = timezone.now()
            message.save()
            
            notify_user(
                message.user,
                'message_posted',
                'Message Posted Successfully',
                f"Your message '{message.title}' has been posted to {posted_count} platform(s)"
            )
        else:
            message.status = 'failed'
            message.save()
            notify_user(
                message.user,
                'message_failed',
                'Message Posting Failed',
                f"Failed to post message '{message.title}' to any platform"
            )
        
        return True
    
    except Message.DoesNotExist:
        logger.error(f"Message {message_id} not found")
        return False
    
    except Exception as e:
        logger.error(f"Error posting message {message_id}: {str(e)}")
        if self.request.retries < self.max_retries:
            raise self.retry(exc=e, countdown=60 * (self.request.retries + 1))
        else:
            message = Message.objects.get(id=message_id)
            message.status = 'failed'
            message.save()
            return False


@shared_task
def send_email_notification(user_id, email_type, context):
    """
    Send email notifications to users
    """
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    try:
        user = User.objects.get(id=user_id)
        
        email_templates = {
            'message_posted': {
                'subject': 'Your message has been posted!',
                'body': f"Your message '{context.get('title')}' has been successfully posted to social media."
            },
            'message_failed': {
                'subject': 'Message posting failed',
                'body': f"Failed to post message '{context.get('title')}'. Please check your social media accounts."
            },
            'daily_report': {
                'subject': 'Daily Social Media Report',
                'body': f"Your daily statistics: {context}"
            }
        }
        
        template = email_templates.get(email_type, {})
        
        send_mass_mail((
            (
                template.get('subject', 'Notification'),
                template.get('body', ''),
                'noreply@socialmediabcast.com',
                [user.email],
            ),
        ))
        
        logger.info(f"Email sent to {user.email} for {email_type}")
        return True
    
    except User.DoesNotExist:
        logger.error(f"User {user_id} not found")
        return False
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return False


@shared_task
def update_analytics_for_message(message_id):
    """
    Update analytics for a posted message by fetching data from social media APIs.
    Attempts to gather engagement metrics from Facebook and Instagram.
    
    NOTE: Analytics implementation is currently stubbed. Real data requires:
    - Valid Facebook/Instagram API credentials
    - User permission tokens with analytics scope
    - API v18.0 or compatible version
    
    Current implementation creates placeholder records only.
    """
    try:
        message = Message.objects.get(id=message_id)
        analytics, created = Analytics.objects.get_or_create(message=message)
        
        # Placeholder: Real analytics would fetch from social media APIs
        # Example of what real implementation might do:
        # for account in message.social_accounts.all():
        #     if account.platform == 'facebook':
        #         fb_api = FacebookAPI(account.access_token)
        #         data = fb_api.get_post_analytics(post_id)
        #         analytics.reach = data.get('reach', 0)
        #         analytics.impressions = data.get('impressions', 0)
        #         analytics.engagement = data.get('engagement_rate', 0)
        #     elif account.platform == 'instagram':
        #         ig_api = InstagramAPI(account.access_token)
        #         data = ig_api.get_media_insights(media_id)
        #         analytics.reach = data.get('reach', 0)
        #         analytics.impressions = data.get('impressions', 0)
        
        analytics.save()
        logger.info(f"Updated analytics for message {message_id}")
        return True
    
    except Message.DoesNotExist:
        logger.error(f"Message {message_id} not found")
        return False
    except Exception as e:
        logger.error(f"Failed to update analytics: {str(e)}")
        return False


@shared_task
def send_daily_report_task():
    """
    Send daily report to all active users
    Scheduled for 9 AM daily
    """
    from django.contrib.auth import get_user_model
    User = get_user_model()
    
    active_users = User.objects.filter(is_active=True)
    
    for user in active_users:
        try:
            messages_count = Message.objects.filter(user=user, status='posted').count()
            
            context = {
                'messages_posted': messages_count,
                'date': timezone.now().date()
            }
            
            send_email_notification.delay(user.id, 'daily_report', context)
        
        except Exception as e:
            logger.error(f"Failed to send daily report to {user.username}: {str(e)}")
    
    logger.info(f"Daily report sent to {active_users.count()} users")
    return True


def notify_user(user, notification_type, title, message_text):
    """
    Helper function to create in-app notifications
    """
    try:
        Notification.objects.create(
            user=user,
            notification_type=notification_type,
            title=title,
            message=message_text
        )
    except Exception as e:
        logger.error(f"Failed to create notification: {str(e)}")

