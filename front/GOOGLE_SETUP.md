# Google OAuth2 Setup Guide

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Enter project name: "YouTube Analytics Dashboard"
4. Click "Create"

## Step 2: Enable Required APIs

1. In the Google Cloud Console, go to "APIs & Services" → "Library"
2. Search for and enable these APIs:
   - **YouTube Data API v3**
   - **YouTube Analytics API**

## Step 3: Create OAuth 2.0 Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth 2.0 Client IDs"
3. Choose "Web application"
4. Set the name: "YouTube Analytics Dashboard"
5. Add authorized redirect URI: `http://localhost:5173/callback`
6. Click "Create"
7. Copy the **Client ID** and **Client Secret**

## Step 4: Create Environment File

Create a file named `.env` in the `front` directory with your credentials:

```env
VITE_GOOGLE_CLIENT_ID=your-actual-client-id-from-step-3
VITE_GOOGLE_CLIENT_SECRET=your-actual-client-secret-from-step-3
VITE_REDIRECT_URI=http://localhost:5173/callback
```

## Step 5: Restart Development Server

After creating the `.env` file:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

## Step 6: Test Authentication

1. Open `http://localhost:5173`
2. Click "Sign in with Google"
3. You should see Google's OAuth consent screen
4. Grant permissions to access your YouTube data
5. You'll be redirected back to the dashboard

## Troubleshooting

### Error 400: Invalid Client
- Make sure your Client ID is correct
- Ensure the redirect URI matches exactly: `http://localhost:5173/callback`

### Error 403: Access Denied
- Make sure YouTube Data API v3 and YouTube Analytics API are enabled
- Check that your Google account has a YouTube channel

### Still Getting Errors?
- Double-check the `.env` file is in the `front` directory
- Restart the development server after creating `.env`
- Make sure there are no extra spaces in the `.env` file
