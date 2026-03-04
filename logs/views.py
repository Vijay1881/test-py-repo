from rest_framework import viewsets, permissions
from .models import Log
from .serializers import LogSerializer


class LogViewSet(viewsets.ReadOnlyModelViewSet):
    """Allow users to view their own log entries"""

    serializer_class = LogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Log.objects.filter(user=self.request.user)
