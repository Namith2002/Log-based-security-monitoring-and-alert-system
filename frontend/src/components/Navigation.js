/**
 * Navigation Component
 */
import React, { useState, useEffect } from 'react';
import { alertsAPI } from '../services/api';
import '../styles/Navigation.css';

const Navigation = ({ currentPage, onPageChange }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const data = await alertsAPI.getUnreadCount();
        setUnreadCount(data.unread_count || 0);
      } catch (err) {
        console.error('Error fetching unread count:', err);
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 10000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'logs', label: 'Logs', icon: '📝' },
    { id: 'alerts', label: `Alerts${unreadCount > 0 ? ` (${unreadCount})` : ''}`, icon: '🚨' },
    { id: 'upload', label: 'Upload', icon: '📤' },
    { id: 'reports', label: 'Reports', icon: '📈' },
    { id: 'threats', label: 'Threat Analysis', icon: '🎯' },
    { id: 'health', label: 'System Health', icon: '💚' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
    { id: 'users', label: 'Users', icon: '👥' },
  ];

  return (
    <nav className="navigation">
      <div className="nav-header">
        <h2>🛡️ Log Security Monitor</h2>
      </div>

      <ul className="nav-menu">
        {navItems.map((item) => (
          <li key={item.id} className="nav-item">
            <button
              className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => onPageChange(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="nav-footer">
        <p>v1.0.0</p>
      </div>
    </nav>
  );
};

export default Navigation;
