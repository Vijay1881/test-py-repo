from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Message
from .serializers import MessageSerializer, MessageDetailSerializer


class MessageViewSet(viewsets.ModelViewSet):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'content', 'audience_groups__name']
    ordering_fields = ['created_at', 'scheduled_time', 'status']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return MessageDetailSerializer
        return MessageSerializer

    def get_queryset(self):
        """Only show messages created by the current user"""
        return Message.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        """Set the current user when creating message"""
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def drafts(self, request):
        """Get all draft messages"""
        drafts = self.get_queryset().filter(status='draft')
        serializer = self.get_serializer(drafts, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def scheduled(self, request):
        """Get all scheduled messages"""
        scheduled = self.get_queryset().filter(status='scheduled')
        serializer = self.get_serializer(scheduled, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def posted(self, request):
        """Get all posted messages"""
        posted = self.get_queryset().filter(status='posted')
        serializer = self.get_serializer(posted, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def publish_now(self, request, pk=None):
        """Publish message immediately"""
        message = self.get_object()
        if message.status in ['posted', 'failed']:
            return Response({'error': 'Message already posted or failed'}, status=status.HTTP_400_BAD_REQUEST)
        
        message.status = 'posted'
        message.posted_at = timezone.now()
        message.save()
        return Response({'message': 'Message published successfully'})

    @action(detail=True, methods=['post'])
    def schedule_message(self, request, pk=None):
        """Schedule message for later"""
        message = self.get_object()
        new_time = request.data.get('scheduled_time')
        
        if not new_time:
            return Response({'error': 'scheduled_time is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        message.scheduled_time = new_time
        message.status = 'scheduled'
        message.save()
        return Response({'message': 'Message scheduled successfully'})

    @action(detail=True, methods=['delete'])
    def cancel(self, request, pk=None):
        """Cancel a scheduled message"""
        message = self.get_object()
        if message.status not in ['draft', 'scheduled']:
            return Response({'error': 'Cannot cancel posted messages'}, status=status.HTTP_400_BAD_REQUEST)
        
        message.status = 'cancelled'
        message.save()
        return Response({'message': 'Message cancelled'})

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        """Get dashboard statistics"""
        user_messages = self.get_queryset()
        
        return Response({
            'total_messages': user_messages.count(),
            'draft_messages': user_messages.filter(status='draft').count(),
            'scheduled_messages': user_messages.filter(status='scheduled').count(),
            'posted_messages': user_messages.filter(status='posted').count(),
            'failed_messages': user_messages.filter(status='failed').count(),
        })


