from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient, APITestCase
from datetime import timedelta
from .models import Message
from clients.models import Client
from social.models import SocialAccount

User = get_user_model()


class MessageCreationTests(APITestCase):
    """Test message creation endpoint"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.messages_url = reverse('message-list')
        self.scheduled_time = timezone.now() + timedelta(hours=2)
    
    def test_create_message_success(self):
        """Test successful message creation"""
        data = {
            'title': 'Test Post',
            'content': 'This is a test post',
            'scheduled_time': self.scheduled_time.isoformat(),
            'status': 'draft',
        }
        response = self.client.post(self.messages_url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Message.objects.count(), 1)
        self.assertEqual(Message.objects.first().title, 'Test Post')
    
    def test_create_message_without_auth(self):
        """Test message creation without authentication"""
        self.client.force_authenticate(user=None)
        data = {
            'title': 'Test Post',
            'content': 'This is a test post',
            'scheduled_time': self.scheduled_time.isoformat(),
        }
        response = self.client.post(self.messages_url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    def test_create_recurring_message(self):
        """Test creation of recurring message"""
        data = {
            'title': 'Recurring Post',
            'content': 'This will post daily',
            'scheduled_time': self.scheduled_time.isoformat(),
            'is_recurring': True,
            'frequency': 'daily',
            'recurrence_end_date': (timezone.now() + timedelta(days=30)).isoformat(),
        }
        response = self.client.post(self.messages_url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        message = Message.objects.first()
        self.assertTrue(message.is_recurring)
        self.assertEqual(message.frequency, 'daily')


class MessageUpdateTests(APITestCase):
    """Test message update endpoint"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.scheduled_time = timezone.now() + timedelta(hours=2)
        self.message = Message.objects.create(
            title='Test Post',
            content='Original content',
            scheduled_time=self.scheduled_time,
            user=self.user,
            status='draft'
        )
        self.message_detail_url = reverse('message-detail', kwargs={'pk': self.message.id})
    
    def test_update_message_success(self):
        """Test successful message update"""
        data = {
            'title': 'Updated Post',
            'content': 'Updated content',
            'scheduled_time': self.scheduled_time.isoformat(),
        }
        response = self.client.put(self.message_detail_url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.message.refresh_from_db()
        self.assertEqual(self.message.title, 'Updated Post')
        self.assertEqual(self.message.content, 'Updated content')
    
    def test_update_other_user_message(self):
        """Test updating another user's message"""
        other_user = User.objects.create_user(
            username='otheruser',
            email='other@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=other_user)
        data = {
            'title': 'Hacked Title',
            'content': 'Hacked content',
            'scheduled_time': self.scheduled_time.isoformat(),
        }
        response = self.client.put(self.message_detail_url, data)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class MessagePublishTests(APITestCase):
    """Test message publishing endpoints"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.scheduled_time = timezone.now() + timedelta(hours=2)
        self.message = Message.objects.create(
            title='Test Post',
            content='Test content',
            scheduled_time=self.scheduled_time,
            user=self.user,
            status='draft'
        )
    
    def test_publish_now(self):
        """Test immediate publishing"""
        publish_url = reverse('message-publish-now', kwargs={'pk': self.message.id})
        response = self.client.post(publish_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.message.refresh_from_db()
        self.assertEqual(self.message.status, 'posted')
        self.assertIsNotNone(self.message.posted_at)
    
    def test_schedule_message(self):
        """Test scheduling a message"""
        schedule_url = reverse('message-schedule-message', kwargs={'pk': self.message.id})
        new_time = timezone.now() + timedelta(days=1)
        data = {'scheduled_time': new_time.isoformat()}
        response = self.client.post(schedule_url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.message.refresh_from_db()
        self.assertEqual(self.message.status, 'scheduled')
    
    def test_cancel_message(self):
        """Test cancelling a scheduled message"""
        self.message.status = 'scheduled'
        self.message.save()
        cancel_url = reverse('message-cancel', kwargs={'pk': self.message.id})
        response = self.client.delete(cancel_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.message.refresh_from_db()
        self.assertEqual(self.message.status, 'cancelled')


class MessageFilterTests(APITestCase):
    """Test message filtering endpoints"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.scheduled_time = timezone.now() + timedelta(hours=2)
        
        # Create different status messages
        self.draft_message = Message.objects.create(
            title='Draft Post',
            content='Draft',
            scheduled_time=self.scheduled_time,
            user=self.user,
            status='draft'
        )
        self.scheduled_message = Message.objects.create(
            title='Scheduled Post',
            content='Scheduled',
            scheduled_time=self.scheduled_time,
            user=self.user,
            status='scheduled'
        )
        self.posted_message = Message.objects.create(
            title='Posted Post',
            content='Posted',
            scheduled_time=self.scheduled_time,
            user=self.user,
            status='posted',
            posted_at=timezone.now()
        )
    
    def test_get_drafts(self):
        """Test getting draft messages"""
        url = reverse('message-drafts')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Draft Post')
    
    def test_get_scheduled(self):
        """Test getting scheduled messages"""
        url = reverse('message-scheduled')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Scheduled Post')
    
    def test_get_posted(self):
        """Test getting posted messages"""
        url = reverse('message-posted')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Posted Post')
    
    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        url = reverse('message-dashboard')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_messages'], 3)
        self.assertEqual(response.data['draft_messages'], 1)
        self.assertEqual(response.data['scheduled_messages'], 1)
        self.assertEqual(response.data['posted_messages'], 1)


class MessageDeletionTests(APITestCase):
    """Test message deletion"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.scheduled_time = timezone.now() + timedelta(hours=2)
        self.message = Message.objects.create(
            title='Test Post',
            content='Test content',
            scheduled_time=self.scheduled_time,
            user=self.user,
            status='draft'
        )
        self.message_detail_url = reverse('message-detail', kwargs={'pk': self.message.id})
    
    def test_delete_message_success(self):
        """Test successful message deletion"""
        response = self.client.delete(self.message_detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Message.objects.count(), 0)
    
    def test_delete_other_user_message(self):
        """Test deleting another user's message"""
        other_user = User.objects.create_user(
            username='otheruser',
            email='other@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=other_user)
        response = self.client.delete(self.message_detail_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(Message.objects.count(), 1)

