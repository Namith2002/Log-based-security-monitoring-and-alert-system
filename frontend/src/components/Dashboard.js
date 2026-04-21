/**
 * Dashboard Component - Main page showing overview with interactive widgets
 */
import React, { useState, useEffect, useCallback } from 'react';
import { statsAPI, alertsAPI } from '../services/api';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [threatsSummary, setThreatsSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [sortBy, setSortBy] = useState('created_at');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [days, setDays] = useState(7);
  const [refreshInterval, setRefreshInterval] = useState(30);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [dashboardStats, threatsSummaryData] = await Promise.all([
        statsAPI.getDashboardStats(days),
        statsAPI.getThreatsSummary(days),
      ]);
      
      setStats(dashboardStats);
      setThreatsSummary(threatsSummaryData);
      
      // Get alerts with the specified limit
      const alertsData = await alertsAPI.getAlerts({ limit: 50, is_resolved: false });
      setAlerts(alertsData.alerts || []);
      
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchData();
    
    if (autoRefresh) {
      const interval = setInterval(fetchData, refreshInterval * 1000);
      return () => clearInterval(interval);
    }
  }, [fetchData, autoRefresh, refreshInterval]);

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  // Filter and sort alerts
  const filteredAlerts = filterSeverity === 'all' 
    ? alerts 
    : alerts.filter(a => a.severity === filterSeverity);
  
  const sortedAlerts = [...filteredAlerts].sort((a, b) => {
    if (sortBy === 'created_at') {
      return new Date(b.created_at) - new Date(a.created_at);
    } else if (sortBy === 'severity') {
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    }
    return 0;
  });

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'critical': return '#ff0055';
      case 'high': return '#ff006e';
      case 'medium': return '#ffbe0b';
      case 'low': return '#00ff41';
      default: return '#00d4ff';
    }
  };

  const logStats = stats?.log_stats || {};
  const alertStats = stats?.alert_stats || {};

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Security Monitoring Dashboard</h1>
        </div>
        <div className="header-controls">
          <div className="control-group">
            <label>Auto Refresh:</label>
            <button 
              className={`btn-toggle ${autoRefresh ? 'active' : ''}`}
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              {autoRefresh ? '✓ ON' : '○ OFF'}
            </button>
          </div>
          
          <div className="control-group">
            <label>Refresh Rate:</label>
            <select 
              value={refreshInterval} 
              onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
              className="control-select"
            >
              <option value="10">10s</option>
              <option value="30">30s</option>
              <option value="60">60s</option>
            </select>
          </div>

          <div className="control-group">
            <label>Time Range:</label>
            <select 
              value={days} 
              onChange={(e) => setDays(parseInt(e.target.value))}
              className="control-select"
            >
              <option value="1">Last 24h</option>
              <option value="7">Last 7d</option>
              <option value="30">Last 30d</option>
            </select>
          </div>

          <button 
            className="btn-refresh"
            onClick={fetchData}
            title="Refresh immediately"
          >
            ⟳ Refresh
          </button>
        </div>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Logs</h3>
          <p className="metric-value">{logStats.total_logs || 0}</p>
          <p className="metric-label">in last 7 days</p>
        </div>

        <div className="metric-card">
          <h3>Total Alerts</h3>
          <p className="metric-value alert-high">{alertStats.total_alerts || 0}</p>
          <p className="metric-label">generated</p>
        </div>

        <div className="metric-card">
          <h3>Critical Alerts</h3>
          <p className="metric-value alert-critical">{alertStats.critical_alerts || 0}</p>
          <p className="metric-label">requiring attention</p>
        </div>

        <div className="metric-card">
          <h3>Failed Logins</h3>
          <p className="metric-value">{threatsSummary?.failed_logins || 0}</p>
          <p className="metric-label">attempts detected</p>
        </div>

        <div className="metric-card">
          <h3>Unique IPs</h3>
          <p className="metric-value">{threatsSummary?.unique_ips || 0}</p>
          <p className="metric-label">active</p>
        </div>

        <div className="metric-card">
          <h3>Error Spikes</h3>
          <p className="metric-value">{threatsSummary?.error_spike_alerts || 0}</p>
          <p className="metric-label">detected</p>
        </div>
      </div>

      {/* Threat Summary */}
      {threatsSummary && (
        <div className="threat-summary">
          <h2>Threat Detection Summary</h2>
          <div className="threat-grid">
            <div className="threat-item">
              <h4>Brute Force Attacks</h4>
              <p>{threatsSummary.brute_force_alerts}</p>
            </div>
            <div className="threat-item">
              <h4>Suspicious IP Detected</h4>
              <p>{threatsSummary.suspicious_ip_alerts}</p>
            </div>
            <div className="threat-item">
              <h4>Error Spike Alerts</h4>
              <p>{threatsSummary.error_spike_alerts}</p>
            </div>
          </div>

          {/* Top Active IPs */}
          {threatsSummary.top_active_ips && threatsSummary.top_active_ips.length > 0 && (
            <div className="top-ips">
              <h3>Top Active IPs</h3>
              <table>
                <thead>
                  <tr>
                    <th>IP Address</th>
                    <th>Activity Count</th>
                  </tr>
                </thead>
                <tbody>
                  {threatsSummary.top_active_ips.map((ip, idx) => (
                    <tr key={idx}>
                      <td className="ip-cell">{ip.ip}</td>
                      <td>{ip.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Recent Alerts */}
      {alerts.length > 0 && (
        <div className="recent-alerts">
          <div className="alerts-header">
            <h2>Recent Alerts ({alerts.length})</h2>
            <div className="alerts-controls">
              <select 
                value={filterSeverity} 
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="control-select"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical Only</option>
                <option value="high">High Only</option>
                <option value="medium">Medium Only</option>
                <option value="low">Low Only</option>
              </select>

              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="control-select"
              >
                <option value="created_at">Newest First</option>
                <option value="severity">By Severity</option>
              </select>
            </div>
          </div>

          <div className="alerts-list">
            {sortedAlerts.length > 0 ? (
              sortedAlerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className={`alert-item alert-${alert.severity}`}
                  onClick={() => setSelectedAlert(alert)}
                  style={{ cursor: 'pointer' }}
                >
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                    <div style={{flex: 1}}>
                      <div className="alert-type">{alert.alert_type.replace(/_/g, ' ').toUpperCase()}</div>
                      <div className="alert-message">{alert.message}</div>
                      {alert.ip_address && <div className="alert-ip">IP: {alert.ip_address}</div>}
                      <div className="alert-time">{new Date(alert.created_at).toLocaleString()}</div>
                    </div>
                    <div className="severity-badge" style={{backgroundColor: getSeverityColor(alert.severity)}}>
                      {alert.severity.toUpperCase()}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{padding: '20px', color: '#00ff41'}}>No alerts match the selected filters.</div>
            )}
          </div>
        </div>
      )}

      {/* Chart Placeholder */}
      {stats?.logs_over_time && (
        <div className="charts-section">
          <h2>Activity Over Time</h2>
          <div className="chart-container">
            <h3>Logs Per Day</h3>
            <div className="simple-chart">
              {stats.logs_over_time.map((item, idx) => (
                <div key={idx} className="chart-bar" style={{height: `${(item.count / 10) * 100}px`}} title={`${item.date}: ${item.count} logs`}></div>
              ))}
            </div>
          </div>

          <div className="chart-container">
            <h3>Alerts Per Day</h3>
            <div className="simple-chart">
              {stats.alerts_over_time.map((item, idx) => (
                <div key={idx} className="chart-bar alert-bar" style={{height: `${(item.count / 10) * 100}px`}} title={`${item.date}: ${item.count} alerts`}></div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div className="modal-overlay" onClick={() => setSelectedAlert(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Alert Details</h2>
              <button className="modal-close" onClick={() => setSelectedAlert(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="detail-row">
                <label>Type:</label>
                <span>{selectedAlert.alert_type.replace(/_/g, ' ').toUpperCase()}</span>
              </div>
              <div className="detail-row">
                <label>Severity:</label>
                <span style={{color: getSeverityColor(selectedAlert.severity)}} className="detail-badge">
                  {selectedAlert.severity.toUpperCase()}
                </span>
              </div>
              <div className="detail-row">
                <label>Message:</label>
                <span>{selectedAlert.message}</span>
              </div>
              {selectedAlert.ip_address && (
                <div className="detail-row">
                  <label>IP Address:</label>
                  <span className="ip-cell">{selectedAlert.ip_address}</span>
                </div>
              )}
              <div className="detail-row">
                <label>Timestamp:</label>
                <span>{new Date(selectedAlert.created_at).toLocaleString()}</span>
              </div>
              <div className="detail-row">
                <label>Status:</label>
                <span>{selectedAlert.is_resolved ? 'RESOLVED' : 'ACTIVE'}</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setSelectedAlert(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
