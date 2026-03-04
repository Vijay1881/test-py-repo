from rest_framework import serializers
from .models import Message
from social.serializers import SocialAccountSerializer
from social.models import SocialAccount
from audiences.serializers import AudienceGroupSerializer
from audiences.models import AudienceGroup


class MessageSerializer(serializers.ModelSerializer):
    social_accounts = SocialAccountSerializer(many=True, read_only=True)
    social_account_ids = serializers.PrimaryKeyRelatedField(
        queryset=SocialAccount.objects.all(), many=True, write_only=True, source='social_accounts'
    )

    audience_groups = AudienceGroupSerializer(many=True, read_only=True)
    audience_group_ids = serializers.PrimaryKeyRelatedField(
        queryset=AudienceGroup.objects.all(), many=True, write_only=True, source='audience_groups'
    )

    class Meta:
        model = Message
        fields = ['id', 'title', 'content', 'image', 'scheduled_time', 'status', 'client', 
                  'social_accounts', 'social_account_ids', 'audience_groups', 'audience_group_ids',
                  'is_active', 'created_at', 'updated_at', 'posted_at',
                  'is_recurring', 'frequency', 'recurrence_interval', 'recurrence_end_date', 'next_post_time']
        read_only_fields = ['id', 'created_at', 'updated_at', 'posted_at']


class MessageDetailSerializer(MessageSerializer):
    """Extended serializer for detailed message retrieval with all related data."""
    social_accounts = SocialAccountSerializer(many=True, read_only=True)
    audience_groups = AudienceGroupSerializer(many=True, read_only=True)

    class Meta(MessageSerializer.Meta):
        fields = MessageSerializer.Meta.fields

