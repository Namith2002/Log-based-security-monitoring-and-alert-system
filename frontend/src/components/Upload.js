/**
 * Upload Logs Component
 */
import React, { useState } from 'react';
import { logsAPI } from '../services/api';
import '../styles/Upload.css';

const UploadLogs = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;

    setFile(selectedFile);
    setError(null);
    setResult(null);

    try {
      setLoading(true);
      const response = await logsAPI.uploadLog(selectedFile);
      setResult(response);
      setFile(null);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload log file');
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="upload-container">
      <h1>Upload Log Files</h1>
      <p className="subtitle">Upload .log or .txt files to be processed and analyzed</p>

      {error && <div className="alert alert-danger">{error}</div>}
      {result && (
        <div className="alert alert-success">
          <h3>Upload Successful! ✓</h3>
          <p><strong>File:</strong> {result.filename}</p>
          <p><strong>Processed:</strong> {result.processed} logs</p>
          <p><strong>Failed:</strong> {result.failed} logs</p>
          <p><strong>Alerts Generated:</strong> {result.alerts_generated}</p>
        </div>
      )}

      <div
        className={`upload-zone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="upload-icon">📁</div>
        <h2>Drag and drop your log file here</h2>
        <p>or</p>
        <label className="upload-button">
          <input
            type="file"
            accept=".log,.txt"
            onChange={handleChange}
            disabled={loading}
            style={{ display: 'none' }}
          />
          <span>{loading ? 'Uploading...' : 'Click to select file'}</span>
        </label>

        {file && (
          <div className="selected-file">
            <p>Selected: <strong>{file.name}</strong></p>
            <p>Size: {(file.size / 1024).toFixed(2)} KB</p>
          </div>
        )}
      </div>

      <div className="upload-info">
        <h3>Supported Formats</h3>
        <ul>
          <li>.log files</li>
          <li>.txt files</li>
        </ul>

        <h3>Log Format Examples</h3>
        <pre className="code-block">
{`Apache/Nginx Format:
192.168.1.1 - user [17/Apr/2026:10:15:30 +0000] "GET /api/logs HTTP/1.1" 200 1234

Failed Login:
2026-04-17 10:15:30 Failed login attempt for user 'admin' from 192.168.1.100

Generic Format:
2026-04-17 10:15:30 ERROR: Database connection failed

Syslog Format:
Apr 17 10:15:30 hostname sshd[1234]: Failed password for invalid user from 192.168.1.100`}
        </pre>
      </div>
    </div>
  );
};

export default UploadLogs;
