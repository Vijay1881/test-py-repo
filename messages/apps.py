from django.apps import AppConfig


class MessagesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'messages'
    label = 'broadcasts'  # Changed label to avoid conflict with django.contrib.messages
