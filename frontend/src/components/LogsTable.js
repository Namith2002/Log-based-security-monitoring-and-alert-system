/**
 * Logs Table Component
 */
import React, { useState, useEffect } from 'react';
import { logsAPI } from '../services/api';
import '../styles/LogsTable.css';

const LogsTable = ({ limit = 50, filter = {} }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ skip: 0, limit });
  const [filters] = useState(filter);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const data = await logsAPI.getLogs({
          skip: pagination.skip,
          limit: pagination.limit,
          ...filters,
        });
        setLogs(data.logs || []);
        setPagination(prev => ({ ...prev, total: data.total }));
        setError(null);
      } catch (err) {
        console.error('Error fetching logs:', err);
        setError('Failed to load logs');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [pagination.skip, pagination.limit, filters]);

  const getStatusColor = (status) => {
    return status === 'success' ? '#4caf50' : '#f44336';
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: '#d32f2f',
      warning: '#ff9800',
      info: '#2196f3'
    };
    return colors[severity] || '#666';
  };

  if (loading) return <div className="loading">Loading logs...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (logs.length === 0) return <div className="no-data">No logs found</div>;

  return (
    <div className="logs-table-container">
      <table className="logs-table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>IP Address</th>
            <th>Event Type</th>
            <th>Status</th>
            <th>User</th>
            <th>Resource</th>
            <th>Severity</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="log-row">
              <td className="timestamp">
                {new Date(log.timestamp).toLocaleString()}
              </td>
              <td className="ip">{log.ip_address}</td>
              <td className="event-type">{log.event_type}</td>
              <td>
                <span
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(log.status) }}
                >
                  {log.status.toUpperCase()}
                </span>
              </td>
              <td className="user">{log.user || '-'}</td>
              <td className="resource">{log.resource || '-'}</td>
              <td>
                <span
                  className="severity-badge"
                  style={{ backgroundColor: getSeverityColor(log.severity) }}
                >
                  {log.severity.toUpperCase()}
                </span>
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

export default LogsTable;
