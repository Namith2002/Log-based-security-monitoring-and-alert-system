/**
 * Breadcrumb Navigation Component
 */
import React from 'react';
import '../styles/Breadcrumb.css';

const Breadcrumb = ({ currentPage, onNavigate }) => {
  const breadcrumbs = [
    { label: 'Home', path: '/' },
  ];

  // Map page names to breadcrumb labels
  const pageLabels = {
    dashboard: 'Dashboard',
    logs: 'Logs',
    alerts: 'Alerts',
    upload: 'Upload',
    reports: 'Reports',
    'threat-analysis': 'Threat Analysis',
    'system-health': 'System Health',
    settings: 'Settings',
    'user-management': 'User Management',
  };

  const currentLabel = pageLabels[currentPage] || currentPage;

  if (currentPage === 'dashboard' || !currentPage) {
    // Only show home on dashboard
    return (
      <div className="breadcrumb-container">
        <nav className="breadcrumb">
          <span className="breadcrumb-item active">🏠 Home</span>
        </nav>
      </div>
    );
  }

  return (
    <div className="breadcrumb-container">
      <nav className="breadcrumb">
        <button 
          className="breadcrumb-item" 
          onClick={() => onNavigate?.('dashboard')}
          title="Go to Dashboard"
        >
          🏠 Home
        </button>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-item active" title={currentLabel}>
          {currentLabel}
        </span>
      </nav>
    </div>
  );
};

export default Breadcrumb;
