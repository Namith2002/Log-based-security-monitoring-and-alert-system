/**
 * System Health Component
 */
import React, { useState, useEffect } from 'react';
import { statsAPI } from '../services/api';
import '../styles/SystemHealth.css';

const SystemHealth = () => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchHealth = async () => {
    try {
      const data = await statsAPI.getHealth();
      setHealth(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching health:', error);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div> Checking system health...</div>;

  const getStatusColor = (status) => {
    if (status === 'healthy') return '#4caf50';
    if (status === 'warning') return '#ffb84d';
    return '#ff4444';
  };

  const getStatusBadge = (status) => {
    if (status === 'healthy') return '✅ Healthy';
    if (status === 'warning') return '⚠️ Warning';
    return '❌ Error';
  };

  return (
    <div className="health-container">
      <h1>💓 System Health Monitor</h1>

      <div className="grid grid-2">
        {/* Overall Status */}
        <div className="card">
          <h3>📊 Overall Status</h3>
          <div className="overall-status">
            <div className="status-indicator" style={{ backgroundColor: getStatusColor(health?.overall_status) }}></div>
            <div className="status-text">
              <div className="status-title">{getStatusBadge(health?.overall_status)}</div>
              <div className="status-time">Last updated: {new Date().toLocaleTimeString()}</div>
            </div>
          </div>
          <div className="uptime-info">
            <div className="uptime-item">
              <div className="uptime-label">System Uptime</div>
              <div className="uptime-value">{Math.floor((health?.uptime_seconds || 0) / 3600)}h {Math.floor(((health?.uptime_seconds || 0) % 3600) / 60)}m</div>
            </div>
          </div>
        </div>

        {/* Database Status */}
        <div className="card">
          <h3>🗄️ Database Status</h3>
          <div className="health-detail">
            <div className="detail-row">
              <div className="detail-label">Connection Status</div>
              <div className="detail-value">
                <span className="status-badge" style={{ backgroundColor: health?.database?.connected ? '#4caf50' : '#ff4444' }}>
                  {health?.database?.connected ? '✅ Connected' : '❌ Disconnected'}
                </span>
              </div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Total Records</div>
              <div className="detail-value">{health?.database?.total_records || 0}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Database Size</div>
              <div className="detail-value">{health?.database?.size_mb?.toFixed(2) || 0} MB</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Response Time</div>
              <div className="detail-value">{health?.database?.response_time_ms || 0}ms</div>
            </div>
          </div>
        </div>

        {/* API Status */}
        <div className="card">
          <h3>🔌 API Status</h3>
          <div className="health-detail">
            <div className="detail-row">
              <div className="detail-label">API Server</div>
              <div className="detail-value">
                <span className="status-badge" style={{ backgroundColor: '#4caf50' }}>
                  ✅ Running
                </span>
              </div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Total Requests</div>
              <div className="detail-value">{health?.api?.total_requests || 0}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Average Response Time</div>
              <div className="detail-value">{health?.api?.avg_response_time_ms || 0}ms</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Last Request</div>
              <div className="detail-value">{health?.api?.last_request_time ? new Date(health.api.last_request_time).toLocaleTimeString() : 'N/A'}</div>
            </div>
          </div>
        </div>

        {/* Service Statistics */}
        <div className="card">
          <h3>📈 Service Statistics</h3>
          <div className="health-detail">
            <div className="detail-row">
              <div className="detail-label">Logs Processed</div>
              <div className="detail-value">{health?.service?.logs_processed || 0}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Alerts Generated</div>
              <div className="detail-value">{health?.service?.alerts_generated || 0}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">Threats Detected</div>
              <div className="detail-value">{health?.service?.threats_detected || 0}</div>
            </div>
            <div className="detail-row">
              <div className="detail-label">CPU Usage</div>
              <div className="cpu-bar">
                <div className="cpu-fill" style={{ width: `${health?.service?.cpu_usage || 0}%` }}></div>
              </div>
              <div className="cpu-percent">{health?.service?.cpu_usage?.toFixed(1) || 0}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="card" style={{ marginTop: '24px' }}>
        <h3>⚡ Performance Metrics</h3>
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-title">API Response Time</div>
            <div className="metric-value good">{health?.api?.avg_response_time_ms || 0}ms</div>
            <div className="metric-range">Target: &lt; 100ms</div>
          </div>
          <div className="metric-card">
            <div className="metric-title">Database Queries/sec</div>
            <div className="metric-value good">{health?.database?.queries_per_sec || 0}</div>
            <div className="metric-range">Healthy: &gt; 10</div>
          </div>
          <div className="metric-card">
            <div className="metric-title">Log Processing Rate</div>
            <div className="metric-value good">{health?.service?.logs_per_second || 0}</div>
            <div className="metric-range">Logs/second</div>
          </div>
          <div className="metric-card">
            <div className="metric-title">System Memory</div>
            <div className="metric-value good">{health?.service?.memory_usage_mb?.toFixed(0) || 0}MB</div>
            <div className="metric-range">Available: 2048MB</div>
          </div>
        </div>
      </div>

      {/* System Alerts */}
      {health?.system_alerts && health.system_alerts.length > 0 && (
        <div className="card" style={{ marginTop: '24px' }}>
          <h3>⚠️ System Alerts</h3>
          <div className="alerts-list">
            {health.system_alerts.map((alert, idx) => (
              <div key={idx} className={`alert-item alert-${alert.severity}`}>
                <div className="alert-severity">{alert.severity.toUpperCase()}</div>
                <div className="alert-message">{alert.message}</div>
                <div className="alert-time">{new Date(alert.timestamp).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemHealth;
