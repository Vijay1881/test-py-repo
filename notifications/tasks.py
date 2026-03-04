"""
Celery tasks for notifications
"""
from celery import shared_task
from django.contrib.auth import get_user_model
from django.core.mail import send_mass_mail
from notifications.models import Notification
from messages.models import Message
from django.utils import timezone
import logging

User = get_user_model()
logger = logging.getLogger(__name__)

@shared_task
def send_daily_report():
    """
    Send daily report email to all active users
    Scheduled for 9 AM daily via Celery Beat
    """
    try:
        active_users = User.objects.filter(is_active=True)
        email_list = []
        
        for user in active_users:
            try:
                # Get today's statistics
                today = timezone.now().date()
                messages_posted = Message.objects.filter(
                    user=user,
                    status='posted',
                    posted_at__date=today
                ).count()
                
                messages_scheduled = Message.objects.filter(
                    user=user,
                    status='scheduled',
                    posted_at__date=today
                ).count()
                
                body = f"""
Today's Report:
Messages Posted: {messages_posted}
Messages Scheduled: {messages_scheduled}

View your complete dashboard at: http://localhost:3000/dashboard
"""
                
                email_list.append((
                    'Daily Social Media Broadcast Report',
                    body,
                    'noreply@socialmediabcast.com',
                    [user.email]
                ))
                
                # Create in-app notification
                Notification.objects.create(
                    user=user,
                    notification_type='analytics_update',
                    title='Daily Report',
                    message=f"Today: {messages_posted} posted, {messages_scheduled} scheduled"
                )
            
            except Exception as e:
                logger.error(f"Error processing user {user.id}: {str(e)}")
        
        # Send all emails
        if email_list:
            send_mass_mail(tuple(email_list))
            logger.info(f"Daily report sent to {len(email_list)} users")
        
        return f"Daily report sent to {len(email_list)} users"
    
    except Exception as e:
        logger.error(f"Error in send_daily_report: {str(e)}")
        raise


@shared_task
def send_notification_email(notification_id):
    """
    Send notification via email
    """
    try:
        notification = Notification.objects.get(id=notification_id)
        
        send_mass_mail((
            (
                notification.title,
                notification.message,
                'noreply@socialmediabcast.com',
                [notification.user.email]
            ),
        ))
        
        logger.info(f"Notification {notification_id} sent via email")
        return True
    
    except Notification.DoesNotExist:
        logger.error(f"Notification {notification_id} not found")
        return False
    except Exception as e:
        logger.error(f"Failed to send notification: {str(e)}")
        return False


@shared_task
def cleanup_old_notifications(days=30):
    """
    Delete old read notifications to keep database clean
    Runs weekly
    """
    try:
        from datetime import timedelta
        cutoff_date = timezone.now() - timedelta(days=days)
        
        deleted_count, _ = Notification.objects.filter(
            is_read=True,
            created_at__lt=cutoff_date
        ).delete()
        
        logger.info(f"Cleaned up {deleted_count} old notifications")
        return f"Cleaned up {deleted_count} old notifications"
    
    except Exception as e:
        logger.error(f"Error cleaning up notifications: {str(e)}")
        raise

