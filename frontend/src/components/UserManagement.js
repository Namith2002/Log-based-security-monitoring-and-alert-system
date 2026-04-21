/**
 * User Management Component
 */
import React, { useState } from 'react';
import '../styles/UserManagement.css';

const UserManagement = () => {
  const [users, setUsers] = useState([
    { id: 1, username: 'admin', email: 'admin@example.com', role: 'admin', status: 'active', created: '2026-01-15' },
    { id: 2, username: 'analyst', email: 'analyst@example.com', role: 'analyst', status: 'active', created: '2026-02-20' },
    { id: 3, username: 'viewer', email: 'viewer@example.com', role: 'viewer', status: 'active', created: '2026-03-10' },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ username: '', email: '', role: 'analyst' });

  const handleAdd = () => {
    if (formData.username && formData.email) {
      setUsers([...users, {
        id: Math.max(...users.map(u => u.id), 0) + 1,
        ...formData,
        status: 'active',
        created: new Date().toISOString().split('T')[0],
      }]);
      setFormData({ username: '', email: '', role: 'analyst' });
      setShowForm(false);
    }
  };

  const handleDelete = (id) => {
    setUsers(users.filter(u => u.id !== id));
  };

  const toggleStatus = (id) => {
    setUsers(users.map(u =>
      u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
    ));
  };

  return (
    <div className="user-management-container">
      <div className="flex-between" style={{ marginBottom: '24px' }}>
        <h1>👥 User Management</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add User'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '24px', backgroundColor: '#252d3d' }}>
          <h3>➕ Add New User</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Enter username"
              />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="Enter email"
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                <option value="viewer">Viewer (Read-only)</option>
                <option value="analyst">Analyst (View & Analyze)</option>
                <option value="admin">Administrator (Full Access)</option>
              </select>
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleAdd}>✓ Create User</button>
        </div>
      )}

      <div className="card">
        <h3>📋 Active Users</h3>
        <div className="users-table">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="user-name">
                      <div className="user-avatar">{user.username[0].toUpperCase()}</div>
                      <div>{user.username}</div>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-${user.role === 'admin' ? 'critical' : user.role === 'analyst' ? 'warning' : 'info'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${user.status === 'active' ? 'success' : 'danger'}`}>
                      {user.status === 'active' ? '✓ Active' : '✗ Inactive'}
                    </span>
                  </td>
                  <td>{user.created}</td>
                  <td className="actions">
                    <button
                      className="btn btn-small btn-secondary"
                      onClick={() => toggleStatus(user.id)}
                      title={user.status === 'active' ? 'Deactivate' : 'Activate'}
                    >
                      {user.status === 'active' ? '🔒' : '🔓'}
                    </button>
                    {user.id !== 1 && (
                      <button
                        className="btn btn-small btn-danger"
                        onClick={() => handleDelete(user.id)}
                        title="Delete user"
                      >
                        🗑️
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Information */}
      <div className="grid grid-3" style={{ marginTop: '24px' }}>
        <div className="card">
          <h4>👁️ Viewer Role</h4>
          <ul className="role-permissions">
            <li>✓ View dashboard</li>
            <li>✓ View logs</li>
            <li>✓ View alerts</li>
            <li>✓ View reports</li>
            <li>✗ No modifications</li>
          </ul>
        </div>
        <div className="card">
          <h4>🔍 Analyst Role</h4>
          <ul className="role-permissions">
            <li>✓ All viewer permissions</li>
            <li>✓ Upload logs</li>
            <li>✓ Manage alerts</li>
            <li>✓ Configure rules</li>
            <li>✗ User management</li>
          </ul>
        </div>
        <div className="card">
          <h4>⚙️ Admin Role</h4>
          <ul className="role-permissions">
            <li>✓ All permissions</li>
            <li>✓ Manage users</li>
            <li>✓ System settings</li>
            <li>✓ Access logs</li>
            <li>✓ Full control</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
