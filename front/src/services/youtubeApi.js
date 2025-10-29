// YouTube Analytics API Service
import authService from './authService';

class YouTubeApiService {
  constructor() {
    this.baseUrl = '/youtube-api/youtube/v3';
    this.analyticsUrl = '/youtube-api/youtubeanalytics/v2/reports';
    this.uploadUrl = '/youtube-upload/upload/youtube/v3';
  }

  // Get channel information
  async getChannelInfo() {
    try {
      const response = await authService.makeAuthenticatedRequest(
        `${this.baseUrl}/channels?part=snippet,statistics,contentDetails&mine=true`
      );
      const data = await response.json();
      return data.items?.[0] || null;
    } catch (error) {
      console.error('Error fetching channel info:', error);
      throw error;
    }
  }

  // Start a resumable upload session
  async startResumableUpload(metadata, file) {
    // Determine parts dynamically based on provided metadata
    const parts = ['snippet', 'status']
    if (metadata.recordingDetails) parts.push('recordingDetails')
    const params = new URLSearchParams({ part: parts.join(',') });
    const url = `${this.uploadUrl}/videos?uploadType=resumable&${params.toString()}`;

    const response = await authService.makeAuthenticatedRequest(url, {
      method: 'POST',
      headers: {
        'X-Upload-Content-Length': String(file.size),
        'X-Upload-Content-Type': file.type || 'video/*',
      },
      body: JSON.stringify(metadata),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Failed to start upload: ${response.status} ${err}`);
    }

    const uploadLocation = response.headers.get('location');
    if (!uploadLocation) throw new Error('No upload location returned');
    return uploadLocation;
  }

  // Upload file data (single PUT or chunked)
  async uploadToLocation(uploadLocation, file, start = 0, endExclusive = file.size) {
    const slice = file.slice(start, endExclusive);
    const response = await fetch(uploadLocation, {
      method: 'PUT',
      mode: 'cors',
      headers: {
        'Authorization': `Bearer ${authService.getAccessToken()}`,
        'Content-Length': String(slice.size),
        'Content-Type': file.type || 'video/*',
        'Content-Range': `bytes ${start}-${endExclusive - 1}/${file.size}`,
        'Accept': 'application/json'
      },
      body: slice,
    });

    // 308 means incomplete; server expects more bytes
    if (response.status === 308) {
      const range = response.headers.get('range');
      const lastByte = range ? parseInt(range.split('-')[1] || '0', 10) : endExclusive - 1;
      return { incomplete: true, nextStart: lastByte + 1 };
    }

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Upload failed: ${response.status} ${err}`);
    }

    return { incomplete: false, data: await response.json() };
  }

  async setThumbnail(videoId, file) {
    const url = `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authService.getAccessToken()}`,
        'Content-Type': file.type || 'image/jpeg'
      },
      body: file
    })
    if (!response.ok) {
      const err = await response.text()
      throw new Error(`Thumbnail upload failed: ${response.status} ${err}`)
    }
    return await response.json()
  }

  // Get uploaded videos
  async getUploadedVideos(maxResults = 50, pageToken = '') {
    try {
      const channelInfo = await this.getChannelInfo();
      if (!channelInfo) {
        throw new Error('Channel not found');
      }

      const uploadsPlaylistId = channelInfo.contentDetails?.relatedPlaylists?.uploads;
      if (!uploadsPlaylistId) {
        throw new Error('Uploads playlist not found');
      }

      const params = new URLSearchParams({
        part: 'snippet,contentDetails',
        playlistId: uploadsPlaylistId,
        maxResults: maxResults.toString()
      });

      if (pageToken) {
        params.append('pageToken', pageToken);
      }

      const response = await authService.makeAuthenticatedRequest(
        `${this.baseUrl}/playlistItems?${params.toString()}`
      );
      
      const data = await response.json();
      
      // Get detailed video information
      if (data.items && data.items.length > 0) {
        const videoIds = data.items.map(item => item.contentDetails.videoId).join(',');
        const videoDetails = await this.getVideoDetails(videoIds);
        
        return {
          videos: videoDetails,
          nextPageToken: data.nextPageToken,
          totalResults: data.pageInfo?.totalResults || 0
        };
      }

      return { videos: [], nextPageToken: null, totalResults: 0 };
    } catch (error) {
      console.error('Error fetching uploaded videos:', error);
      throw error;
    }
  }

  // Get detailed video information
  async getVideoDetails(videoIds) {
    try {
      const params = new URLSearchParams({
        part: 'snippet,statistics,contentDetails',
        id: videoIds
      });

      const response = await authService.makeAuthenticatedRequest(
        `${this.baseUrl}/videos?${params.toString()}`
      );
      
      const data = await response.json();
      return data.items || [];
    } catch (error) {
      console.error('Error fetching video details:', error);
      throw error;
    }
  }

  // Get analytics data for videos
  async getVideoAnalytics(videoIds, startDate, endDate) {
    try {
      const channelInfo = await this.getChannelInfo();
      if (!channelInfo) {
        throw new Error('Channel not found');
      }

      const params = new URLSearchParams({
        ids: `channel==${channelInfo.id}`,
        startDate: startDate,
        endDate: endDate,
        metrics: 'views,estimatedMinutesWatched,averageViewDuration,subscribersGained,likes,dislikes,comments,shares',
        dimensions: 'video',
        filters: `video==${videoIds.join(',')}`,
        sort: '-views'
      });

      const response = await authService.makeAuthenticatedRequest(
        `${this.analyticsUrl}?${params.toString()}`
      );
      
      const data = await response.json();
      return data.rows || [];
    } catch (error) {
      console.error('Error fetching video analytics:', error);
      throw error;
    }
  }

  // Get channel analytics overview
  async getChannelAnalytics(startDate, endDate) {
    try {
      const channelInfo = await this.getChannelInfo();
      if (!channelInfo) {
        throw new Error('Channel not found');
      }

      const params = new URLSearchParams({
        ids: `channel==${channelInfo.id}`,
        startDate: startDate,
        endDate: endDate,
        metrics: 'views,estimatedMinutesWatched,averageViewDuration,subscribersGained,likes,dislikes,comments,shares',
        sort: '-views'
      });

      const response = await authService.makeAuthenticatedRequest(
        `${this.analyticsUrl}?${params.toString()}`
      );
      
      const data = await response.json();
      return data.rows?.[0] || [];
    } catch (error) {
      console.error('Error fetching channel analytics:', error);
      throw error;
    }
  }

  // Get analytics data for date range
  async getAnalyticsByDate(startDate, endDate, granularity = 'day') {
    try {
      const channelInfo = await this.getChannelInfo();
      if (!channelInfo) {
        throw new Error('Channel not found');
      }

      const params = new URLSearchParams({
        ids: `channel==${channelInfo.id}`,
        startDate: startDate,
        endDate: endDate,
        metrics: 'views,estimatedMinutesWatched,subscribersGained',
        dimensions: granularity === 'day' ? 'day' : 'month',
        sort: 'day'
      });

      const response = await authService.makeAuthenticatedRequest(
        `${this.analyticsUrl}?${params.toString()}`
      );
      
      const data = await response.json();
      return data.rows || [];
    } catch (error) {
      console.error('Error fetching analytics by date:', error);
      throw error;
    }
  }
}

export default new YouTubeApiService();
