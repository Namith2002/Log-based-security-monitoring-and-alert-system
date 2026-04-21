# Step-by-Step Setup Guide

## Complete Installation and Configuration Guide

### Step 1: System Requirements Check

Before starting, ensure you have:
- Python 3.8 or higher
- Node.js 14+ and npm
- Git (optional, for version control)
- A terminal/command prompt

Verify your installation:
```bash
python --version    # Should show 3.8+
node --version      # Should show 14+
npm --version       # Should show 6+
```

### Step 2: Project Directory Structure

1. Navigate to your project directory:
```bash
cd "C:\Users\namit\Desktop\Log-based-security-monitoring-and-alert-system"
```

2. Verify folder structure:
```
├── backend/
├── frontend/
├── sample-logs/
├── database/
├── README.md
└── API_TESTING.md
```

### Step 3: Backend Installation (Python)

#### 3.1 Create Virtual Environment
```bash
cd backend

# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python -m venv venv
source venv/bin/activate
```

**Expected output:**
```
(venv) C:\Users\namit\Desktop\Log-based-security-monitoring-and-alert-system\backend>
```

#### 3.2 Install Python Dependencies
```bash
pip install --upgrade pip
pip install -r requirements.txt
```

**This will install:**
- FastAPI (web framework)
- SQLAlchemy (ORM)
- python-jose (JWT)
- passlib (hashing)
- And others...

**Installation time:** ~2-3 minutes

#### 3.3 Configure Environment Variables
```bash
# Copy example file
cp .env.example .env

# Windows
copy .env.example .env
```

#### 3.4 Edit `.env` File
Open `backend/.env` with any text editor and update:

```bash
# Required changes:
SENDER_EMAIL=your-actual-email@gmail.com
SENDER_PASSWORD=your-16-char-app-password

# Optional (use defaults if unsure):
SECRET_KEY=your-random-secret-key-at-least-32-chars
DATABASE_URL=sqlite:///./logs_security.db
```

**For Gmail Setup:**
1. Go to https://myaccount.google.com/
2. Enable 2-Factor Authentication
3. Create App Password for "Mail"
4. Copy the 16-character password to `.env`

#### 3.5 Initialize Database
```bash
python init_db.py
```

**Expected output:**
```
Initializing database...
✓ Database initialized successfully!
✓ Database URL: sqlite:///./logs_security.db

Next steps:
1. Copy .env.example to .env and update configuration
2. Install dependencies: pip install -r requirements.txt
3. Run the application: python run.py
```

#### 3.6 Start Backend Server
```bash
python run.py
```

**Expected output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

**Backend is now running at:** `http://localhost:8000`
**API Documentation at:** `http://localhost:8000/docs`

### Step 4: Frontend Installation (Node.js/React)

#### 4.1 Open New Terminal/Command Prompt

Keep the backend running in the first terminal. Open a **NEW** terminal window.

```bash
cd "C:\Users\namit\Desktop\Log-based-security-monitoring-and-alert-system\frontend"
```

#### 4.2 Install Node Dependencies
```bash
npm install
```

**Installation time:** ~3-5 minutes
**Installs:** React, React DOM, and build tools

#### 4.3 Start Frontend Development Server
```bash
npm start
```

**Expected output:**
```
Compiled successfully!

You can now view log-security-monitoring-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

**Frontend will open automatically in your browser**

### Step 5: First Run and Testing

#### 5.1 Access the Application
1. **Frontend:** http://localhost:3000
2. **Backend API:** http://localhost:8000
3. **API Docs:** http://localhost:8000/docs

#### 5.2 Upload Sample Logs
1. Click "Upload" in navigation
2. Drag and drop `sample-logs/sample.log`
3. Or click to select file
4. Wait for upload to complete

**Expected result:**
```
Upload Successful! ✓
File: sample.log
Processed: 150 logs
Failed: 0 logs
Alerts Generated: 5
```

#### 5.3 Verify Data
1. Click "Dashboard" to see metrics
2. Click "Logs" to browse imported logs
3. Click "Alerts" to see generated alerts

### Step 6: Configuration & Customization

#### 6.1 Adjust Threat Detection Rules
Edit `backend/app/config/settings.py`:

```python
# Failed login attempts threshold
FAILED_LOGIN_THRESHOLD = 5  # Number of attempts
FAILED_LOGIN_WINDOW = 15    # Time window in minutes

# Error spike threshold
ERROR_SPIKE_THRESHOLD = 10  # Number of errors
ERROR_SPIKE_WINDOW = 5      # Time window in minutes

# Add suspicious IPs
SUSPICIOUS_IPS = [
    '192.168.1.100',
    '10.0.0.50',
    'YOUR_SUSPICIOUS_IP'
]
```

After editing, restart the backend server.

#### 6.2 Email Alert Configuration

**Test email sending:**
```bash
cd backend
python
```

```python
from app.utils.email_alerts import EmailAlertService

# Test email
result = EmailAlertService.send_alert_email(
    recipient_email='your-email@gmail.com',
    alert_type='brute_force',
    severity='critical',
    message='Test alert from Log Security Monitor',
    ip_address='192.168.1.100'
)

