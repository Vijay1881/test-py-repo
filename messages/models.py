from django.db import models
from users.models import User
from clients.models import Client
from social.models import SocialAccount


class Message(models.Model):
    """Message/Post Model"""
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('scheduled', 'Scheduled'),
        ('posted', 'Posted'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]
    
    FREQUENCY_CHOICES = [
        ('once', 'Once'),
        ('daily', 'Daily'),
        ('weekly', 'Weekly'),
        ('monthly', 'Monthly'),
        ('custom', 'Custom Interval (in hours)'),
    ]
    
    title = models.CharField(max_length=255)
    content = models.TextField()
    image = models.ImageField(upload_to='messages/', null=True, blank=True)
    scheduled_time = models.DateTimeField(help_text="Initial publish datetime")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='messages')
    client = models.ForeignKey(Client, on_delete=models.SET_NULL, null=True, blank=True, related_name='messages')
    social_accounts = models.ManyToManyField(SocialAccount, related_name='messages')
    audience_groups = models.ManyToManyField(
        'audiences.AudienceGroup',
        blank=True,
        related_name='messages'
    )
    
    # Recurring post fields (PHASE 2)
    is_recurring = models.BooleanField(
        default=False,
        help_text="Enable recurring posting"
    )
    frequency = models.CharField(
        max_length=20,
        choices=FREQUENCY_CHOICES,
        default='once',
        help_text="How often to post: once, daily, weekly, monthly, or custom interval"
    )
    recurrence_interval = models.IntegerField(
        null=True,
        blank=True,
        help_text="For custom frequency: number of hours between posts"
    )
    recurrence_end_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text="When recurring posts should stop (optional)"
    )
    next_post_time = models.DateTimeField(
        null=True,
        blank=True,
        help_text="Next scheduled time for recurring posts"
    )
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    posted_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Message'
        verbose_name_plural = 'Messages'
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['status', 'scheduled_time']),
            models.Index(fields=['is_recurring', 'next_post_time']),
        ]

    def __str__(self):
        return self.title
