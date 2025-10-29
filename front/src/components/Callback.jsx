import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import authService from '../services/authService'
import './Callback.css'

const Callback = ({ onAuthSuccess }) => {
  const [status, setStatus] = useState('processing')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search)
        const code = urlParams.get('code')
        const error = urlParams.get('error')

        if (error) {
          setError('Authentication was cancelled or failed')
          setStatus('error')
          return
        }

        if (!code) {
          setError('No authorization code received')
          setStatus('error')
          return
        }

        setStatus('processing')
        const success = await authService.handleCallback(code)

        if (success) {
          setStatus('success')
          onAuthSuccess()
          setTimeout(() => {
            navigate('/')
          }, 1500)
        } else {
          setError('Failed to authenticate with YouTube')
          setStatus('error')
        }
      } catch (err) {
        console.error('Callback error:', err)
        setError(err.message || 'An unexpected error occurred')
        setStatus('error')
      }
    }

    handleCallback()
  }, [navigate, onAuthSuccess])

  return (
    <div className="callback-container">
      <div className="callback-card">
        {status === 'processing' && (
          <>
            <div className="callback-spinner"></div>
            <h2>Authenticating...</h2>
            <p>Please wait while we set up your YouTube Analytics access</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="callback-success">✓</div>
            <h2>Success!</h2>
            <p>You've been successfully authenticated. Redirecting to dashboard...</p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="callback-error">✗</div>
            <h2>Authentication Failed</h2>
            <p>{error}</p>
            <button 
              className="retry-button"
              onClick={() => window.location.href = authService.getAuthUrl()}
            >
              Try Again
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default Callback
