/**
 * Notification Popup Component for Critical Alerts
 */
import React, { useState, useEffect } from 'react';
import { alertsAPI } from '../services/api';
import '../styles/NotificationPopup.css';

const NotificationPopup = () => {
  const [criticalAlerts, setCriticalAlerts] = useState([]);
  const [displayedIds, setDisplayedIds] = useState(new Set());
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const fetchCriticalAlerts = async () => {
      try {
        const data = await alertsAPI.getAlerts({
          severity: 'critical',
          is_read: false,
          limit: 100,
        });
        
        const alerts = data.alerts || [];
        
        // Only show alerts that haven't been displayed yet
        const newAlerts = alerts.filter(alert => !displayedIds.has(alert.id));
        
        if (newAlerts.length > 0) {
          setCriticalAlerts(newAlerts);
          setIsVisible(true);
          
          // Add new alerts to displayed set
          const newIds = new Set(displayedIds);
          newAlerts.forEach(alert => newIds.add(alert.id));
          setDisplayedIds(newIds);
        }
      } catch (err) {
        console.error('Error fetching critical alerts:', err);
      }
    };

    // Poll for critical alerts every 10 seconds
    const interval = setInterval(fetchCriticalAlerts, 10000);
    
    // Fetch immediately on mount
    fetchCriticalAlerts();
    
    return () => clearInterval(interval);
  }, [displayedIds]);

  const handleDismiss = () => {
    setIsVisible(false);
    setCriticalAlerts([]);
  };

  const handleMarkAsRead = async (alertId) => {
    try {
      await alertsAPI.updateAlert(alertId, { is_read: true });
      setCriticalAlerts(criticalAlerts.filter(a => a.id !== alertId));
      
      if (criticalAlerts.length <= 1) {
        setIsVisible(false);
      }
    } catch (err) {
      console.error('Error marking alert as read:', err);
    }
  };

  if (!isVisible || criticalAlerts.length === 0) {
    return null;
  }

  const latestAlert = criticalAlerts[0];

  return (
    <div className="notification-popup-overlay">
      <div className="notification-popup">
        <div className="notification-header">
          <div className="notification-title">
            <span className="alert-icon">⚠️</span>
            <span>CRITICAL ALERT</span>
          </div>
          <button 
            className="close-btn" 
            onClick={handleDismiss}
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
        
        <div className="notification-content">
          <div className="alert-details">
            <p className="alert-message">{latestAlert.message}</p>
            
            <div className="alert-metadata">
              <div className="metadata-row">
                <span className="label">Type:</span>
                <span className="value">{latestAlert.alert_type.replace(/_/g, ' ').toUpperCase()}</span>
              </div>
              <div className="metadata-row">
                <span className="label">IP Address:</span>
                <span className="value">{latestAlert.ip_address || 'N/A'}</span>
              </div>
              <div className="metadata-row">
                <span className="label">Threat Count:</span>
                <span className="value">{latestAlert.threat_count}</span>
              </div>
              <div className="metadata-row">
                <span className="label">Time:</span>
                <span className="value">{new Date(latestAlert.created_at).toLocaleString()}</span>
              </div>
            </div>

            {criticalAlerts.length > 1 && (
              <div className="more-alerts-badge">
                +{criticalAlerts.length - 1} more critical alert{criticalAlerts.length - 1 !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>

        <div className="notification-footer">
          <button 
            className="btn btn-secondary"
            onClick={handleDismiss}
          >
            Dismiss
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => handleMarkAsRead(latestAlert.id)}
          >
            Mark as Read
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationPopup;
