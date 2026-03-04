from django.db import models
from django.conf import settings


class Log(models.Model):
    """Simple audit/error logging model"""

    LEVEL_CHOICES = [
        ('debug', 'Debug'),
        ('info', 'Info'),
        ('warning', 'Warning'),
        ('error', 'Error'),
        ('critical', 'Critical'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='logs'
    )
    log_level = models.CharField(max_length=10, choices=LEVEL_CHOICES)
    action = models.CharField(max_length=255)
    message = models.TextField()
    error_details = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Log Entry'
        verbose_name_plural = 'Log Entries'

    def __str__(self):
        return f"[{self.log_level.upper()}] {self.action} - {self.user}"