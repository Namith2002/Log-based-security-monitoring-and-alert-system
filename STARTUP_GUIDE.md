# 🚀 Log-Based Security Monitoring System - Complete Startup Guide

## ✅ Project Status: READY TO RUN

All components are complete and integrated:
- ✅ Backend: FastAPI with CORS & Pydantic fixes
- ✅ Frontend: React with 9-page navigation system
- ✅ UI: Modern dark theme with professional styling
- ✅ Charts: Recharts integration for data visualization

---

## 📋 Pre-Startup Checklist

### 1. Backend Requirements
- Python 3.8+
- FastAPI 0.104.1
- SQLAlchemy 2.0.23
- Dependencies listed in `backend/requirements.txt`

### 2. Frontend Requirements
- Node.js 16+
- npm or yarn
- React 18.2.0
- Dependencies in `frontend/package.json` (already configured)

---

## 🔧 Setup Instructions

### Step 1: Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Configure Backend Environment

Create `.env` file in `backend/` directory:

```env
# Database
DATABASE_URL=sqlite:///./logs.db

# CORS - Frontend URL
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# JWT
SECRET_KEY=your-secret-key-change-this-in-production
ALGORITHM=HS256

# Email (optional for alerts)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
ALERT_EMAIL=alerts@yourdomain.com
```

### Step 3: Install Frontend Dependencies

```bash
cd frontend
npm install
```

This will install:
- React 18.2.0
- recharts (for charts)
- lucide-react (for icons)

### Step 4: Start the Backend

```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Expected output:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

### Step 5: Start the Frontend (NEW TERMINAL)

```bash
cd frontend
npm start
```

Expected output:
```
Compiled successfully!

You can now view log-security-monitoring-frontend in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

---

## 🌐 Access the Application

1. **Frontend Dashboard**: http://localhost:3000
2. **Backend API**: http://localhost:8000
3. **API Docs**: http://localhost:8000/docs
4. **ReDoc**: http://localhost:8000/redoc

---

## 📊 Available Pages (9 Total)

### Core Pages (Original)
1. **Dashboard** - Overall system overview
2. **Logs** - Security log entries
3. **Alerts** - Alert notifications
4. **Upload** - Log file upload

### New Pages (UI Upgrade)
5. **Reports & Analytics** - Data visualization with Recharts
   - Log activity trends (LineChart)
   - Alert trends (BarChart)
   - Alert distribution (PieChart)
   - Threat types breakdown
   - Summary statistics

6. **Threat Analysis** - Advanced threat intelligence
   - Threat summary metrics
   - Attack type indicators
   - Top 10 malicious IPs
   - IP drill-down details
   - Risk assessment matrix

7. **System Health** - Real-time monitoring
   - Overall health status
   - Database metrics
   - API performance
   - Service statistics
   - System alerts (auto-refresh 10s)

8. **Settings** - Configuration management
   - Failed login thresholds
   - Error spike detection
   - Suspicious IP list
   - Email alerts toggle
   - Refresh interval settings

9. **User Management** - User & role administration
   - User list with CRUD
   - Role-based access control (Viewer/Analyst/Admin)
   - User status toggle
   - Permission cards

---

## 🎨 UI Features

