from rest_framework import serializers
from .models import AudienceGroup
from clients.serializers import ClientSerializer


class AudienceGroupSerializer(serializers.ModelSerializer):
    clients = ClientSerializer(many=True, read_only=True)

    class Meta:
        model = AudienceGroup
        fields = ['id', 'name', 'clients', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']
