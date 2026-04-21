/**
 * API Service for communicating with the backend
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'API request failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Logs API
export const logsAPI = {
  uploadLog: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    return fetch(`${API_BASE_URL}/logs/upload-log`, {
      method: 'POST',
      body: formData,
    }).then(res => res.json());
  },
  
  streamLog: async (rawLog) => {
    return apiCall('/logs/stream-log', {
      method: 'POST',
      body: JSON.stringify({ raw_log: rawLog }),
    });
  },
  
  getLogs: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/logs?${query}`);
  },
  
  getLog: async (logId) => {
    return apiCall(`/logs/${logId}`);
  },
  
  getStats: async (days = 7) => {
    return apiCall(`/logs/stats/overview?days=${days}`);
  },
  
  getLogsByIp: async (ipAddress, days = 7) => {
    return apiCall(`/logs/ip/${ipAddress}?days=${days}`);
  },
};

// Alerts API
export const alertsAPI = {
  getAlerts: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/alerts?${query}`);
  },
  
  getAlert: async (alertId) => {
    return apiCall(`/alerts/${alertId}`);
  },
  
  updateAlert: async (alertId, data) => {
    return apiCall(`/alerts/${alertId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  deleteAlert: async (alertId) => {
    return apiCall(`/alerts/${alertId}`, {
      method: 'DELETE',
    });
  },
  
  getStats: async (days = 7) => {
    return apiCall(`/alerts/stats/overview?days=${days}`);
  },
  
  getCriticalAlerts: async (days = 1) => {
    return apiCall(`/alerts/critical/list?days=${days}`);
  },
  
  getUnreadCount: async () => {
    return apiCall('/alerts/unread/count');
  },
};

// Stats API
export const statsAPI = {
  getDashboardStats: async (days = 7) => {
    return apiCall(`/stats/dashboard?days=${days}`);
  },
  
  getHealth: async () => {
    return apiCall('/stats/health');
  },
  
  getThreatsSummary: async (days = 7) => {
    return apiCall(`/stats/threats-summary?days=${days}`);
  },
};

const apiExport = {
  logsAPI,
  alertsAPI,
  statsAPI,
};

export default apiExport;
