# 🛡️ Log-Based Security Monitoring and Alert System

A complete, production-ready system for collecting, analyzing, and monitoring system/application logs to detect security threats and generate real-time alerts.

## 🎯 Features

### Core Features
- ✅ **Log Ingestion**: Upload log files (.log, .txt) and stream logs in real-time
- ✅ **Log Parsing**: Intelligent parsing of multiple log formats (Apache, Nginx, Syslog, generic)
- ✅ **Threat Detection**: Automatic detection of:
  - Brute force attacks (multiple failed login attempts)
  - Suspicious IP access
  - Error spikes
  - Unusual time-based activity
  - Repeated access attempts
- ✅ **Alert System**: 
  - Email notifications
  - Pop-up alerts in dashboard
  - Alert severity levels (Low, Medium, High, Critical)
- ✅ **Dashboard**: 
  - Real-time metrics and statistics
  - Interactive charts
  - Alert management
  - Log browsing and filtering
- ✅ **API Endpoints**: Complete REST API for log and alert management

### Advanced Features
- 📊 Comprehensive statistics and reporting
- 🔍 Advanced log filtering and search
- 📈 Activity trends and analytics
- 🚨 Critical alert notifications
- 💾 SQLite database with automatic schema
- 🔐 Threat detection rules engine

## 📋 Tech Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | Python 3.8+, FastAPI, SQLAlchemy |
| **Frontend** | React 18, Vanilla CSS (Tailwind-compatible) |
| **Database** | SQLite |
| **Log Processing** | Python Regex, Pandas |
| **Email Alerts** | SMTP (Gmail/custom) |
| **Visualization** | Chart.js (via Recharts-style charts) |

## 📂 Project Structure

```
Log-based-security-monitoring-and-alert-system/
├── backend/
│   ├── app/
│   │   ├── config/
│   │   │   └── settings.py          # Configuration settings
│   │   ├── models/
│   │   │   └── models.py            # Database models
│   │   ├── services/
│   │   │   ├── database.py          # Database service
│   │   │   ├── log_service.py       # Log operations
│   │   │   └── alert_service.py     # Alert operations
│   │   ├── routes/
│   │   │   ├── logs.py              # Log endpoints
│   │   │   ├── alerts.py            # Alert endpoints
│   │   │   └── stats.py             # Statistics endpoints
│   │   ├── utils/
│   │   │   ├── log_parser.py        # Log parsing logic
│   │   │   ├── threat_detector.py   # Threat detection
│   │   │   ├── email_alerts.py      # Email service
│   │   │   └── auth.py              # Authentication (JWT)
│   │   └── main.py                  # FastAPI application
│   ├── requirements.txt             # Python dependencies
│   ├── .env.example                 # Environment template
│   ├── run.py                       # Application runner
│   └── init_db.py                   # Database initializer
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js         # Main dashboard
│   │   │   ├── AlertsTable.js       # Alerts display
│   │   │   ├── LogsTable.js         # Logs display
│   │   │   ├── Navigation.js        # Navigation menu
│   │   │   └── Upload.js            # File upload
│   │   ├── services/
│   │   │   └── api.js               # API client
│   │   ├── styles/
│   │   │   ├── Global.css           # Global styles
│   │   │   ├── Dashboard.css        # Dashboard styles
│   │   │   ├── AlertsTable.css      # Alerts styles
│   │   │   ├── LogsTable.css        # Logs styles
│   │   │   ├── Navigation.css       # Navigation styles
│   │   │   └── Upload.css           # Upload styles
│   │   ├── App.js                   # Main component
│   │   └── index.js                 # Entry point
│   ├── public/
│   │   ├── index.html               # HTML template
│   │   └── manifest.json            # PWA manifest
│   ├── package.json                 # NPM dependencies
│   └── .gitignore
│
├── database/
│   └── schema.sql                   # Database schema (auto-created)
│
├── sample-logs/
│   └── sample.log                   # Sample log file
│
└── README.md                         # This file
```

## 🚀 Quick Start

### Prerequisites
- Python 3.8 or higher
- Node.js 14+ and npm
- Git

### Backend Setup

#### 1. Clone and Navigate
```bash
cd Log-based-security-monitoring-and-alert-system/backend
```

#### 2. Create Virtual Environment
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

#### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

#### 4. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and update:
- `SECRET_KEY`: Change to a random string
- `SENDER_EMAIL`: Your email address
- `SENDER_PASSWORD`: Your app-specific password (for Gmail)
- `DATABASE_URL`: Optional, defaults to SQLite

#### 5. Initialize Database
```bash
python init_db.py
```

#### 6. Run Backend Server
```bash
python run.py
```

Backend will start at: `http://localhost:8000`
API Docs available at: `http://localhost:8000/docs`

### Frontend Setup

#### 1. Navigate to Frontend
```bash
cd ../frontend
```

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Start Development Server
```bash
npm start
```

Frontend will open at: `http://localhost:3000`

## 📖 API Documentation

### Base URL
```
http://localhost:8000/api
```

