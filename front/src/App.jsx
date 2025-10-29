import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import Videos from './components/Videos'
import Analytics from './components/Analytics'
import Upload from './components/Upload'
import SmmHome from './components/SmmHome'
import Login from './components/Login'
import Callback from './components/Callback'
import authService from './services/authService'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = authService.isAuthenticated()
      setIsAuthenticated(authenticated)
      setLoading(false)
    }

    checkAuth()
  }, [])

  const handleLogin = () => {
    window.location.href = authService.getAuthUrl()
  }

  const handleLogout = () => {
    authService.logout()
    setIsAuthenticated(false)
  }

  const AppShell = ({ children }) => (
    <div className="app">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <div className="main-content">
        <Header onLogout={handleLogout} onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <div className="content">{children}</div>
      </div>
    </div>
  )

  return (
    <Router>
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      ) : (
        <Routes>
          {/* Public routes */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <AppShell>
                  <SmmHome />
                </AppShell>
              ) : (
                <Login onLogin={handleLogin} />
              )
            }
          />
          <Route path="/callback" element={<Callback onAuthSuccess={() => setIsAuthenticated(true)} />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              isAuthenticated ? (
                <AppShell>
                  <Dashboard />
                </AppShell>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/videos"
            element={
              isAuthenticated ? (
                <AppShell>
                  <Videos />
                </AppShell>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/analytics"
            element={
              isAuthenticated ? (
                <AppShell>
                  <Analytics />
                </AppShell>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/upload"
            element={
              isAuthenticated ? (
                <AppShell>
                  <Upload />
                </AppShell>
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>
      )}
    </Router>
  )
}

export default App
