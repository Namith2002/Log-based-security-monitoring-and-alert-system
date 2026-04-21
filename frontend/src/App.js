/**
 * Main App Component
 */
import React, { useState } from 'react';
import Navigation from './components/Navigation';
import Breadcrumb from './components/Breadcrumb';
import SearchBar from './components/SearchBar';
import Dashboard from './components/Dashboard';
import LogsTable from './components/LogsTable';
import AlertsTable from './components/AlertsTable';
import Upload from './components/Upload';
import Settings from './components/Settings';
import Reports from './components/Reports';
import ThreatAnalysis from './components/ThreatAnalysis';
import SystemHealth from './components/SystemHealth';
import UserManagement from './components/UserManagement';
import NotificationPopup from './components/NotificationPopup';
import './styles/Cyberpunk.css';
import './styles/PageTransitions.css';

const App = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    const pageContent = (() => {
      switch (currentPage) {
        case 'dashboard':
          return <Dashboard />;
        case 'logs':
          return (
            <div>
              <h1>Security Logs</h1>
              <LogsTable limit={50} />
            </div>
          );
        case 'alerts':
          return (
            <div>
              <h1>Security Alerts</h1>
              <AlertsTable limit={50} />
            </div>
          );
        case 'upload':
          return <Upload />;
        case 'settings':
          return <Settings />;
        case 'reports':
          return <Reports />;
        case 'threats':
          return <ThreatAnalysis />;
        case 'health':
          return <SystemHealth />;
        case 'users':
          return <UserManagement />;
        default:
          return <Dashboard />;
      }
    })();

    return (
      <div className="page-container" key={currentPage}>
        {pageContent}
      </div>
    );
  };

  return (
    <div className="container">
      <NotificationPopup />
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      <main className="main-content">
        <div className="top-bar">
          <Breadcrumb currentPage={currentPage} onNavigate={setCurrentPage} />
          <SearchBar onNavigate={setCurrentPage} />
        </div>
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
