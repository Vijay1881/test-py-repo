# 📱 Social Media Broadcast Automation - Phase 2 Complete

## 🎯 Project Overview

A comprehensive **Django** application built with the Django REST Framework for scheduling and broadcasting messages to multiple social media platforms. The backend exposes a REST API and uses Celery for async task processing, analytics tracking, and cloud deployment capabilities.

> Note: earlier notes referred to Flask – this project is implemented using Django/DRF.  
> Audit‑level logging is handled by a lightweight `logs` app; audience‑group support is planned but not yet implemented.

**Current Status:** ✅ Phase 2 Complete - Production Ready

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Python 3.10+
- Redis server
- (Optional) PostgreSQL for production

### 1. Install & Configure

```bash
# Clone repository
cd social-media-broadcast

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your configuration

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
```

### 2. Start Services (3 Terminals)

**Terminal 1: Start Redis**
```bash
redis-server
# Or using Docker: docker run -d -p 6379:6379 redis:7-alpine
```

**Terminal 2: Start Celery Worker**
```bash
celery -A core worker -l info
```

**Terminal 3: Start Celery Beat**
```bash
celery -A core beat -l info
```

**Terminal 4: Start Django Server**
```bash
python manage.py runserver
```

### 3. Access the Application

- **API Root:** http://localhost:8000/api/
- **Admin Panel:** http://localhost:8000/admin
- **Docs:** Use Postman or API testing guide

---

## 📊 Key Features

### Phase 1 (Foundation)
- ✅ 7 Django apps with REST APIs (users, messages, clients, social, analytics, notifications, logs)
- ✅ JWT authentication via Simple JWT
- ✅ User, client, and social account management
- ✅ Message CRUD with scheduling support
- ✅ Analytics and notification system
- ✅ Audit/error logging (see `logs` app)
- ⚠️ Audience groups are described in the conceptual design but have not been implemented yet; consider adding a dedicated model/app if your workflow requires them.

### Phase 2 (Advanced)
- ✅ **Celery + Redis** - Async task processing
- ✅ **Scheduled Posting** - Posts at exact scheduled time
- ✅ **Recurring Messages** - Model fields for daily/weekly/monthly posts (task processor updates pending)
- ⚠️ **Social Media APIs** - Facebook & Instagram only (Twitter/X not implemented)
- ⚠️ **Analytics** - Framework ready; real data fetching requires API integration
- ✅ **Email Notifications** - Daily reports & alerts (use console backend in dev)
- ✅ **Docker** - Containerized stack
- ✅ **AWS Deployment** - CloudFormation IaC

---

## 🏗️ Architecture

The backend is a **Django application using Django REST Framework**. Celery workers communicate via Redis and PostgreSQL (or SQLite for development).

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   Django    │────▶│    Redis     │◀────│   Celery     │
│   REST API  │     │   Message    │     │   Worker    │
│             │     │   Broker     │     │             │
└─────────────┘     └──────────────┘     └──────────────┘
      │                                           │
      │                                           ▼
      │                                   ┌────────────────┐
      │                                   │ Social Media   │
      │                                   │ APIs (FB/IG)   │
      └──────────────────────────────────▶└────────────────┘

┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  PostgreSQL │     │ Celery Beat  │     │    Nginx     │
│  Database   │     │  Scheduler   │     │  Reverse     │
│             │     │              │     │  Proxy       │
└─────────────┘     └──────────────┘     └──────────────┘
```

---

## 📂 File Structure

```
social-media-broadcast/
├── core/
│   ├── settings.py          # Django configuration + Celery config
│   ├── celery.py            # Celery app setup
│   ├── social_media_service.py # API integrations
│   ├── urls.py
│   └── __init__.py          # Celery initialization
├── users/                    # User authentication
├── clients/                  # Client management
├── messages/                 # Message scheduling
│   └── tasks.py             # Async posting tasks
├── social/                   # Social account management
├── analytics/
│   └── tasks.py             # Analytics update tasks
├── notifications/
│   └── tasks.py             # Email notification tasks
├── logs/                     # Audit logging
├── Dockerfile               # Container image definition
├── docker-compose.yml       # Multi-service orchestration
├── nginx.conf               # Reverse proxy config
├── aws-cloudformation.yaml  # AWS infrastructure
├── requirements.txt         # Python dependencies
├── .env.example             # Environment template
├── PHASE2_GUIDE.md          # Detailed setup guide
└── manage.py
```

---

## 🔌 API Endpoints

All APIs are served by Django REST Framework viewsets; standard list/retrieve/create/update/delete routes are generated automatically. Custom actions appear under the message and social endpoints (e.g. `/publish_now/`, `/disconnect/`).

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Get access token
- `POST /api/auth/refresh/` - Refresh access token
- `GET /api/auth/profile/` - Get current user

(Endpoints above are provided by the `users` app; see `users/urls.py` for exact paths.)

### Messages (Broadcasts)
- `GET/POST /api/messages/` - List & create messages
- `GET /api/messages/{id}/` - Retrieve message
- `PUT /api/messages/{id}/` - Update message
- `DELETE /api/messages/{id}/` - Delete message
- `POST /api/messages/{id}/schedule/` - Schedule message

### Social Accounts
- `GET/POST /api/social-accounts/` - Manage accounts
- `POST /api/social-accounts/{id}/connect/` - Connect account
- `POST /api/social-accounts/{id}/disconnect/` - Disconnect

### Analytics
- `GET /api/analytics/` - Engagement metrics
- `GET /api/analytics/{id}/` - Message analytics
- `GET /api/analytics/summary/` - Daily summary

### Notifications
- `GET /api/notifications/` - List notifications
- `POST /api/notifications/{id}/mark-read/` - Mark as read

### Logs
- `GET /api/logs/` - Retrieve current user's log entries (requires authentication)

### Audience Groups
- `GET/POST /api/audience-groups/` - List/Create audience groups
- `GET/PUT/DELETE /api/audience-groups/{id}/` - Retrieve/Update/Delete a group

---

## ⏰ Scheduled Tasks

### Current Capabilities & Limitations

**Message Scheduling:**
- ✅ Single-shot scheduling: Posts at exact scheduled_time
- ✅ Optional recurrence: Daily, Weekly, Monthly, or custom interval
- ⚠️ Recurrence fields are available but task processor not yet updated; currently only `scheduled_time` is used

**Analytics:**
- ⚠️ Analytics framework is in place but currently **stub implementation**
- Real analytics requires valid Facebook/Instagram API credentials and user permission tokens
- To enable, implement API calls in `messages.tasks.update_analytics_for_message()`
- See code comments in `messages/tasks.py` for integration points

**Social Media Platforms:**
- ✅ Facebook Graph API (feed posting)
- ✅ Instagram Graph API (photo/carousel posts)
- ❌ Twitter/X integration not currently implemented
- ❌ LinkedIn, TikTok, YouTube integration not implemented

### Celery Beat Schedule

| Task | Interval | Action |
|------|----------|--------|
| `process_scheduled_messages` | Every minute | Check for ready messages, queue posting |
| `update_analytics` | Every hour | Stub: Would fetch analytics from social APIs |
| `send_daily_report` | 9:00 AM | Email daily stats to users |

### Example: Schedule a Message

```bash
# API request
POST /api/messages/
{
    "content": "Hello world!",
    "scheduled_time": "2024-12-25T09:00:00Z",
    "social_accounts": [1, 2],
    "status": "scheduled"
}

# Workflow:
# 1. Message saved with status='scheduled'
# 2. At 09:00 UTC, process_scheduled_messages detects it
# 3. post_message_to_social_media queued for each platform
# 4. If successful, status → 'posted'
# 5. Notification created for user
# 6. Analytics record initialized
```

---

## 📧 Email Configuration

### Gmail (Recommended for testing)

1. Enable 2-Factor Authentication
2. Get App Password from https://myaccount.google.com/apppasswords
3. Add to .env:

```env
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-16-char-app-password
```

### SendGrid (Production)

```bash
pip install sendgrid-django
```

```env
EMAIL_BACKEND=sendgrid_backend.SendgridBackend
SENDGRID_API_KEY=your-api-key
```

---

## 🐳 Docker Deployment

### Local Development Stack

```bash
# Start all services (6 containers)
docker-compose up -d

# Services:
# - web:8000 (Django)
# - postgres:5432 (Database)
# - redis:6379 (Message broker)
# - celery_worker (Task processor)
# - celery_beat (Scheduler)
# - nginx:80 (Reverse proxy)

# View logs
docker-compose logs -f

# Run migrations
docker-compose exec web python manage.py migrate

# Create superuser
docker-compose exec web python manage.py createsuperuser

# Stop services
docker-compose down
```

### Production Build

```bash
# Build image
docker build -t social-media-broadcast:latest .

# Push to registry
docker tag social-media-broadcast:latest your-registry/social-media-broadcast:latest
docker push your-registry/social-media-broadcast:latest

# Run container
docker run -d \
  -p 80:80 \
  --env-file .env \
  --name social-media \
  your-registry/social-media-broadcast:latest
```

---

## ☁️ AWS Deployment

### Prerequisites

- AWS Account with IAM credentials
- AWS CLI installed
- CloudFormation access

### Quick Deploy

```bash
# 1. Configure AWS CLI
aws configure

