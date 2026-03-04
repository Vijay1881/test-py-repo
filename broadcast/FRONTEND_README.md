# Broadcast Frontend

A modern React application for managing social media broadcasts across multiple platforms.

## Features

- **User Authentication**: Secure login and registration with JWT tokens
- **Message Management**: Create, schedule, publish, and track social media messages
- **Client Management**: Organize and manage your clients
- **Social Account Integration**: Connect and manage multiple social media accounts
- **Dashboard Analytics**: View statistics and performance metrics
- **Multi-platform Publishing**: Schedule posts to multiple social platforms simultaneously

## Getting Started

### Prerequisites

- Node.js 14+ 
- npm or yarn
- Django backend running on `http://localhost:8000`

### Installation

1. Navigate to the frontend directory:
```bash
cd broadcast
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Environment Variables

Create a `.env` file in the `broadcast` directory (optional):

```
VITE_API_URL=http://localhost:8000/api/
```

If not set, it defaults to `http://localhost:8000/api/`

## Project Structure

```
broadcast/
├── src/
│   ├── pages/
│   │   ├── Login.jsx          # Authentication (login/register)
│   │   ├── Dashboard.jsx      # Analytics and statistics
│   │   ├── Compose.jsx        # Create and schedule messages
│   │   ├── Feed.jsx           # View and manage messages
│   │   ├── Clients.jsx        # Manage client contacts
│   │   └── SocialAccounts.jsx # Connect social media accounts
│   ├── App.jsx                # Main application component
│   ├── api.js                 # API integration and endpoints
│   ├── main.jsx               # React entry point
│   └── index.css              # Global styles
├── index.html                 # HTML template
├── vite.config.js            # Vite configuration
└── package.json              # Dependencies and scripts
```

## Available Pages

### Dashboard
View overall statistics and metrics for your messages and accounts.

### Compose
Create new messages with the following options:
- Title and content
- Schedule for later or save as draft
- Assign to a client
- Select social accounts to post to
- Auto-linking to connected social accounts

### Messages (Feed)
View all your messages with filtering by status:
- **Draft**: Not yet scheduled or published
- **Scheduled**: Waiting to be published at scheduled time
- **Posted**: Successfully published to social media
- **All**: Show all messages regardless of status

### Clients
Manage your client contacts:
- Add new clients with name, company, email, phone, and address
- Edit existing client information
- Delete clients
- Organize messages by client

### Social Accounts
Connect and manage social media accounts:
- Connect accounts from Facebook, Instagram, Twitter, LinkedIn, TikTok
- Disconnect accounts when no longer needed
- Reconnect previously disconnected accounts
- Status indicator for active/inactive accounts

## API Integration

The application integrates with the Django backend through the following API endpoints:

### Authentication
- `POST /api/users/login/` - User login
- `POST /api/users/register/` - User registration
- `GET /api/users/me/` - Get current user profile
- `PUT /api/users/change-password/` - Change user password

### Messages
- `GET/POST /api/messages/` - List/Create messages
- `GET/PUT/DELETE /api/messages/{id}/` - Retrieve/Update/Delete message
- `POST /api/messages/{id}/publish_now/` - Publish immediately
- `POST /api/messages/{id}/schedule_message/` - Schedule for later
- `DELETE /api/messages/{id}/cancel/` - Cancel scheduled message
- `GET /api/messages/drafts/` - Get draft messages
- `GET /api/messages/scheduled/` - Get scheduled messages
- `GET /api/messages/posted/` - Get posted messages
- `GET /api/messages/dashboard/` - Get dashboard statistics

### Clients
- `GET/POST /api/clients/` - List/Create clients
- `GET/PUT/DELETE /api/clients/{id}/` - Retrieve/Update/Delete client

### Social Accounts
- `GET/POST /api/social/` - List/Create social accounts
- `GET/PUT/DELETE /api/social/{id}/` - Retrieve/Update/Delete account
- `POST /api/social/{id}/disconnect/` - Disconnect account
- `POST /api/social/{id}/reconnect/` - Reconnect account

### Audience Groups
- `GET/POST /api/audience-groups/` - List/Create audience groups
- `GET/PUT/DELETE /api/audience-groups/{id}/` - Retrieve/Update/Delete a group

### Logs (optional)
- `GET /api/logs/` - Retrieve current user's log entries (read‑only)

## Authentication Flow

1. User logs in with username and password
2. Backend returns JWT access and refresh tokens
3. Access token is stored in localStorage
4. Token is automatically included in all subsequent API requests
5. Protected pages require authentication and redirect to login if needed

## Styling

The application uses inline CSS for styling to avoid build complexity. Some key color scheme:

- Primary: `#007bff` (Blue)
- Success: `#28a745` (Green)
- Warning: `#ff9800` (Orange)
- Danger: `#f44336` (Red)
- Neutral: `#6c757d` (Gray)

## Error Handling

All API calls include error handling with:
- User-friendly error messages
- Automatic token refresh on 401 responses
- Graceful degradation when API is unavailable

## Development

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Security Notes

- JWT tokens are stored in localStorage (consider using httpOnly cookies for production)
- All API calls include CORS headers
- Password fields use `type="password"` for security
- Sensitive tokens are never logged to console

## Troubleshooting

### Backend not accessible
- Ensure Django server is running on `http://localhost:8000`
- Check that `CORS_ALLOWED_ORIGINS` includes your frontend URL
- Verify `VITE_API_URL` environment variable is correctly set

### Login fails
- Verify username and password are correct
- Check browser console for error details
- Ensure backend database migrations are applied

### Messages not loading
- Check network tab in browser dev tools
- Verify user is authenticated (token in localStorage)
- Check backend API logs for errors

## Future Enhancements

- [ ] Advanced analytics and reporting
- [ ] Message templating system
- [ ] Batch scheduling
- [ ] Performance tracking per account
- [ ] Team collaboration features
- [ ] Message preview mockups
- [ ] Attachment/media support
- [ ] OAuth integration for social accounts
- [ ] Message recurrence/automation
- [ ] API rate limiting and quota management

## License

This project is part of the Broadcast social media platform.
