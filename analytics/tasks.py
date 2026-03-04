"""
Celery tasks for analytics
"""
from celery import shared_task
from analytics.models import Analytics
from messages.models import Message
import logging

logger = logging.getLogger(__name__)

@shared_task
def update_analytics():
    """
    Update analytics for all posted messages
    Runs every hour via Celery Beat
    """
    try:
        posted_messages = Message.objects.filter(status='posted', is_active=True)
        
        for message in posted_messages:
            analytics, created = Analytics.objects.get_or_create(message=message)
            
            # TODO: Fetch real analytics from social media APIs
            # This is where you'd call Facebook/Instagram APIs to get:
            # - views
            # - likes
            # - comments
            # - shares
            # - reach
            
            if created or not analytics.last_updated:
                analytics.calculate_engagement_rate()
        
        logger.info(f"Updated analytics for {posted_messages.count()} messages")
        return f"Analytics updated for {posted_messages.count()} messages"
    
    except Exception as e:
        logger.error(f"Error updating analytics: {str(e)}")
        raise

