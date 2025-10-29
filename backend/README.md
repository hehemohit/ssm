# SMM Backend

Backend server for uploading videos to Facebook and Instagram.

## Setup

1. Install dependencies:
```bash
cd backend
npm install
```

2. Create `.env` file:
```env
# Meta App Credentials
META_APP_ID=837071422153872
META_APP_SECRET=617eb23330ffc954a3109faadc1b5b14
META_CLIENT_TOKEN=d17a720d2bd3ee231b099a538f661f1e

# Server Configuration
PORT=3001
FRONTEND_URL=http://localhost:5173

# S3 Configuration (for Instagram video hosting)
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
S3_BUCKET=your_bucket_name
```

3. Start the server:
```bash
npm run dev
```

## Meta App Setup

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create a new app or use existing app ID: 837071422153872
3. Add products:
   - Facebook Login
   - Instagram Graph API
4. In Facebook Login settings:
   - Add Valid OAuth Redirect URIs: `http://localhost:3001/api/auth/facebook/callback`
5. Request permissions (App Review required for production):
   - `pages_show_list`
   - `pages_read_engagement` 
   - `pages_manage_posts`
   - `pages_manage_metadata`
   - `publish_video`
   - `instagram_basic`
   - `instagram_content_publish`
   - `business_management`

## Instagram Setup

1. Convert Instagram account to Business or Creator
2. Link Instagram to a Facebook Page
3. Ensure the Page is connected to your Meta app

## S3 Setup (for Instagram)

1. Create AWS S3 bucket
2. Set bucket policy for public read access
3. Add AWS credentials to `.env`

## API Endpoints

- `GET /api/auth/facebook/login` - Start Facebook OAuth
- `GET /api/auth/facebook/callback` - OAuth callback
- `POST /api/upload/facebook` - Upload to Facebook Page
- `POST /api/upload/instagram` - Upload to Instagram
- `GET /api/health` - Health check
