import { useState, useEffect } from 'react'
import { 
  Eye, 
  Clock, 
  ThumbsUp, 
  MessageCircle, 
  TrendingUp,
  Users,
  Calendar,
  BarChart3
} from 'lucide-react'
// Charts temporarily disabled to avoid hook errors in some environments
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import youtubeApi from '../services/youtubeApi'
import './Dashboard.css'

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [channelInfo, setChannelInfo] = useState(null)
  const [videos, setVideos] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [chartData, setChartData] = useState([])
  const [dateRange, setDateRange] = useState('7d')
  const enableCharts = false

  useEffect(() => {
    loadDashboardData()
  }, [dateRange])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Get date range
      const endDate = new Date()
      const startDate = new Date()
      switch (dateRange) {
        case '7d':
          startDate.setDate(endDate.getDate() - 7)
          break
        case '30d':
          startDate.setDate(endDate.getDate() - 30)
          break
        case '90d':
          startDate.setDate(endDate.getDate() - 90)
          break
        default:
          startDate.setDate(endDate.getDate() - 7)
      }

      // Load data with error handling for each API call
      const channel = await youtubeApi.getChannelInfo().catch(err => {
        console.warn('Channel info not available:', err)
        return null
      })

      const videosData = await youtubeApi.getUploadedVideos(10).catch(err => {
        console.warn('Videos not available:', err)
        return { videos: [] }
      })

      const analyticsData = await youtubeApi.getChannelAnalytics(
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      ).catch(err => {
        console.warn('Analytics not available:', err)
        return []
      })

      const chartDataResult = await youtubeApi.getAnalyticsByDate(
        startDate.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      ).catch(err => {
        console.warn('Chart data not available:', err)
        return []
      })

      setChannelInfo(channel)
      setVideos(videosData.videos || [])
      setAnalytics(analyticsData)
      setChartData(chartDataResult)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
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

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="date-range-selector">
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="date-select"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Channel Overview */}
      {channelInfo && (
        <div className="channel-overview">
          <div className="channel-info">
            <img 
              src={channelInfo.snippet?.thumbnails?.medium?.url} 
              alt="Channel" 
              className="channel-avatar"
            />
            <div className="channel-details">
              <h2>{channelInfo.snippet?.title}</h2>
              <p>{channelInfo.snippet?.description}</p>
              <div className="channel-stats">
                <span>{formatNumber(channelInfo.statistics?.subscriberCount)} subscribers</span>
                <span>•</span>
                <span>{formatNumber(channelInfo.statistics?.videoCount)} videos</span>
                <span>•</span>
                <span>{formatNumber(channelInfo.statistics?.viewCount)} total views</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Cards */}
      <div className="analytics-grid">
        <div className="analytics-card">
          <div className="card-icon">
            <Eye size={24} />
          </div>
          <div className="card-content">
            <h3>Total Views</h3>
            <p className="card-value">{formatNumber(analytics?.[0] || 0)}</p>
            <p className="card-change positive">+12.5% from last period</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon">
            <Clock size={24} />
          </div>
          <div className="card-content">
            <h3>Watch Time</h3>
            <p className="card-value">{formatDuration(analytics?.[1] || 0)}</p>
            <p className="card-change positive">+8.2% from last period</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon">
            <ThumbsUp size={24} />
          </div>
          <div className="card-content">
            <h3>Likes</h3>
            <p className="card-value">{formatNumber(analytics?.[4] || 0)}</p>
            <p className="card-change positive">+15.3% from last period</p>
          </div>
        </div>

        <div className="analytics-card">
          <div className="card-icon">
            <MessageCircle size={24} />
          </div>
          <div className="card-content">
            <h3>Comments</h3>
            <p className="card-value">{formatNumber(analytics?.[6] || 0)}</p>
            <p className="card-change positive">+5.7% from last period</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      {enableCharts ? (
        <div className="charts-section">
          <div className="chart-container">
            <h3>Views Over Time</h3>
            <div className="no-data-message"><p>Charts disabled in this build</p></div>
          </div>
          <div className="chart-container">
            <h3>Top Performing Videos</h3>
            <div className="no-data-message"><p>Charts disabled in this build</p></div>
          </div>
        </div>
      ) : null}

      {/* Recent Videos */}
      <div className="recent-videos">
        <h3>Recent Videos</h3>
        <div className="videos-grid">
          {videos.slice(0, 6).map((video) => (
            <div key={video.id} className="video-card">
              <img 
                src={video.snippet?.thumbnails?.medium?.url} 
                alt={video.snippet?.title}
                className="video-thumbnail"
              />
              <div className="video-info">
                <h4 className="video-title">{video.snippet?.title}</h4>
                <p className="video-stats">
                  {formatNumber(video.statistics?.viewCount)} views • {formatNumber(video.statistics?.likeCount)} likes
                </p>
                <p className="video-date">
                  {new Date(video.snippet?.publishedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
