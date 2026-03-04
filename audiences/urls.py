from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AudienceGroupViewSet

router = DefaultRouter()
router.register(r'', AudienceGroupViewSet, basename='audiencegroup')

urlpatterns = [
    path('', include(router.urls)),
]
