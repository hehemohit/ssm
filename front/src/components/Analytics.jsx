import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  Eye, 
  Clock, 
  ThumbsUp, 
  MessageCircle,
  Users,
  Calendar,
  Download,
  Filter
} from 'lucide-react'
// Charts temporarily disabled to avoid hook errors in some environments
// import { 
//   LineChart, 
//   Line, 
//   AreaChart, 
//   Area,
//   BarChart, 
//   Bar,
//   XAxis, 
//   YAxis, 
//   CartesianGrid, 
//   Tooltip, 
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell
// } from 'recharts'
import youtubeApi from '../services/youtubeApi'
import './Analytics.css'

const Analytics = () => {
  const [loading, setLoading] = useState(true)
  const [analytics, setAnalytics] = useState(null)
  const [chartData, setChartData] = useState([])
  const [videos, setVideos] = useState([])
  const [dateRange, setDateRange] = useState('30d')
  const [chartType, setChartType] = useState('line')
  const enableCharts = false

  const COLORS = ['#ffda03', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57']

  useEffect(() => {
    loadAnalyticsData()
  }, [dateRange])

  const loadAnalyticsData = async () => {
    try {
      setLoading(true)
      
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
        case '1y':
          startDate.setFullYear(endDate.getFullYear() - 1)
          break
        default:
          startDate.setDate(endDate.getDate() - 30)
      }

      const [analyticsData, chartDataResult, videosData] = await Promise.all([
        youtubeApi.getChannelAnalytics(
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0]
        ),
        youtubeApi.getAnalyticsByDate(
          startDate.toISOString().split('T')[0],
          endDate.toISOString().split('T')[0]
        ),
        youtubeApi.getUploadedVideos(50)
      ])

      setAnalytics(analyticsData)
      setChartData(chartDataResult)
      setVideos(videosData.videos || [])
    } catch (error) {
      console.error('Error loading analytics data:', error)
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

  const getTopVideos = () => {
    return videos
      .sort((a, b) => (b.statistics?.viewCount || 0) - (a.statistics?.viewCount || 0))
      .slice(0, 10)
  }

  const getEngagementData = () => {
    const topVideos = getTopVideos().slice(0, 5)
    return topVideos.map(video => ({
      name: video.snippet?.title?.substring(0, 20) + '...',
      views: parseInt(video.statistics?.viewCount || 0),
      likes: parseInt(video.statistics?.likeCount || 0),
      comments: parseInt(video.statistics?.commentCount || 0)
    }))
  }

  const getViewsDistribution = () => {
    const totalViews = videos.reduce((sum, video) => sum + (parseInt(video.statistics?.viewCount || 0)), 0)
    const topVideos = getTopVideos().slice(0, 6)
    
    return topVideos.map((video, index) => ({
      name: `Video ${index + 1}`,
      value: parseInt(video.statistics?.viewCount || 0),
      percentage: ((parseInt(video.statistics?.viewCount || 0) / totalViews) * 100).toFixed(1)
    }))
  }

  if (loading) {
    return (
      <div className="analytics-loading">
        <div className="loading-spinner"></div>
        <p>Loading analytics data...</p>
      </div>
    )
  }

  return (
    <div className="analytics">
      <div className="analytics-header">
        <h1>Analytics</h1>
        <div className="analytics-controls">
          <div className="date-range-selector">
            <Calendar size={18} />
            <select 
              value={dateRange} 
              onChange={(e) => setDateRange(e.target.value)}
              className="date-select"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
          
          <div className="chart-type-selector">
            <Filter size={18} />
            <select 
              value={chartType} 
              onChange={(e) => setChartType(e.target.value)}
              className="chart-select"
            >
              <option value="line">Line Chart</option>
              <option value="area">Area Chart</option>
              <option value="bar">Bar Chart</option>
            </select>
          </div>
          
          <button className="export-button">
            <Download size={18} />
            <span>Export Data</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">
            <Eye size={24} />
          </div>
          <div className="metric-content">
            <h3>Total Views</h3>
            <p className="metric-value">{formatNumber(analytics?.[0] || 0)}</p>
            <p className="metric-change positive">+12.5% vs last period</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">
            <Clock size={24} />
          </div>
          <div className="metric-content">
            <h3>Watch Time</h3>
            <p className="metric-value">{formatDuration(analytics?.[1] || 0)}</p>
            <p className="metric-change positive">+8.2% vs last period</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">
            <Users size={24} />
          </div>
          <div className="metric-content">
            <h3>Subscribers</h3>
            <p className="metric-value">{formatNumber(analytics?.[3] || 0)}</p>
            <p className="metric-change positive">+5.7% vs last period</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">
            <ThumbsUp size={24} />
          </div>
          <div className="metric-content">
            <h3>Engagement</h3>
            <p className="metric-value">{formatNumber(analytics?.[4] || 0)}</p>
            <p className="metric-change positive">+15.3% vs last period</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      {enableCharts ? (
        <div className="charts-section">
          <div className="chart-container large">
            <div className="chart-header">
              <h3>Views Over Time</h3>
            </div>
            <div className="no-data-message"><p>Charts disabled in this build</p></div>
          </div>
          <div className="chart-container">
            <div className="chart-header">
              <h3>Top Videos by Views</h3>
            </div>
            <div className="no-data-message"><p>Charts disabled in this build</p></div>
          </div>
          <div className="chart-container">
            <div className="chart-header">
              <h3>Views Distribution</h3>
            </div>
            <div className="no-data-message"><p>Charts disabled in this build</p></div>
          </div>
        </div>
      ) : null}

      {/* Top Videos Table */}
      <div className="top-videos-section">
        <h3>Top Performing Videos</h3>
        <div className="videos-table">
          <div className="table-header">
            <div className="table-cell">Video</div>
            <div className="table-cell">Views</div>
            <div className="table-cell">Likes</div>
            <div className="table-cell">Comments</div>
            <div className="table-cell">Published</div>
          </div>
          {getTopVideos().map((video, index) => (
            <div key={video.id} className="table-row">
              <div className="table-cell video-cell">
                <img 
                  src={video.snippet?.thumbnails?.small?.url} 
                  alt={video.snippet?.title}
                  className="video-thumbnail"
                />
                <div className="video-info">
                  <h4 className="video-title">{video.snippet?.title}</h4>
                  <p className="video-id">ID: {video.id}</p>
                </div>
              </div>
              <div className="table-cell">{formatNumber(video.statistics?.viewCount || 0)}</div>
              <div className="table-cell">{formatNumber(video.statistics?.likeCount || 0)}</div>
              <div className="table-cell">{formatNumber(video.statistics?.commentCount || 0)}</div>
              <div className="table-cell">
                {new Date(video.snippet?.publishedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Analytics
