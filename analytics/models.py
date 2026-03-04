from django.db import models
from messages.models import Message


class Analytics(models.Model):
    """Analytics Model for Message Performance"""
    message = models.OneToOneField(Message, on_delete=models.CASCADE, related_name='analytics')
    views = models.IntegerField(default=0)
    likes = models.IntegerField(default=0)
    comments = models.IntegerField(default=0)
    shares = models.IntegerField(default=0)
    reach = models.IntegerField(default=0)
    engagement_rate = models.FloatField(default=0.0)
    
    last_updated = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Analytics'
        verbose_name_plural = 'Analytics'
        ordering = ['-created_at']

    def __str__(self):
        return f"Analytics for {self.message.title}"

    def calculate_engagement_rate(self):
        """Calculate engagement rate"""
        if self.reach > 0:
            engagement = (self.likes + self.comments + self.shares) / self.reach * 100
            self.engagement_rate = round(engagement, 2)
            self.save()
        return self.engagement_rate
