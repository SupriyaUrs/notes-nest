import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { IoSearchOutline, IoAddOutline, IoCloudOfflineOutline } from 'react-icons/io5';
import ThemeToggle from './ThemeToggle';
import { getOfflineStatus } from '../services/api';

const Navbar = ({ searchQuery = '', setSearchQuery = () => {} }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [offline, setOffline] = useState(getOfflineStatus());

  // Poll offline status from API service periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setOffline(getOfflineStatus());
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    
    // If not on Home page, redirect to home page with search query
    if (location.pathname !== '/') {
      navigate(`/?q=${encodeURIComponent(val)}`);
    }
  };

  return (
    <nav className="glass-nav navbar">
      <div className="container nav-content">
        <Link to="/" className="logo-section">
          <span className="logo-icon">📝</span>
          <span className="logo-text">Aura Notes</span>
        </Link>

        <div className="search-bar-container">
          <IoSearchOutline className="search-icon" size={18} />
          <input
            type="text"
            placeholder="Search notes by title, description or tag..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="search-input"
          />
        </div>

        <div className="nav-actions">
          {offline && (
            <div className="offline-badge" title="Backend server down. Data saved in Local Storage.">
              <IoCloudOfflineOutline size={16} />
              <span>Offline Mode</span>
            </div>
          )}

          <ThemeToggle />

          <Link to="/add" className="btn btn-primary nav-add-btn">
            <IoAddOutline size={18} />
            <span>New Note</span>
          </Link>
        </div>
      </div>

      <style>{`
        .navbar {
          height: 70px;
          display: flex;
          align-items: center;
          transition: all 0.3s ease;
        }

        .nav-content {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem;
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .logo-icon {
          font-size: 1.75rem;
        }

        .logo-text {
          font-family: var(--font-display);
          font-size: 1.35rem;
          font-weight: 800;
          background: linear-gradient(135deg, var(--color-lavender), var(--color-blue));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -0.5px;
        }

        .search-bar-container {
          position: relative;
          flex: 1;
          max-width: 480px;
        }

        .search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding: 0.65rem 1rem 0.65rem 2.6rem;
          border-radius: 14px;
          background: var(--bg-input);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          font-size: 0.9rem;
          transition: all 0.25s ease;
        }

        .search-input:focus {
          border-color: var(--color-lavender);
          box-shadow: 0 0 0 3px var(--border-focus);
          background: var(--bg-card);
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .offline-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.4rem 0.75rem;
          background-color: rgba(243, 139, 168, 0.15);
          color: var(--color-rose);
          border: 1px solid rgba(243, 139, 168, 0.2);
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: 600;
          animation: pulseBadge 2s infinite;
        }

        .nav-add-btn {
          padding: 0.55rem 1.1rem;
          border-radius: 12px;
          font-size: 0.9rem;
        }

        @keyframes pulseBadge {
          0% { opacity: 0.8; }
          50% { opacity: 1; }
          100% { opacity: 0.8; }
        }

        @media (max-width: 768px) {
          .search-bar-container {
            display: none; /* Hide standard search bar on tablet/mobile header */
          }
          .nav-add-btn span {
            display: none; /* Hide text to save space */
          }
          .nav-add-btn {
            padding: 0.55rem;
            border-radius: 50%;
          }
          .offline-badge span {
            display: none;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
