from rest_framework import viewsets, permissions, filters
from .models import AudienceGroup
from .serializers import AudienceGroupSerializer


class AudienceGroupViewSet(viewsets.ModelViewSet):
    serializer_class = AudienceGroupSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name']
    ordering_fields = ['created_at', 'name']
    ordering = ['-created_at']

    def get_queryset(self):
        return AudienceGroup.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
