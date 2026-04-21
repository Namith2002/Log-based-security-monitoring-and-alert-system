/**
 * Alerts Table Component
 */
import React, { useState, useEffect } from 'react';
import { alertsAPI } from '../services/api';
import '../styles/AlertsTable.css';

const AlertsTable = ({ limit = 50, filter = {} }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ skip: 0, limit });
  const [filters] = useState(filter);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoading(true);
        const data = await alertsAPI.getAlerts({
          skip: pagination.skip,
          limit: pagination.limit,
          ...filters,
        });
        setAlerts(data.alerts || []);
        setPagination(prev => ({ ...prev, total: data.total }));
        setError(null);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        setError('Failed to load alerts');
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, [pagination.skip, pagination.limit, filters]);

  const handleMarkAsRead = async (alertId) => {
    try {
      await alertsAPI.updateAlert(alertId, { is_read: true });
      setAlerts(alerts.map(a => a.id === alertId ? {...a, is_read: true} : a));
    } catch (err) {
      console.error('Error updating alert:', err);
    }
  };

  const handleMarkAsResolved = async (alertId) => {
    try {
      await alertsAPI.updateAlert(alertId, { is_resolved: true });
      setAlerts(alerts.map(a => a.id === alertId ? {...a, is_resolved: true} : a));
    } catch (err) {
      console.error('Error resolving alert:', err);
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: '#d32f2f',
      high: '#f57c00',
      medium: '#fbc02d',
      low: '#388e3c'
    };
    return colors[severity] || '#666';
  };

  if (loading) return <div className="loading">Loading alerts...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (alerts.length === 0) return <div className="no-data">No alerts found</div>;

  return (
    <div className="alerts-table-container">
      <table className="alerts-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Severity</th>
            <th>Message</th>
            <th>IP Address</th>
            <th>Count</th>
            <th>Time</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={alert.id} className={`alert-row ${alert.is_read ? 'read' : 'unread'}`}>
              <td className="alert-type">{alert.alert_type.replace(/_/g, ' ').toUpperCase()}</td>
              <td>
                <span
                  className="severity-badge"
                  style={{ backgroundColor: getSeverityColor(alert.severity) }}
                >
                  {alert.severity.toUpperCase()}
                </span>
              </td>
              <td className="message">{alert.message}</td>
              <td className="ip">{alert.ip_address || 'N/A'}</td>
              <td className="count">{alert.threat_count}</td>
              <td className="time">
                {new Date(alert.created_at).toLocaleString()}
              </td>
              <td className="status">
                {alert.is_resolved ? (
                  <span className="status-badge resolved">Resolved</span>
                ) : (
                  <span className="status-badge active">Active</span>
                )}
              </td>
              <td className="actions">
                {!alert.is_read && (
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleMarkAsRead(alert.id)}
                    title="Mark as read"
                  >
                    ✓
                  </button>
                )}
                {!alert.is_resolved && (
                  <button
                    className="btn btn-sm btn-success"
                    onClick={() => handleMarkAsResolved(alert.id)}
                    title="Mark as resolved"
                  >
                    ✓✓
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => setPagination(p => ({...p, skip: Math.max(0, p.skip - p.limit)}))}
          disabled={pagination.skip === 0}
        >
          Previous
        </button>
        <span>
          Page {Math.floor(pagination.skip / pagination.limit) + 1} of {Math.ceil((pagination.total || 0) / pagination.limit)}
        </span>
        <button
          onClick={() => setPagination(p => ({...p, skip: p.skip + p.limit}))}
          disabled={pagination.skip + pagination.limit >= (pagination.total || 0)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AlertsTable;
