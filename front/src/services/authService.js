// OAuth2 Authentication Service for YouTube API
class AuthService {
  constructor() {
    this.clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-client-id-here';
    this.redirectUri = import.meta.env.VITE_REDIRECT_URI || 'http://localhost:5173/callback';
    this.scope = 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly https://www.googleapis.com/auth/youtube.upload';
    this.accessToken = localStorage.getItem('youtube_access_token');
    this.refreshToken = localStorage.getItem('youtube_refresh_token');
  }

  // Generate OAuth2 URL for authentication
  getAuthUrl() {
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: this.scope,
      access_type: 'offline',
      prompt: 'consent'
    });
    
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  // Handle OAuth2 callback and exchange code for tokens
  async handleCallback(code) {
    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: this.clientId,
          client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET || 'your-client-secret-here',
          code: code,
          grant_type: 'authorization_code',
          redirect_uri: this.redirectUri,
        }),
      });

      const data = await response.json();
      
      if (data.access_token) {
        this.accessToken = data.access_token;
        this.refreshToken = data.refresh_token;
        
        localStorage.setItem('youtube_access_token', data.access_token);
        if (data.refresh_token) {
          localStorage.setItem('youtube_refresh_token', data.refresh_token);
        }
        
        return true;
      }
      
      throw new Error('Failed to get access token');
    } catch (error) {
      console.error('OAuth callback error:', error);
      return false;
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.accessToken;
  }

  // Get access token
  getAccessToken() {
    return this.accessToken;
  }

  // Refresh access token
  async refreshAccessToken() {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: this.clientId,
          client_secret: import.meta.env.VITE_GOOGLE_CLIENT_SECRET || 'your-client-secret-here',
          refresh_token: this.refreshToken,
          grant_type: 'refresh_token',
        }),
      });

      const data = await response.json();
      
      if (data.access_token) {
        this.accessToken = data.access_token;
        localStorage.setItem('youtube_access_token', data.access_token);
        return true;
      }
      
      throw new Error('Failed to refresh access token');
    } catch (error) {
      console.error('Token refresh error:', error);
      return false;
    }
  }

  // Logout user
  logout() {
    this.accessToken = null;
    this.refreshToken = null;
    localStorage.removeItem('youtube_access_token');
    localStorage.removeItem('youtube_refresh_token');
  }

  // Make authenticated API request
  async makeAuthenticatedRequest(url, options = {}) {
    if (!this.accessToken) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (response.status === 401) {
      // Token expired, try to refresh
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        // Retry the request with new token
        return fetch(url, {
          ...options,
          headers: {
            ...options.headers,
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
          },
        });
      } else {
        throw new Error('Authentication failed');
      }
    }

    return response;
  }
}

export default new AuthService();