print("Email sent!" if result else "Failed to send email")
```

### Step 7: Production Deployment

#### 7.1 Using Docker (Recommended)

**Build containers:**
```bash
docker-compose build
```

**Start services:**
```bash
docker-compose up
```

**Stop services:**
```bash
docker-compose down
```

#### 7.2 Manual Deployment

**Backend with Gunicorn:**
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app.main:app
```

**Frontend build:**
```bash
npm run build
npm install -g serve
serve -s build -l 3000
```

### Step 8: Database Management

#### 8.1 View Database (SQLite)
```bash
# Install SQLite browser (optional)
# https://sqlitebrowser.org/

# Or use Python:
cd backend
python
```

```python
from app.services.database import SessionLocal
from app.models.models import Log, Alert, User

db = SessionLocal()
print(f"Total logs: {db.query(Log).count()}")
print(f"Total alerts: {db.query(Alert).count()}")
```

#### 8.2 Backup Database
```bash
# Copy the database file
cp backend/logs_security.db backend/logs_security.db.backup
```

#### 8.3 Reset Database
```bash
# Delete database
rm backend/logs_security.db

# Reinitialize
cd backend
python init_db.py
```

### Step 9: API Testing

#### 9.1 Using Browser Console
```javascript
// Test API
fetch('http://localhost:8000/api/stats/health')
  .then(r => r.json())
  .then(d => console.log(d))
```

#### 9.2 Using cURL
```bash
# Get system health
curl http://localhost:8000/api/stats/health

# Upload logs
curl -X POST -F "file=@sample-logs/sample.log" \
  http://localhost:8000/api/logs/upload-log

# Get alerts
curl "http://localhost:8000/api/alerts?limit=5"
```

See `API_TESTING.md` for comprehensive API testing guide.

### Step 10: Troubleshooting

#### Backend Issues

**Port already in use:**
```bash
# Change port in backend/run.py
# OR kill process using port 8000

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :8000
kill -9 <PID>
```

**Database locked:**
```bash
# Remove lock files
rm backend/logs_security.db-journal
```

**Import errors:**
```bash
# Ensure you're in venv
venv\Scripts\activate

# Reinstall
pip install -r requirements.txt --force-reinstall
```

#### Frontend Issues

**Port already in use:**
```bash
# Use different port
PORT=3001 npm start
```

**Blank page:**
```bash
# Clear browser cache
# CTRL+Shift+Delete

# Clear npm cache
npm cache clean --force

# Reinstall
rm -rf node_modules package-lock.json
npm install
```

**API connection error:**
```bash
# Check backend is running at http://localhost:8000
# Check .env CORS_ORIGINS includes http://localhost:3000
```

### Step 11: Daily Usage

#### Running the System

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\activate  # Windows
python run.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

**Access:** http://localhost:3000

#### Regular Tasks

1. **Upload logs:** Click "Upload" → Select file
2. **Review alerts:** Click "Alerts" → Check severity
3. **Analyze patterns:** Click "Dashboard" → View metrics
4. **Export data:** Use API endpoints to get data

#### Monitoring

Check dashboard for:
- ✓ Total logs processed
- ✓ Active alerts
- ✓ Threat trends
- ✓ System health

### Step 12: Maintenance

#### Monthly
- Review and update SUSPICIOUS_IPS
- Check database size
- Backup database
- Review alert rules effectiveness

#### Quarterly
- Update dependencies: `pip install --upgrade -r requirements.txt`
- Analyze threat patterns
- Optimize detection rules

#### Annually
- Full security audit
- Performance optimization
- Upgrade Python/Node versions

### Useful Commands

```bash
# Backend
cd backend
venv\Scripts\activate
python init_db.py      # Initialize database
python run.py          # Start server
python -m pytest       # Run tests (when added)

# Frontend
cd frontend
npm install            # Install dependencies
npm start              # Start dev server
npm run build          # Create production build
npm test               # Run tests

# General
pip freeze > requirements.txt   # Export dependencies
git init                        # Initialize git
git add .                       # Stage all files
git commit -m "Initial commit"  # Commit changes
```

### Next Steps

1. ✅ Complete setup
2. ✅ Upload sample logs
3. ✅ Verify alerts generated
4. ✅ Test email notifications
5. ✅ Review dashboard metrics
6. ✅ Configure for your environment
7. ✅ Set up backups
8. ✅ Plan deployment strategy

### Support Resources

- **README.md** - Project overview
- **API_TESTING.md** - API testing guide
- **Backend logs** - Check for errors
- **Browser console** - JavaScript errors
- **Backend terminal** - Server logs

### Checklist

- [ ] Python installed (3.8+)
- [ ] Node.js installed (14+)
- [ ] Backend installed and running
- [ ] Frontend installed and running
- [ ] Database initialized
- [ ] Email configured
- [ ] Sample logs uploaded
- [ ] Alerts generated
- [ ] Dashboard accessible
- [ ] API working

---

**Congratulations!** Your Log Security Monitoring System is now fully set up and operational.

For questions or issues, refer to the main README.md or API_TESTING.md files.
