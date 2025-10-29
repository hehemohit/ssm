import { NavLink } from 'react-router-dom'
import { 
  BarChart3, 
  Video, 
  TrendingUp, 
  Menu,
  X,
  Youtube,
  UploadCloud
} from 'lucide-react'
import './Sidebar.css'

const Sidebar = ({ isOpen, onToggle }) => {
  const menuItems = [
    { path: '/', icon: UploadCloud, label: 'Upload One Place' },
    { path: '/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/videos', icon: Video, label: 'Videos' },
    { path: '/analytics', icon: TrendingUp, label: 'Analytics' },
    { path: '/upload', icon: Menu, label: 'Upload' }
  ]

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={onToggle}></div>
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Youtube className="youtube-icon" size={24} />
            <span className="logo-text">YouTube Studio</span>
          </div>
          <button className="sidebar-close" onClick={onToggle}>
            <X size={20} />
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `nav-item ${isActive ? 'active' : ''}`
              }
              onClick={() => window.innerWidth < 768 && onToggle()}
            >
              <item.icon size={20} />
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        
        <div className="sidebar-footer">
          <div className="sidebar-info">
            <p className="version">v1.0.0</p>
            <p className="description">YouTube Analytics Dashboard</p>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar
