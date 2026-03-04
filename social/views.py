from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import SocialAccount
from .serializers import SocialAccountSerializer, SocialAccountDetailSerializer


class SocialAccountViewSet(viewsets.ModelViewSet):
    serializer_class = SocialAccountSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return SocialAccountDetailSerializer
        return SocialAccountSerializer

    def get_queryset(self):
        """Only show social accounts of the current user"""
        return SocialAccount.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        """Set the current user when creating social account"""
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'])
    def disconnect(self, request, pk=None):
        """Disconnect a social media account"""
        social_account = self.get_object()
        social_account.is_active = False
        social_account.save()
        return Response({'message': 'Social account disconnected'})

    @action(detail=True, methods=['post'])
    def reconnect(self, request, pk=None):
        """Reconnect a social media account"""
        social_account = self.get_object()
        social_account.is_active = True
        social_account.save()
        return Response({'message': 'Social account reconnected'})


