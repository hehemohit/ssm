import { useState } from 'react'
import { Youtube, LogIn } from 'lucide-react'
import './Login.css'

const Login = ({ onLogin }) => {
  const [loading, setLoading] = useState(false)

  const handleLogin = () => {
    setLoading(true)
    onLogin()
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo-container">
            <Youtube className="youtube-logo" size={48} />
            <h1>YouTube Analytics</h1>
          </div>
          <p className="login-subtitle">
            Access your YouTube channel analytics and manage your content
          </p>
        </div>
        
        <div className="login-content">
          <div className="features">
            <div className="feature-item">
              <div className="feature-icon">📊</div>
              <h3>Analytics Dashboard</h3>
              <p>View detailed analytics for your videos and channel performance</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📹</div>
              <h3>Video Management</h3>
              <p>Browse and analyze all your uploaded videos</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📈</div>
              <h3>Performance Insights</h3>
              <p>Get insights into views, engagement, and growth metrics</p>
            </div>
          </div>
          
          <button 
            className="login-button"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <div className="button-loading">
                <div className="spinner"></div>
                <span>Connecting...</span>
              </div>
            ) : (
              <>
                <LogIn size={20} />
                <span>Sign in with Google</span>
              </>
            )}
          </button>
          
          <p className="login-note">
            You'll be redirected to Google to authenticate with your YouTube account
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
