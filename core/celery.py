"""
Celery configuration for Social Media Broadcast
"""
import os
from celery import Celery
from celery.schedules import crontab

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

app = Celery('core')

# Load configuration from Django settings with CELERY namespace
app.config_from_object('django.conf:settings', namespace='CELERY')

# Auto-discover tasks from all registered Django apps
app.autodiscover_tasks()

# Celery Beat Schedule - Periodic Tasks
app.conf.beat_schedule = {
    'check-scheduled-messages-every-minute': {
        'task': 'messages.tasks.process_scheduled_messages',
        'schedule': crontab(minute='*'),  # Every minute
    },
    'update-analytics-every-hour': {
        'task': 'analytics.tasks.update_analytics',
        'schedule': crontab(minute=0),  # Every hour
    },
    'send-daily-report': {
        'task': 'notifications.tasks.send_daily_report',
        'schedule': crontab(hour=9, minute=0),  # 9 AM daily
    },
}

@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}')

