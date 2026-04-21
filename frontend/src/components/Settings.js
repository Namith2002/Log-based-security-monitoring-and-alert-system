/**
 * Settings/Configuration Component
 */
import React, { useState } from 'react';
import '../styles/Settings.css';

const Settings = () => {
  const [config, setConfig] = useState({
    failed_login_threshold: 5,
    failed_login_window: 15,
    error_spike_threshold: 10,
    error_spike_window: 5,
    suspicious_ips: '192.168.1.100\n10.0.0.50\n172.16.0.1',
    email_alerts_enabled: true,
    refresh_interval: 30,
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setConfig({
      ...config,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('appConfig', JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="settings-container">
      <h1>⚙️ Configuration Settings</h1>

      {saved && <div className="alert alert-success">Settings saved successfully!</div>}

      <div className="settings-grid">
        {/* Detection Rules */}
        <div className="settings-section">
          <h3>Detection Rules</h3>
          
          <div className="form-group">
            <label>Failed Login Threshold</label>
            <input
              type="number"
              name="failed_login_threshold"
              value={config.failed_login_threshold}
              onChange={handleChange}
              min="1"
            />
            <small>Number of failed attempts to trigger alert</small>
          </div>

          <div className="form-group">
            <label>Failed Login Window (minutes)</label>
            <input
              type="number"
              name="failed_login_window"
              value={config.failed_login_window}
              onChange={handleChange}
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Error Spike Threshold</label>
            <input
              type="number"
              name="error_spike_threshold"
              value={config.error_spike_threshold}
              onChange={handleChange}
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Error Spike Window (minutes)</label>
            <input
              type="number"
              name="error_spike_window"
              value={config.error_spike_window}
              onChange={handleChange}
              min="1"
            />
          </div>
        </div>

        {/* Suspicious IPs */}
        <div className="settings-section">
          <h3>Suspicious IP Addresses</h3>
          <div className="form-group">
            <label>IP List (one per line)</label>
            <textarea
              name="suspicious_ips"
              value={config.suspicious_ips}
              onChange={handleChange}
              placeholder="192.168.1.100&#10;10.0.0.50"
            />
          </div>
        </div>

        {/* Alerts */}
        <div className="settings-section">
          <h3>Alert Settings</h3>
          
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="email_alerts_enabled"
                checked={config.email_alerts_enabled}
                onChange={handleChange}
              />
              <span>Enable Email Alerts</span>
            </label>
          </div>

          <div className="form-group">
            <label>Dashboard Refresh Interval (seconds)</label>
            <input
              type="number"
              name="refresh_interval"
              value={config.refresh_interval}
              onChange={handleChange}
              min="5"
              max="300"
            />
          </div>
        </div>
      </div>

      <button className="btn btn-primary" onClick={handleSave}>
        💾 Save Settings
      </button>
    </div>
  );
};

export default Settings;