### Logs Endpoints

#### Upload Log File
```
POST /logs/upload-log
Content-Type: multipart/form-data

Response:
{
  "filename": "access.log",
  "processed": 150,
  "failed": 2,
  "alerts_generated": 5,
  "message": "Successfully processed 150 logs"
}
```

#### Stream Single Log
```
POST /logs/stream-log
Content-Type: application/json

Body:
{
  "raw_log": "2026-04-17 10:15:30 ERROR: Connection failed"
}

Response:
{
  "log_id": 123,
  "ip_address": "192.168.1.100",
  "event_type": "error",
  "status": "failure",
  "alerts_generated": 1,
  "alerts": [...]
}
```

#### Get Logs
```
GET /logs?skip=0&limit=50&days=7&ip_address=192.168.1.1&status=failure

Response:
{
  "logs": [...],
  "total": 250,
  "skip": 0,
  "limit": 50
}
```

#### Get Log Statistics
```
GET /logs/stats/overview?days=7

Response:
{
  "total_logs": 1250,
  "failed_logins": 45,
  "error_count": 67,
  "event_types": ["login", "error", "access"],
  "top_ips": ["192.168.1.100", "192.168.1.50"]
}
```

### Alerts Endpoints

#### Get Alerts
```
GET /alerts?skip=0&limit=50&severity=critical&is_resolved=false

Response:
{
  "alerts": [...],
  "total": 15,
  "skip": 0,
  "limit": 50
}
```

#### Update Alert Status
```
PUT /alerts/123
Content-Type: application/json

Body:
{
  "is_read": true,
  "is_resolved": false
}
```

#### Get Alert Statistics
```
GET /alerts/stats/overview?days=7

Response:
{
  "total_alerts": 150,
  "critical_alerts": 12,
  "unread_alerts": 8,
  "unresolved_alerts": 25,
  "by_type": {...},
  "by_severity": {...}
}
```

#### Get Critical Alerts
```
GET /alerts/critical/list?days=1
```

### Statistics Endpoints

#### Get Dashboard Stats
```
GET /stats/dashboard?days=7

Response:
{
  "log_stats": {...},
  "alert_stats": {...},
  "logs_over_time": [...],
  "alerts_over_time": [...]
}
```

#### Get System Health
```
GET /stats/health

Response:
{
  "status": "healthy",
  "database": "connected",
  "total_logs": 1250,
  "total_alerts": 150
}
```

#### Get Threats Summary
```
GET /stats/threats-summary?days=7

Response:
{
  "failed_logins": 45,
  "unique_ips": 12,
  "brute_force_alerts": 3,
  "suspicious_ip_alerts": 2,
  "error_spike_alerts": 1,
  "top_active_ips": [...]
}
```

## 🔍 Supported Log Formats

### 1. Apache/Nginx Access Logs
```
192.168.1.1 - user [17/Apr/2026:10:15:30 +0000] "GET /api/logs HTTP/1.1" 200 1234
```

### 2. Failed Login Logs
```
2026-04-17 10:15:30 Failed login attempt for user 'admin' from 192.168.1.100
```

### 3. Generic Timestamp + Event
```
2026-04-17 10:15:30 ERROR: Database connection failed
```

### 4. Syslog Format
```
Apr 17 10:15:30 hostname sshd[1234]: Failed password for user from 192.168.1.100
```

## 🎯 Threat Detection Rules

### 1. Brute Force Detection
- **Trigger**: 5+ failed login attempts in 15 minutes
- **Severity**: High (>5), Critical (>20)
- **Action**: Alert, log details

### 2. Suspicious IP Detection
- **Trigger**: Access from blacklisted IPs (configurable)
- **Severity**: Critical
- **Action**: Immediate alert

### 3. Error Spike Detection
- **Trigger**: 10+ errors in 5 minutes
- **Severity**: High
- **Action**: Alert with error details

### 4. Unusual Time Activity
- **Trigger**: 5+ activities during 10 PM - 6 AM
- **Severity**: Medium
- **Action**: Alert on unusual hours

### 5. Repeated Access Attempts
- **Trigger**: 10+ attempts to same resource in 10 minutes
- **Severity**: High
- **Action**: Alert with resource details

## 📧 Email Configuration

### Gmail Setup (Recommended)
1. Enable 2-Factor Authentication
2. Create an App Password
3. Update `.env`:
```
SENDER_EMAIL=your-email@gmail.com
SENDER_PASSWORD=your-16-character-app-password
```

### Custom SMTP
Update `.env`:
```
SMTP_SERVER=mail.yourdomain.com
SMTP_PORT=587
SENDER_EMAIL=sender@yourdomain.com
SENDER_PASSWORD=your-password
```

## 🔧 Configuration

### File: `backend/.env`

