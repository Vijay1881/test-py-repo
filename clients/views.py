from rest_framework import viewsets, permissions, filters
from .models import Client
from .serializers import ClientSerializer, ClientDetailSerializer


class ClientViewSet(viewsets.ModelViewSet):
    serializer_class = ClientSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'company', 'email']
    ordering_fields = ['created_at', 'name']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ClientDetailSerializer
        return ClientSerializer


    def get_queryset(self):
        """Only show clients created by the current user"""
        return Client.objects.filter(created_by=self.request.user)

    def perform_create(self, serializer):
        """Set the current user as created_by"""
        serializer.save(created_by=self.request.user)


