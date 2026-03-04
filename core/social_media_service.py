from django.conf import settings
import requests
from django.utils import timezone
from messages.models import Message
from notifications.models import Notification
from logs.models import Log

class FacebookAPI:
    """Facebook Graph API Integration"""
    
    def __init__(self, access_token):
        self.access_token = access_token
        self.base_url = f"https://graph.facebook.com/{settings.FACEBOOK_API_VERSION}"
    
    def post_message(self, message_obj):
        """Post message to Facebook"""
        try:
            data = {
                'message': message_obj.content,
                'access_token': self.access_token
            }
            if message_obj.image:
                data['picture'] = message_obj.image.url
            
            response = requests.post(
                f"{self.base_url}/me/feed",
                data=data
            )
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            raise Exception(f"Facebook API Error: {str(e)}")


class InstagramAPI:
    """Instagram Graph API Integration"""
    
    def __init__(self, access_token):
        self.access_token = access_token
        self.base_url = f"https://graph.instagram.com/{settings.FACEBOOK_API_VERSION}"
    
    def post_message(self, message_obj):
        """Post message to Instagram"""
        try:
            data = {
                'caption': message_obj.content,
                'access_token': self.access_token
            }
            if message_obj.image:
                data['image_url'] = message_obj.image.url
            
            response = requests.post(
                f"{self.base_url}/me/media",
                data=data
            )
            response.raise_for_status()
            return response.json()
        except requests.RequestException as e:
            raise Exception(f"Instagram API Error: {str(e)}")


class SocialMediaService:
    """Service to handle all social media operations"""
    
    @staticmethod
    def post_to_platform(platform, access_token, message_obj):
        """Route to appropriate platform API"""
        try:
            if platform == 'facebook':
                api = FacebookAPI(access_token)
                return api.post_message(message_obj)
            elif platform == 'instagram':
                api = InstagramAPI(access_token)
                return api.post_message(message_obj)
            else:
                raise ValueError(f"Unsupported platform: {platform}")
        except Exception as e:
            Log.objects.create(
                user=message_obj.user,
                log_level='error',
                action='post_to_social_media',
                message=f"Failed to post to {platform}",
                error_details={'error': str(e)}
            )
            raise

