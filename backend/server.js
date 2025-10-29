import express from 'express';
import cors from 'cors';
import multer from 'multer';
import axios from 'axios';
import AWS from 'aws-sdk';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit
});

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

// Meta API configuration
const META_APP_ID = process.env.META_APP_ID;
const META_APP_SECRET = process.env.META_APP_SECRET;
const META_CLIENT_TOKEN = process.env.META_CLIENT_TOKEN;

// Facebook OAuth endpoints
app.get('/api/auth/facebook/login', (req, res) => {
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/facebook/callback`;
  const scope = 'pages_show_list,pages_read_engagement,pages_manage_posts,pages_manage_metadata,publish_video,instagram_basic,instagram_content_publish,business_management';
  
  const authUrl = `https://www.facebook.com/v19.0/dialog/oauth?` +
    `client_id=${META_APP_ID}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `scope=${scope}&` +
    `response_type=code&` +
    `state=${Date.now()}`;
  
  res.redirect(authUrl);
});

app.get('/api/auth/facebook/callback', async (req, res) => {
  const { code } = req.query;
  const redirectUri = `${req.protocol}://${req.get('host')}/api/auth/facebook/callback`;
  
  try {
    // Exchange code for access token
    const tokenResponse = await axios.get('https://graph.facebook.com/v19.0/oauth/access_token', {
      params: {
        client_id: META_APP_ID,
        client_secret: META_APP_SECRET,
        redirect_uri: redirectUri,
        code
      }
    });
    
    const { access_token } = tokenResponse.data;
    
    // Get user's pages
    const pagesResponse = await axios.get(`https://graph.facebook.com/v19.0/me/accounts`, {
      params: { access_token }
    });
    
    // Get Instagram accounts linked to pages
    const instagramAccounts = [];
    for (const page of pagesResponse.data.data) {
      try {
        const igResponse = await axios.get(`https://graph.facebook.com/v19.0/${page.id}`, {
          params: {
            fields: 'instagram_business_account',
            access_token: access_token
          }
        });
        
        if (igResponse.data.instagram_business_account) {
          instagramAccounts.push({
            page_id: page.id,
            page_name: page.name,
            page_access_token: page.access_token,
            instagram_id: igResponse.data.instagram_business_account.id
          });
        }
      } catch (err) {
        console.log(`No Instagram account linked to page ${page.name}`);
      }
    }
    
    res.json({
      success: true,
      access_token,
      pages: pagesResponse.data.data,
      instagram_accounts: instagramAccounts
    });
    
  } catch (error) {
    console.error('Facebook OAuth error:', error.response?.data || error.message);
    res.status(400).json({ error: 'OAuth failed', details: error.response?.data || error.message });
  }
});

// Facebook Page video upload
app.post('/api/upload/facebook', upload.single('video'), async (req, res) => {
  const { page_id, page_access_token, title, description, published = true } = req.body;
  const videoFile = req.file;
  
  if (!page_id || !page_access_token || !videoFile) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const formData = new FormData();
    formData.append('source', videoFile.buffer, {
      filename: videoFile.originalname,
      contentType: videoFile.mimetype
    });
    formData.append('title', title);
    formData.append('description', description);
    formData.append('published', published);
    
    const response = await axios.post(
      `https://graph.facebook.com/v19.0/${page_id}/videos`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${page_access_token}`,
          'Content-Type': 'multipart/form-data'
        }
      }
    );
    
    res.json({ success: true, video_id: response.data.id, data: response.data });
    
  } catch (error) {
    console.error('Facebook upload error:', error.response?.data || error.message);
    res.status(400).json({ error: 'Upload failed', details: error.response?.data || error.message });
  }
});

// Instagram video upload (requires S3 hosting)
app.post('/api/upload/instagram', upload.single('video'), async (req, res) => {
  const { instagram_id, page_access_token, caption } = req.body;
  const videoFile = req.file;
  
  if (!instagram_id || !page_access_token || !videoFile) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    // Upload video to S3 for public access
    const s3Key = `instagram-videos/${Date.now()}-${videoFile.originalname}`;
    const s3Params = {
      Bucket: process.env.S3_BUCKET,
      Key: s3Key,
      Body: videoFile.buffer,
      ContentType: videoFile.mimetype,
      ACL: 'public-read'
    };
    
    const s3Result = await s3.upload(s3Params).promise();
    const videoUrl = s3Result.Location;
    
    // Create Instagram media container
    const containerResponse = await axios.post(
      `https://graph.facebook.com/v19.0/${instagram_id}/media`,
      {
        media_type: 'VIDEO',
        video_url: videoUrl,
        caption: caption,
        share_to_feed: true
      },
      {
        params: { access_token: page_access_token }
      }
    );
    
    const containerId = containerResponse.data.id;
    
    // Poll for container status
    let status = 'IN_PROGRESS';
    let attempts = 0;
    const maxAttempts = 30; // 5 minutes max
    
    while (status === 'IN_PROGRESS' && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
      
      const statusResponse = await axios.get(
        `https://graph.facebook.com/v19.0/${containerId}`,
        {
          params: {
            fields: 'status_code',
            access_token: page_access_token
          }
        }
      );
      
      status = statusResponse.data.status_code;
      attempts++;
    }
    
    if (status !== 'FINISHED') {
      return res.status(400).json({ 
        error: 'Video processing failed', 
        status,
        container_id: containerId 
      });
    }
    
    // Publish the video
    const publishResponse = await axios.post(
      `https://graph.facebook.com/v19.0/${instagram_id}/media_publish`,
      {
        creation_id: containerId
      },
      {
        params: { access_token: page_access_token }
      }
    );
    
    res.json({ 
      success: true, 
      media_id: publishResponse.data.id,
      container_id: containerId,
      video_url: videoUrl
    });
    
  } catch (error) {
    console.error('Instagram upload error:', error.response?.data || error.message);
    res.status(400).json({ error: 'Upload failed', details: error.response?.data || error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`SMM Backend running on port ${PORT}`);
  console.log(`Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});
