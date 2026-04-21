/**
 * Global Search Component
 */
import React, { useState, useRef, useEffect } from 'react';
import { logsAPI, alertsAPI } from '../services/api';
import '../styles/SearchBar.css';

const SearchBar = ({ onNavigate }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);

  // Close results when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (value) => {
    setQuery(value);

    if (!value.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setLoading(true);
    try {
      const searchLower = value.toLowerCase();
      const [logsData, alertsData] = await Promise.all([
        logsAPI.getLogs({ limit: 5 }).catch(() => ({ logs: [] })),
        alertsAPI.getAlerts({ limit: 5 }).catch(() => ({ alerts: [] })),
      ]);

      const logs = (logsData.logs || [])
        .filter(log => 
          log.event_type?.toLowerCase().includes(searchLower) ||
          log.ip_address?.toLowerCase().includes(searchLower) ||
          log.user?.toLowerCase().includes(searchLower)
        )
        .slice(0, 3)
        .map(log => ({
          id: `log-${log.id}`,
          type: 'log',
          title: `${log.event_type}`,
          subtitle: `IP: ${log.ip_address} | User: ${log.user || 'N/A'}`,
          timestamp: log.timestamp,
          icon: '📋',
        }));

      const alerts = (alertsData.alerts || [])
        .filter(alert =>
          alert.alert_type?.toLowerCase().includes(searchLower) ||
          alert.message?.toLowerCase().includes(searchLower) ||
          alert.ip_address?.toLowerCase().includes(searchLower)
        )
        .slice(0, 3)
        .map(alert => ({
          id: `alert-${alert.id}`,
          type: 'alert',
          title: alert.alert_type.replace(/_/g, ' ').toUpperCase(),
          subtitle: alert.message,
          severity: alert.severity,
          icon: '🚨',
        }));

      const combined = [...alerts, ...logs];
      setResults(combined.slice(0, 8)); // Max 8 results
      setShowResults(combined.length > 0);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (result) => {
    setQuery('');
    setShowResults(false);
    
    if (result.type === 'log') {
      onNavigate?.('logs');
    } else if (result.type === 'alert') {
      onNavigate?.('alerts');
    }
  };

  const getSeverityColor = (severity) => {
    const colors = {
      critical: '#ff0055',
      high: '#ff006e',
      medium: '#ffbe0b',
      low: '#00ff41',
    };
    return colors[severity] || '#00d4ff';
  };

  return (
    <div className="search-bar-container" ref={searchRef}>
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          className="search-input"
          placeholder="Search logs, alerts, IPs..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query && setShowResults(true)}
        />
        {query && (
          <button 
            className="search-clear"
            onClick={() => {
              setQuery('');
              setResults([]);
              setShowResults(false);
            }}
            title="Clear search"
          >
            ✕
          </button>
        )}
      </div>

      {showResults && (
        <div className="search-results">
          {loading && (
            <div className="search-loading">
              <div className="spinner-mini"></div> Searching...
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="results-list">
              {results.map((result) => (
                <button
                  key={result.id}
                  className={`result-item result-${result.type}`}
                  onClick={() => handleResultClick(result)}
                  style={{
                    borderLeftColor: result.severity ? getSeverityColor(result.severity) : '#00ff41'
                  }}
                >
                  <span className="result-icon">{result.icon}</span>
                  <div className="result-content">
                    <div className="result-title">{result.title}</div>
                    <div className="result-subtitle">{result.subtitle}</div>
                  </div>
                  {result.severity && (
                    <span 
                      className="result-badge"
                      style={{ backgroundColor: getSeverityColor(result.severity) }}
                    >
                      {result.severity.toUpperCase()}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <div className="search-empty">
              No results found for "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