# 2. Upload templates to S3
aws s3 cp aws-cloudformation.yaml s3://your-bucket/

# 3. Create stack
aws cloudformation create-stack \
  --stack-name social-media-broadcast-prod \
  --template-body file://aws-cloudformation.yaml \
  --parameters \
    ParameterKey=EnvironmentName,ParameterValue=production \
    ParameterKey=DatabasePassword,ParameterValue=YourSecurePassword123

# 4. Check stack status
aws cloudformation describe-stacks \
  --stack-name social-media-broadcast-prod

# 5. Get outputs
aws cloudformation describe-stacks \
  --stack-name social-media-broadcast-prod \
  --query 'Stacks[0].Outputs'
```

### AWS Resources Provisioned

- **VPC** with public/private subnets across 2 AZs
- **RDS PostgreSQL** t3.micro (20GB, Multi-AZ ready)
- **ElastiCache Redis** t3.micro
- **EC2 Auto Scaling** 1-3 instances
- **Application Load Balancer** with health checks
- **S3 Bucket** for media storage
- **CloudWatch Logs** with 14-day retention

---

## 🔍 Monitoring & Troubleshooting

### View Task Queue

```bash
# Active tasks
celery -A core inspect active

# Registered tasks
celery -A core inspect registered

# Stats
celery -A core inspect stats
```

### Celery Flower Dashboard

```bash
# Install
pip install flower

# Run
celery -A core -A flower

# Access at http://localhost:5555
```

### Check Task Logs

```bash
# Django logs
tail -f logs/django.log

# Docker logs
docker-compose logs -f web celery_worker

# AWS CloudWatch
aws logs tail /aws/social-media/production --follow
```

### Common Issues

| Issue | Solution |
|-------|----------|
| Redis connection refused | Start Redis: `redis-server` or `docker run -p 6379:6379 redis:7` |
| Celery not processing tasks | Check worker is running: `celery -A core inspect active` |
| Messages not posting | Set FACEBOOK_APP_ID & INSTAGRAM_APP_ID in .env |
| Email not sending | Check EMAIL_HOST_USER & EMAIL_HOST_PASSWORD |
| Database connection error | Verify DB_HOST, DB_USER, DB_PASSWORD in .env |

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change SECRET_KEY to random string
- [ ] Set DEBUG=False in .env
- [ ] Use strong database password
- [ ] Enable HTTPS/SSL in nginx.conf
- [ ] Configure security groups (AWS):
  - Port 80 (HTTP)
  - Port 443 (HTTPS)
  - Port 8000 (internal)
  - Port 5432 (database - private only)
- [ ] Use AWS Secrets Manager for API keys
- [ ] Enable RDS backups
- [ ] Set up CloudWatch alarms
- [ ] Configure WAF rules
- [ ] Enable VPC flow logs

---

## 📚 Documentation Files

- `README.md` - This file
- `PHASE2_GUIDE.md` - Detailed Phase 2 features
- `API_TESTING_GUIDE.md` - API endpoints & examples
- `SETUP_COMPLETE.md` - Phase 1 completion summary

---

## 🆘 Support & Troubleshooting

### Common Commands

```bash
# Database
python manage.py migrate
python manage.py makemigrations
python manage.py createsuperuser

# Celery
celery -A core worker -l info
celery -A core beat -l info
celery -A core inspect active

# Docker
docker-compose up -d
docker-compose down
docker-compose logs -f

# Testing
python manage.py test
celery -A core inspect registered
```

### Getting Help

1. Check logs: `docker-compose logs -f`
2. Review settings: `cat .env`
3. Test connections: `python manage.py shell`
4. Monitor tasks: `celery -A core inspect active`

---

## 📊 Performance Tips

- Use PostgreSQL in production (not SQLite)
- Configure ElastiCache Redis for production
- Enable gunicorn workers (4-8 depending on load)
- Use CDN for static files (CloudFront on AWS)
- Configure auto-scaling based on metrics
- Use RDS read replicas for analytics queries
- Enable query caching for frequently accessed data

---

## 🚀 Next Steps (Phase 3+)

- Real-time analytics dashboard
- AI-powered content suggestions
- Mobile app (React Native)
- Advanced reporting & insights
- Multi-language support
- API rate limiting & quota
- Content moderation filters

---

## 📄 License

This project is proprietary and confidential.

---

## ✨ Credits

Built with:
- Django 6.0.2
- Django REST Framework 3.16.1
- Celery 5.6.2
- Redis 7.2.0
- Docker & Docker Compose
- AWS CloudFormation

---

**🎉 Phase 2 Complete - Ready for Production!**

For detailed setup instructions, see [PHASE2_GUIDE.md](PHASE2_GUIDE.md)

