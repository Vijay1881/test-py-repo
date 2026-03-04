from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum, Avg
from .models import Analytics
from .serializers import AnalyticsSerializer
from messages.models import Message


class AnalyticsViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AnalyticsSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """Only show analytics for messages created by the current user"""
        return Analytics.objects.filter(message__user=self.request.user)

    @action(detail=False, methods=['get'])
    def summary(self, request):
        """Get analytics summary"""
        analytics = self.get_queryset()
        
        summary = {
            'total_views': analytics.aggregate(Sum('views'))['views__sum'] or 0,
            'total_likes': analytics.aggregate(Sum('likes'))['likes__sum'] or 0,
            'total_comments': analytics.aggregate(Sum('comments'))['comments__sum'] or 0,
            'total_shares': analytics.aggregate(Sum('shares'))['shares__sum'] or 0,
            'average_engagement': analytics.aggregate(Avg('engagement_rate'))['engagement_rate__avg'] or 0,
        }
        return Response(summary)

    @action(detail=False, methods=['get'])
    def top_performing(self, request):
        """Get top performing messages"""
        analytics = self.get_queryset().order_by('-engagement_rate')[:5]
        serializer = self.get_serializer(analytics, many=True)
        return Response(serializer.data)


