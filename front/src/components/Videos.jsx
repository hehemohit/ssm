import { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Eye, 
  ThumbsUp, 
  MessageCircle,
  Calendar,
  MoreVertical,
  Play
} from 'lucide-react'
import youtubeApi from '../services/youtubeApi'
import './Videos.css'

const Videos = () => {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [filterBy, setFilterBy] = useState('all')
  const [pageToken, setPageToken] = useState('')
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    loadVideos()
  }, [sortBy, filterBy])

  const loadVideos = async (loadMore = false) => {
    try {
      if (!loadMore) {
        setLoading(true)
      }

      const videosData = await youtubeApi.getUploadedVideos(20, loadMore ? pageToken : '')
      
      if (loadMore) {
        setVideos(prev => [...prev, ...(videosData.videos || [])])
      } else {
        setVideos(videosData.videos || [])
      }
      
      setPageToken(videosData.nextPageToken || '')
      setHasMore(!!videosData.nextPageToken)
    } catch (error) {
      console.error('Error loading videos:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K'
    }
    return num?.toString() || '0'
  }

  const formatDuration = (duration) => {
    // Parse ISO 8601 duration (e.g., PT4M13S)
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
    if (!match) return '0:00'
    
    const hours = parseInt(match[1] || 0)
    const minutes = parseInt(match[2] || 0)
    const seconds = parseInt(match[3] || 0)
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.snippet?.title?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterBy === 'all' || 
      (filterBy === 'published' && video.snippet?.publishedAt) ||
      (filterBy === 'scheduled' && video.snippet?.scheduledStartTime)
    return matchesSearch && matchesFilter
  })

  const sortedVideos = [...filteredVideos].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.snippet?.publishedAt) - new Date(a.snippet?.publishedAt)
      case 'views':
        return (b.statistics?.viewCount || 0) - (a.statistics?.viewCount || 0)
      case 'likes':
        return (b.statistics?.likeCount || 0) - (a.statistics?.likeCount || 0)
      case 'comments':
        return (b.statistics?.commentCount || 0) - (a.statistics?.commentCount || 0)
      default:
        return 0
    }
  })

  if (loading && videos.length === 0) {
    return (
      <div className="videos-loading">
        <div className="loading-spinner"></div>
        <p>Loading videos...</p>
      </div>
    )
  }

  return (
    <div className="videos">
      <div className="videos-header">
        <h1>Videos</h1>
        <div className="videos-controls">
          <div className="search-container">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search videos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filters">
            <select 
              value={filterBy} 
              onChange={(e) => setFilterBy(e.target.value)}
              className="filter-select"
            >
              <option value="all">All videos</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
            </select>
            
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="filter-select"
            >
              <option value="date">Sort by date</option>
              <option value="views">Sort by views</option>
              <option value="likes">Sort by likes</option>
              <option value="comments">Sort by comments</option>
            </select>
          </div>
          
          <div className="view-modes">
            <button 
              className={`view-button ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={18} />
            </button>
            <button 
              className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className={`videos-content ${viewMode}`}>
        {sortedVideos.map((video) => (
          <div key={video.id} className="video-item">
            <div className="video-thumbnail-container">
              <img 
                src={video.snippet?.thumbnails?.medium?.url} 
                alt={video.snippet?.title}
                className="video-thumbnail"
              />
              <div className="video-duration">
                {formatDuration(video.contentDetails?.duration || 'PT0S')}
              </div>
              <div className="video-overlay">
                <button className="play-button">
                  <Play size={24} />
                </button>
              </div>
            </div>
            
            <div className="video-info">
              <h3 className="video-title">{video.snippet?.title}</h3>
              <p className="video-description">
                {video.snippet?.description?.substring(0, 100)}...
              </p>
              
              <div className="video-stats">
                <div className="stat-item">
                  <Eye size={16} />
                  <span>{formatNumber(video.statistics?.viewCount || 0)} views</span>
                </div>
                <div className="stat-item">
                  <ThumbsUp size={16} />
                  <span>{formatNumber(video.statistics?.likeCount || 0)} likes</span>
                </div>
                <div className="stat-item">
                  <MessageCircle size={16} />
                  <span>{formatNumber(video.statistics?.commentCount || 0)} comments</span>
                </div>
              </div>
              
              <div className="video-meta">
                <div className="video-date">
                  <Calendar size={16} />
                  <span>{new Date(video.snippet?.publishedAt).toLocaleDateString()}</span>
                </div>
                <button className="video-menu">
                  <MoreVertical size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="load-more-container">
          <button 
            className="load-more-button"
            onClick={() => loadVideos(true)}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Load More Videos'}
          </button>
        </div>
      )}

      {sortedVideos.length === 0 && !loading && (
        <div className="no-videos">
          <h3>No videos found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      )}
    </div>
  )
}

export default Videos
