from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserViewSet

router = DefaultRouter()
router.register(r'', UserViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('register/', UserViewSet.as_view({'post': 'register'}), name='user-register'),
    path('login/', UserViewSet.as_view({'post': 'login'}), name='user-login'),
    path('me/', UserViewSet.as_view({'get': 'me'}), name='user-me'),
    path('change-password/', UserViewSet.as_view({'put': 'change_password'}), name='change-password'),
]

