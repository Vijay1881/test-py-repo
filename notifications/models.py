from django.db import models
from users.models import User


class Notification(models.Model):
    """Notification Model"""
    NOTIFICATION_TYPES = [
        ('message_posted', 'Message Posted'),
        ('message_failed', 'Message Failed'),
        ('scheduled_post', 'Scheduled Post'),
        ('analytics_update', 'Analytics Update'),
        ('account_connected', 'Account Connected'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, choices=NOTIFICATION_TYPES)
    title = models.CharField(max_length=255)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    data = models.JSONField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    read_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['is_read']),
        ]

    def __str__(self):
        return f"{self.title} - {self.user.username}"