```python
# Database
DATABASE_URL=sqlite:///./logs_security.db

# JWT
SECRET_KEY=your-super-secret-key

# Email
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SENDER_EMAIL=your-email@gmail.com
SENDER_PASSWORD=your-app-password

# Detection Thresholds
FAILED_LOGIN_THRESHOLD=5
FAILED_LOGIN_WINDOW=15  # minutes
ERROR_SPIKE_THRESHOLD=10
ERROR_SPIKE_WINDOW=5    # minutes

# Suspicious IPs
SUSPICIOUS_IPS=192.168.1.100,10.0.0.50,172.16.0.1

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

## 📊 Database Schema

### Users Table
```
id (PK)
username (UNIQUE)
email (UNIQUE)
hashed_password
is_active
is_admin
created_at
updated_at
```

### Logs Table
```
id (PK)
timestamp (INDEX)
ip_address (INDEX)
event_type (INDEX)
status
user
resource
raw_log
severity
created_at (INDEX)
```

### Alerts Table
```
id (PK)
alert_type (INDEX)
severity (INDEX)
message
ip_address (INDEX)
threat_count
is_read
is_resolved
log_ids (JSON)
created_at (INDEX)
updated_at
```

### ThreatRules Table
```
id (PK)
name
description
rule_type
threshold
time_window
is_active
created_at
updated_at
```

### LogSources Table
```
id (PK)
name
source_type
source_url
last_ingested
total_logs_ingested
is_active
created_at
updated_at
```

### SystemStats Table
```
id (PK)
total_logs
total_alerts
critical_alerts
failed_login_attempts
suspicious_ips_detected
last_updated
```

## 🧪 Testing

### Test with Sample Logs
```bash
# 1. Start backend and frontend

# 2. Go to Upload page

# 3. Upload sample-logs/sample.log
# The system will process and detect multiple threats

# 4. Check Dashboard for:
# - 150+ processed logs
# - 5+ generated alerts
# - Critical alerts for brute force attempts
```

### Manual Testing with cURL

```bash
# Upload a log file
curl -X POST -F "file=@sample-logs/sample.log" \
  http://localhost:8000/api/logs/upload-log

# Get logs
curl http://localhost:8000/api/logs?limit=10

# Get alerts
curl http://localhost:8000/api/alerts?limit=10

# Get stats
curl http://localhost:8000/api/stats/dashboard?days=7

# Get health
curl http://localhost:8000/api/stats/health
```

## 🔐 Security Features

### Implemented
- ✅ Password hashing with bcrypt
- ✅ JWT token authentication
- ✅ CORS protection
- ✅ Input validation and sanitization
- ✅ SQLite with parameterized queries

### Recommended for Production
- 🔒 Use PostgreSQL instead of SQLite
- 🔒 Implement SSL/TLS certificates
- 🔒 Add rate limiting
- 🔒 Implement proper logging
- 🔒 Use environment-specific secrets management
- 🔒 Add request signing for API calls

## 📈 Performance Optimization

### Current Implementation
- SQLite for development
- Indexed database columns
- Pagination on all list endpoints
- Efficient log parsing

### Recommendations for Scale
- Migrate to PostgreSQL
- Add database connection pooling
- Implement caching (Redis)
- Use message queues (Celery)
- Add search indexing (Elasticsearch)

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Check Python version
python --version  # Should be 3.8+

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Check database
python init_db.py
```

### Frontend Won't Start
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Start with port override
PORT=3001 npm start
```

### Email Alerts Not Working
- Check SMTP credentials in `.env`
- For Gmail: Verify App Password (not regular password)
- Check firewall/antivirus blocking SMTP
- Enable "Less secure app access" if using Gmail

### Database Lock Error
```bash
# Delete the database and reinitialize
rm logs_security.db
python init_db.py
```

## 📚 File Upload Tips

### Log File Format
- Supported: `.log`, `.txt`
- Max size: 50 MB
- Encoding: UTF-8 recommended
- Each line is processed individually

### Sample Log Content
```
192.168.1.1 - user [17/Apr/2026:10:15:30 +0000] "GET /api/logs HTTP/1.1" 200 1234
2026-04-17 10:15:30 ERROR: Database connection timeout
2026-04-17 10:15:35 Failed login attempt for user 'admin' from 192.168.1.100
```

## 🚀 Deployment

### Docker (Recommended)
```dockerfile
# Create Dockerfile for backend
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "run.py"]
```

```bash
# Build and run
docker build -t log-monitor-backend .
docker run -p 8000:8000 log-monitor-backend
```

### Traditional Server
1. Install Python 3.11+
2. Set up virtual environment
3. Install dependencies
4. Configure Gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app.main:app
```

## 📞 Support & Contribution

### Issues & Bugs
1. Check troubleshooting section
2. Review API documentation
3. Check logs at `/api/stats/health`

### Future Enhancements
- Machine learning-based anomaly detection
- Integration with Splunk/ELK Stack
- Real-time WebSocket updates
- Multi-user collaboration
- Advanced RBAC
- Custom alert rules UI
- Log archiving and retention policies

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Created as a complete cybersecurity project for real-time log monitoring and threat detection.

---

**Last Updated**: April 2026
**Version**: 1.0.0
**Status**: Production Ready ✅