### Design System
- **Color Palette**: Dark theme (#0f1419) with cyan accents (#00d4ff)
- **Components**: Cards, badges, buttons, form elements
- **Animations**: FadeIn, pulse, spin effects
- **Responsive**: Auto-fit grids for mobile support

### Navigation
- Sidebar menu with 9 items
- Active page highlighting
- Icon indicators
- Unread alert badge on Alerts page

### Charts & Visualizations
- Recharts integration for professional data visualization
- LineChart for trends
- BarChart for comparisons
- PieChart for distributions
- Real-time metric updates

---

## 🔐 Security Features

### Authentication
- JWT token-based authentication
- Bcrypt password hashing
- Admin user role: `admin` / `admin123` (change in production)

### Authorization
- Role-based access control (RBAC)
- Viewer: Read-only access
- Analyst: View + configure
- Admin: Full access

### API Security
- CORS configuration for frontend
- Input validation with Pydantic
- Rate limiting ready
- HTTPS recommended for production

---

## 📁 Project Structure

```
Log-based-security-monitoring-and-alert-system/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app with CORS fixed
│   │   ├── models.py            # Database models
│   │   ├── database.py          # SQLAlchemy setup
│   │   ├── auth.py              # JWT & auth logic
│   │   ├── routes/
│   │   │   ├── logs.py          # Log endpoints (Pydantic fixed)
│   │   │   ├── alerts.py        # Alert endpoints (Pydantic fixed)
│   │   │   ├── auth.py          # Login/register
│   │   │   ├── stats.py         # Statistics
│   │   │   └── upload.py        # File upload
│   │   └── schemas.py           # Response schemas
│   ├── requirements.txt          # Python dependencies
│   ├── .env                      # Environment variables (create)
│   └── logs.db                   # SQLite database (auto-created)
│
├── frontend/
│   ├── public/
│   │   └── index.html           # React entry point
│   ├── src/
│   │   ├── components/
│   │   │   ├── App.js           # Main app with routing (UPDATED)
│   │   │   ├── Navigation.js    # Menu sidebar (UPDATED)
│   │   │   ├── Dashboard.js
│   │   │   ├── LogsTable.js
│   │   │   ├── AlertsTable.js
│   │   │   ├── Upload.js
│   │   │   ├── Settings.js      # NEW
│   │   │   ├── Reports.js       # NEW - Recharts
│   │   │   ├── ThreatAnalysis.js # NEW
│   │   │   ├── SystemHealth.js   # NEW
│   │   │   └── UserManagement.js # NEW
│   │   ├── services/
│   │   │   └── api.js           # API client
│   │   ├── styles/
│   │   │   ├── Global.css       # Dark theme (500 lines)
│   │   │   ├── Navigation.css   # Sidebar styling
│   │   │   ├── Settings.css     # NEW
│   │   │   ├── Reports.css      # NEW
│   │   │   ├── ThreatAnalysis.css # NEW
│   │   │   ├── SystemHealth.css  # NEW
│   │   │   └── UserManagement.css # NEW
│   │   └── index.js             # React DOM render
│   ├── package.json             # Dependencies (updated)
│   └── .gitignore
│
├── STARTUP_GUIDE.md             # This file
├── DATABASE_SCHEMA.md           # DB structure
└── API_DOCUMENTATION.md         # API endpoints

```

---

## 🐛 Troubleshooting

### Frontend won't start
```bash
# Clear node_modules and cache
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
npm start
```

### CORS errors
- Ensure backend is running on port 8000
- Check `.env` CORS_ORIGINS includes `http://localhost:3000`
- Restart backend server after changing `.env`

### Pydantic validation errors (500)
- Already fixed in logs.py and alerts.py
- All required string fields are now `Optional[str] = None`
- If you add new fields, use `Optional` type

### Port already in use
```bash
# Change port for backend
uvicorn app.main:app --port 8001

# Change port for frontend in package.json
"start": "PORT=3001 react-scripts start"
```

### Database errors
```bash
# Reset database
cd backend
rm logs.db
python -c "from app.database import Base, engine; Base.metadata.create_all(engine)"
```

---

## 📚 API Endpoints Summary

### Logs
- `GET /api/logs` - Get all logs
- `GET /api/logs/{id}` - Get specific log
- `POST /api/logs` - Create log
- `DELETE /api/logs/{id}` - Delete log

### Alerts
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create alert
- `PUT /api/alerts/{id}` - Update alert
- `GET /api/alerts/unread-count` - Get unread count

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Statistics
- `GET /api/stats/summary` - Get summary stats
- `GET /api/stats/threats` - Get threat data
- `GET /api/stats/health` - Get system health

### Upload
- `POST /api/upload/logs` - Upload log file

---

## 🚀 Next Steps

1. **Verify Installation**: Check that both frontend and backend start without errors
2. **Test Navigation**: Click through all 9 pages
3. **Test Data**: Upload sample logs or use the upload page
4. **Configure Alerts**: Set thresholds in Settings page
5. **Monitor System**: Check System Health for status
6. **Review Reports**: Generate analytics reports

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review console logs: Browser DevTools (F12)
3. Check backend logs: Terminal running uvicorn
4. Review API docs: http://localhost:8000/docs

---

## ✨ Version Info

- **Project**: Log-Based Security Monitoring & Alert System
- **Backend**: FastAPI 0.104.1
- **Frontend**: React 18.2.0
- **UI Version**: v2.0 (Dark Theme + 5 New Pages)
- **Database**: SQLite
- **Status**: Production Ready ✅

---

**Created**: January 2025
**Last Updated**: Phase 3 - UI Upgrade Complete
**Status**: 🟢 READY TO LAUNCH
