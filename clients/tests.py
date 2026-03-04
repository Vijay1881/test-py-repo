from django.test import TestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APIClient, APITestCase
from .models import Client

User = get_user_model()


class ClientCreationTests(APITestCase):
    """Test client creation endpoint"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.clients_url = reverse('client-list')
    
    def test_create_client_success(self):
        """Test successful client creation"""
        data = {
            'name': 'Test Client',
            'company': 'Test Company',
            'email': 'client@example.com',
            'phone': '1234567890',
            'address': '123 Test St, City, Country',
        }
        response = self.client.post(self.clients_url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Client.objects.count(), 1)
        client = Client.objects.first()
        self.assertEqual(client.name, 'Test Client')
        self.assertEqual(client.created_by, self.user)
    
    def test_create_client_without_auth(self):
        """Test client creation without authentication"""
        self.client.force_authenticate(user=None)
        data = {
            'name': 'Test Client',
            'company': 'Test Company',
            'email': 'client@example.com',
        }
        response = self.client.post(self.clients_url, data)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class ClientRetrievalTests(APITestCase):
    """Test client retrieval endpoints"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.other_user = User.objects.create_user(
            username='otheruser',
            email='other@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.clients_url = reverse('client-list')
        
        # Create clients for both users
        self.my_client = Client.objects.create(
            name='My Client',
            company='My Company',
            email='my@example.com',
            created_by=self.user
        )
        self.other_client = Client.objects.create(
            name='Other Client',
            company='Other Company',
            email='other@example.com',
            created_by=self.other_user
        )
    
    def test_list_own_clients(self):
        """Test listing clients created by current user"""
        response = self.client.get(self.clients_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'My Client')
    
    def test_retrieve_client_detail(self):
        """Test retrieving a specific client"""
        detail_url = reverse('client-detail', kwargs={'pk': self.my_client.id})
        response = self.client.get(detail_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'My Client')
    
    def test_cannot_retrieve_other_user_client(self):
        """Test that user cannot retrieve other user's client"""
        detail_url = reverse('client-detail', kwargs={'pk': self.other_client.id})
        response = self.client.get(detail_url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class ClientUpdateTests(APITestCase):
    """Test client update endpoint"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.my_client = Client.objects.create(
            name='My Client',
            company='My Company',
            email='my@example.com',
            created_by=self.user
        )
        self.detail_url = reverse('client-detail', kwargs={'pk': self.my_client.id})
    
    def test_update_client_success(self):
        """Test successful client update"""
        data = {
            'name': 'Updated Client',
            'company': 'Updated Company',
            'email': 'updated@example.com',
            'phone': '9876543210',
        }
        response = self.client.put(self.detail_url, data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.my_client.refresh_from_db()
        self.assertEqual(self.my_client.name, 'Updated Client')


class ClientDeletionTests(APITestCase):
    """Test client deletion"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.my_client = Client.objects.create(
            name='My Client',
            company='My Company',
            email='my@example.com',
            created_by=self.user
        )
        self.detail_url = reverse('client-detail', kwargs={'pk': self.my_client.id})
    
    def test_delete_client_success(self):
        """Test successful client deletion"""
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Client.objects.count(), 0)


class ClientSearchTests(APITestCase):
    """Test client search functionality"""
    
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='TestPassword123!'
        )
        self.client.force_authenticate(user=self.user)
        self.clients_url = reverse('client-list')
        
        # Create multiple clients
        Client.objects.create(
            name='Tech Startup',
            company='Tech Corp',
            email='tech@example.com',
            created_by=self.user
        )
        Client.objects.create(
            name='Fashion Brand',
            company='Style Inc',
            email='style@example.com',
            created_by=self.user
        )
        Client.objects.create(
            name='Food Delivery',
            company='Eats Co',
            email='eats@example.com',
            created_by=self.user
        )
    
    def test_search_by_name(self):
        """Test searching clients by name"""
        response = self.client.get(self.clients_url, {'search': 'Tech'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['name'], 'Tech Startup')
    
    def test_search_by_company(self):
        """Test searching clients by company"""
        response = self.client.get(self.clients_url, {'search': 'Style'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)
    
    def test_ordering(self):
        """Test ordering clients by creation date"""
        response = self.client.get(self.clients_url, {'ordering': '-created_at'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 3)

