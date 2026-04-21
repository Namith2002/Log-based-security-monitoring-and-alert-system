/**
 * Reports & Analytics Component
 */
import React, { useState, useEffect, useCallback } from 'react';
import { statsAPI, alertsAPI } from '../services/api';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../styles/Reports.css';

const Reports = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [alertStats, setAlertStats] = useState(null);
  const [threatStats, setThreatStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(7);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [dashboard, alerts, threats] = await Promise.all([
        statsAPI.getDashboardStats(days),
        alertsAPI.getAlerts({ limit: 100 }),
        statsAPI.getThreatsSummary(days),
      ]);
      setDashboardData(dashboard);
      setAlertStats(alerts);
      setThreatStats(threats);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <div className="loading"><div className="spinner"></div> Loading reports...</div>;

  const COLORS = ['#00d4ff', '#4caf50', '#ffb84d', '#ff4444'];

  // Helper function to aggregate alerts by type
  const getAlertTypeSummary = (alerts) => {
    if (!alerts || !Array.isArray(alerts)) return [];
    
    const summary = {};
    alerts.forEach(alert => {
      const type = alert.alert_type || 'unknown';
      summary[type] = (summary[type] || 0) + 1;
    });
    
    return Object.entries(summary).map(([type, count]) => ({
      type: type.charAt(0).toUpperCase() + type.slice(1),
      count: count
    }));
  };

  return (
    <div className="reports-container">
      <div className="flex-between" style={{ marginBottom: '24px' }}>
        <h1>📊 Reports & Analytics</h1>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="date-selector">
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      <div className="grid grid-2">
        {/* Logs Over Time */}
        <div className="card">
          <h3>📈 Log Activity Trend</h3>
          {dashboardData?.logs_over_time && (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dashboardData.logs_over_time}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3a4555" />
                <XAxis dataKey="date" stroke="#a0a0a0" />
                <YAxis stroke="#a0a0a0" />
                <Tooltip contentStyle={{ backgroundColor: '#1a1f2e', border: '1px solid #3a4555' }} />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#00d4ff" strokeWidth={2} dot={{ fill: '#00d4ff' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Alerts Over Time */}
        <div className="card">
          <h3>🚨 Alert Trend</h3>
          {dashboardData?.alerts_over_time && (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dashboardData.alerts_over_time}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3a4555" />
                <XAxis dataKey="date" stroke="#a0a0a0" />
                <YAxis stroke="#a0a0a0" />
                <Tooltip contentStyle={{ backgroundColor: '#1a1f2e', border: '1px solid #3a4555' }} />
                <Bar dataKey="count" fill="#ff4444" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Alert Distribution */}
        <div className="card">
          <h3>🎯 Alert Types Distribution</h3>
          {alertStats && alertStats.alerts && alertStats.alerts.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getAlertTypeSummary(alertStats.alerts)}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1a1f2e', border: '1px solid #3a4555' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ textAlign: 'center', color: '#888' }}>No alert data available</p>
          )}
        </div>

        {/* Top Threats */}
        <div className="card">
          <h3>⚡ Top Threat Types</h3>
          {threatStats && (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart layout="vertical" data={threatStats.alert_types || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3a4555" />
                <XAxis type="number" stroke="#a0a0a0" />
                <YAxis dataKey="name" type="category" width={150} stroke="#a0a0a0" />
                <Tooltip contentStyle={{ backgroundColor: '#1a1f2e', border: '1px solid #3a4555' }} />
                <Bar dataKey="value" fill="#ffb84d" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="card" style={{ marginTop: '24px' }}>
        <h3>📋 Summary Report</h3>
        <div className="summary-grid">
          <div className="summary-item">
            <div className="summary-label">Total Logs Analyzed</div>
            <div className="summary-value">{dashboardData?.stats?.total_logs || 0}</div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Total Alerts Generated</div>
            <div className="summary-value">{dashboardData?.stats?.total_alerts || 0}</div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Critical Alerts</div>
            <div className="summary-value critical">{dashboardData?.stats?.critical_alerts || 0}</div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Failed Logins</div>
            <div className="summary-value warning">{threatStats?.failed_logins || 0}</div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Unique IPs</div>
            <div className="summary-value">{threatStats?.unique_ips || 0}</div>
          </div>
          <div className="summary-item">
            <div className="summary-label">Error Events</div>
            <div className="summary-value danger">{dashboardData?.stats?.error_events || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
