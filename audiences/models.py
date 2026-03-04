from django.db import models
from django.conf import settings
from clients.models import Client


class AudienceGroup(models.Model):
    """Group of clients or other recipients"""
    name = models.CharField(max_length=255)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='audience_groups'
    )
    clients = models.ManyToManyField(Client, blank=True, related_name='audience_groups')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Audience Group'
        verbose_name_plural = 'Audience Groups'

    def __str__(self):
        return self.name
