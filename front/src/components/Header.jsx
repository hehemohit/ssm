import { useState } from 'react'
import { Menu, Search, Bell, User, LogOut } from 'lucide-react'
import './Header.css'

const Header = ({ onLogout, onMenuToggle }) => {
  const [showUserMenu, setShowUserMenu] = useState(false)

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-button" onClick={onMenuToggle}>
          <Menu size={20} />
        </button>
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search videos, channels, or analytics..."
            className="search-input"
          />
        </div>
      </div>
      
      <div className="header-right">
        <button className="notification-button">
          <Bell size={20} />
          <span className="notification-badge">3</span>
        </button>
        
        <div className="user-menu-container">
          <button 
            className="user-button"
            onClick={() => setShowUserMenu(!showUserMenu)}
          >
            <User size={20} />
          </button>
          
          {showUserMenu && (
            <div className="user-menu">
              <div className="user-menu-header">
                <div className="user-avatar">
                  <User size={24} />
                </div>
                <div className="user-info">
                  <p className="user-name">YouTube Creator</p>
                  <p className="user-email">creator@youtube.com</p>
                </div>
              </div>
              <div className="user-menu-divider"></div>
              <button className="user-menu-item" onClick={onLogout}>
                <LogOut size={16} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
