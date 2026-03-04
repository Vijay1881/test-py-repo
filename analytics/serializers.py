from rest_framework import serializers
from .models import Analytics


class AnalyticsSerializer(serializers.ModelSerializer):
    message_title = serializers.CharField(source='message.title', read_only=True)

    class Meta:
        model = Analytics
        fields = ['id', 'message', 'message_title', 'views', 'likes', 'comments', 'shares', 
                  'reach', 'engagement_rate', 'created_at', 'last_updated']
        read_only_fields = ['id', 'created_at', 'last_updated', 'engagement_rate']

