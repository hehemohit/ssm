# YouTube Analytics Dashboard Setup

## Prerequisites

1. Node.js (version 16 or higher)
2. A Google Cloud Platform account
3. A YouTube channel with videos

## Google OAuth2 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the YouTube Data API v3 and YouTube Analytics API
4. Go to "Credentials" and create OAuth 2.0 Client ID
5. Set the authorized redirect URI to: `http://localhost:5173/callback`
6. Download the credentials JSON file

## Environment Variables

Create a `.env` file in the `front` directory with the following variables:

```env
VITE_GOOGLE_CLIENT_ID=your-google-client-id-here
VITE_GOOGLE_CLIENT_SECRET=your-google-client-secret-here
VITE_REDIRECT_URI=http://localhost:5173/callback
```

## Installation

1. Install dependencies:
```bash
cd front
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and go to `http://localhost:5173`

## Features

- **OAuth2 Authentication**: Secure login with Google account
- **Dashboard**: Overview of channel analytics and key metrics
- **Videos**: Browse and manage uploaded videos with detailed statistics
- **Analytics**: Comprehensive analytics with interactive charts
- **Responsive Design**: Works on desktop and mobile devices
- **YouTube Studio UI**: Familiar interface similar to YouTube Studio

## API Permissions Required

The application requires the following YouTube API permissions:
- `https://www.googleapis.com/auth/youtube.readonly` - Read access to YouTube data
- `https://www.googleapis.com/auth/yt-analytics.readonly` - Read access to YouTube Analytics

## Troubleshooting

1. **Authentication Issues**: Make sure your OAuth2 credentials are correct and the redirect URI matches exactly
2. **API Errors**: Ensure the YouTube Data API v3 and YouTube Analytics API are enabled in Google Cloud Console
3. **No Data**: Make sure your YouTube channel has videos and the APIs have access to your channel data

## Development

The application is built with:
- React 19
- React Router for navigation
- Recharts for data visualization
- Lucide React for icons
- CSS for styling with yellow accent color (#ffda03)

## Security Note

Never commit your `.env` file to version control. The `.env` file should be added to `.gitignore`.
