from rest_framework import serializers
from .models import Client


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = ['id', 'name', 'company', 'email', 'phone', 'address', 'is_active', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class ClientDetailSerializer(ClientSerializer):
    """Extended serializer for detailed client retrieval with full information."""

    class Meta(ClientSerializer.Meta):
        fields = ClientSerializer.Meta.fields

