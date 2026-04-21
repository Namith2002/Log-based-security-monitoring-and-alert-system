/**
 * Threat Analysis Component
 */
import React, { useState, useEffect } from 'react';
import { statsAPI, logsAPI } from '../services/api';
import '../styles/ThreatAnalysis.css';

const ThreatAnalysis = () => {
  const [threatData, setThreatData] = useState(null);
  const [topIPs, setTopIPs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIP, setSelectedIP] = useState(null);
  const [ipDetails, setIPDetails] = useState(null);

  useEffect(() => {
    fetchThreats();
  }, []);

  const fetchThreats = async () => {
    try {
      setLoading(true);
      const data = await statsAPI.getThreatsSummary(30);
      setThreatData(data);
      setTopIPs(data.top_active_ips || []);
    } catch (error) {
      console.error('Error fetching threats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchIPDetails = async (ip) => {
    try {
      const data = await logsAPI.getLogsByIp(ip, 30);
      setIPDetails({ ip, logs: data || [], count: (data || []).length });
      setSelectedIP(ip);
    } catch (error) {
      console.error('Error fetching IP details:', error);
      // Fallback: show basic info without logs
      setIPDetails({ ip, logs: [], count: 0 });
      setSelectedIP(ip);
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div> Loading threat analysis...</div>;

  const getThreatLevel = (count) => {
    if (count > 50) return { level: 'Critical', color: '#ff1744', badge: '🔴' };
    if (count > 20) return { level: 'High', color: '#ff4444', badge: '🟠' };
    if (count > 10) return { level: 'Medium', color: '#ffb84d', badge: '🟡' };
    return { level: 'Low', color: '#4caf50', badge: '🟢' };
  };

  return (
    <div className="threat-analysis-container">
      <h1>🔍 Threat Analysis</h1>

      <div className="grid grid-2">
        {/* Threat Summary */}
        <div className="card">
          <h3>🚨 Threat Summary</h3>
          <div className="threat-metrics">
            <div className="metric">
              <div className="metric-label">Failed Login Attempts</div>
              <div className="metric-value">{threatData?.failed_logins || 0}</div>
              <div className="metric-detail">Last 30 days</div>
            </div>
            <div className="metric">
              <div className="metric-label">Suspicious IP Addresses</div>
              <div className="metric-value">{threatData?.unique_ips || 0}</div>
              <div className="metric-detail">Active threat sources</div>
            </div>
            <div className="metric">
              <div className="metric-label">Error Spike Events</div>
              <div className="metric-value">{threatData?.error_spikes || 0}</div>
              <div className="metric-detail">Anomalies detected</div>
            </div>
          </div>
        </div>

        {/* Attack Types */}
        <div className="card">
          <h3>📊 Attack Types Detected</h3>
          <div className="attack-types">
            {threatData?.alert_types && threatData.alert_types.length > 0 ? (
              threatData.alert_types.map((type) => (
                <div key={type.name || type.type} className="attack-type">
                  <div className="attack-name">{type.name || type.type}</div>
                  <div className="attack-bar">
                    <div
                      className="attack-fill"
                      style={{
                        width: `${(type.value / Math.max(...threatData.alert_types.map(t => t.value || 0), 1)) * 100}%`,
                        backgroundColor: getThreatLevel(type.value || 0).color,
                      }}
                    ></div>
                  </div>
                  <div className="attack-count">{type.value || 0} events</div>
                </div>
              ))
            ) : (
              <p style={{ textAlign: 'center', color: '#888' }}>No attack data available</p>
            )}
          </div>
        </div>

        {/* Top Malicious IPs */}
        <div className="card">
          <h3>🎯 Top Malicious IPs</h3>
          <div className="threat-ips">
            {topIPs && topIPs.length > 0 ? (
              topIPs.slice(0, 10).map((ip, idx) => {
                const ipObj = typeof ip === 'object' ? ip : { ip, count: 0 };
                const threat = getThreatLevel(ipObj.count || 0);
                return (
                  <div
                    key={ipObj.ip || idx}
                    className="ip-row"
                    onClick={() => fetchIPDetails(ipObj.ip)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="ip-rank">{idx + 1}</div>
                    <div className="ip-address">
                      <div className="ip">{ipObj.ip}</div>
                      <div className="ip-threat">{threat.badge} {threat.level}</div>
                    </div>
                    <div className="ip-count">{ipObj.count || 0} events</div>
                  </div>
                );
              })
            ) : (
              <p style={{ textAlign: 'center', color: '#888' }}>No IP data available</p>
            )}
          </div>
        </div>

        {/* Selected IP Details */}
        {selectedIP && ipDetails && (
          <div className="card">
            <h3>📋 IP Details: {selectedIP}</h3>
            <div className="ip-detail-info">
              <div className="detail-item">
                <div className="detail-label">Total Events</div>
                <div className="detail-value">{ipDetails.count}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Threat Level</div>
                <div className="detail-value">
                  {getThreatLevel(ipDetails.count).badge} {getThreatLevel(ipDetails.count).level}
                </div>
              </div>
            </div>
            <div className="recent-logs" style={{ marginTop: '16px' }}>
              <h4>Recent Activity</h4>
              {ipDetails.logs?.slice(0, 5).map((log, idx) => (
                <div key={idx} className="log-entry">
                  <div className="log-time">{new Date(log.timestamp).toLocaleTimeString()}</div>
                  <div className="log-event">{log.event_type}</div>
                  <span className={`badge badge-${log.status === 'success' ? 'success' : 'danger'}`}>
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Risk Matrix */}
      <div className="card" style={{ marginTop: '24px' }}>
        <h3>⚠️ Risk Assessment Matrix</h3>
        <div className="risk-matrix">
          <div className="risk-item critical">
            <div className="risk-level">CRITICAL</div>
            <div className="risk-count">{threatData?.alert_types?.reduce((sum, t) => sum + (t.value > 50 ? 1 : 0), 0) || 0} events</div>
            <div className="risk-action">🔴 Immediate action required</div>
          </div>
          <div className="risk-item high">
            <div className="risk-level">HIGH</div>
            <div className="risk-count">{threatData?.alert_types?.reduce((sum, t) => sum + (t.value > 20 && t.value <= 50 ? 1 : 0), 0) || 0} events</div>
            <div className="risk-action">🟠 Review and respond</div>
          </div>
          <div className="risk-item medium">
            <div className="risk-level">MEDIUM</div>
            <div className="risk-count">{threatData?.alert_types?.reduce((sum, t) => sum + (t.value > 10 && t.value <= 20 ? 1 : 0), 0) || 0} events</div>
            <div className="risk-action">🟡 Monitor closely</div>
          </div>
          <div className="risk-item low">
            <div className="risk-level">LOW</div>
            <div className="risk-count">{threatData?.alert_types?.reduce((sum, t) => sum + (t.value <= 10 ? 1 : 0), 0) || 0} events</div>
            <div className="risk-action">🟢 Normal operation</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThreatAnalysis;
