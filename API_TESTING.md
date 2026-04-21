# API Testing Guide

This document provides examples for testing the Log Security Monitoring System API using cURL.

## Base URL
```
http://localhost:8000/api
```

## 1. Logs Endpoints

### Upload a Log File
```bash
curl -X POST -F "file=@sample-logs/sample.log" \
  http://localhost:8000/api/logs/upload-log
```

**Expected Response:**
```json
{
  "filename": "sample.log",
  "processed": 150,
  "failed": 2,
  "alerts_generated": 5,
  "message": "Successfully processed 150 logs"
}
```

### Stream a Single Log
```bash
curl -X POST http://localhost:8000/api/logs/stream-log \
  -H "Content-Type: application/json" \
  -d '{
    "raw_log": "2026-04-17 10:15:30 Failed login attempt for user admin from 192.168.1.100"
  }'
```

### Get Logs List
```bash
# Get first 50 logs
curl "http://localhost:8000/api/logs?skip=0&limit=50"

# Filter by IP address
curl "http://localhost:8000/api/logs?ip_address=192.168.1.100"

# Filter by status (failure/success)
curl "http://localhost:8000/api/logs?status=failure"

# Filter by event type
curl "http://localhost:8000/api/logs?event_type=login"

# Last 14 days
curl "http://localhost:8000/api/logs?days=14"

# Combine filters
curl "http://localhost:8000/api/logs?ip_address=192.168.1.100&status=failure&days=7"
```

### Get Specific Log
```bash
curl http://localhost:8000/api/logs/1
```

### Get Log Statistics
```bash
# Last 7 days
curl "http://localhost:8000/api/logs/stats/overview?days=7"

# Last 30 days
curl "http://localhost:8000/api/logs/stats/overview?days=30"
```

**Response Example:**
```json
{
  "total_logs": 250,
  "failed_logins": 45,
  "error_count": 67,
  "event_types": ["login", "error", "access"],
  "top_ips": ["192.168.1.100", "192.168.1.50"],
  "time_period_days": 7
}
```

### Get Logs from Specific IP
```bash
curl "http://localhost:8000/api/logs/ip/192.168.1.100"
```

---

## 2. Alerts Endpoints

### Get Alerts
```bash
# Get first 50 alerts
curl "http://localhost:8000/api/alerts?skip=0&limit=50"

# Get only critical alerts
curl "http://localhost:8000/api/alerts?severity=critical"

# Get unread alerts
curl "http://localhost:8000/api/alerts?is_read=false"

# Get unresolved alerts
curl "http://localhost:8000/api/alerts?is_resolved=false"

# Filter by type (brute_force, suspicious_ip, error_spike, etc.)
curl "http://localhost:8000/api/alerts?alert_type=brute_force"

# Combine filters
curl "http://localhost:8000/api/alerts?severity=critical&is_resolved=false&days=1"
```

### Get Specific Alert
```bash
curl http://localhost:8000/api/alerts/1
```

### Mark Alert as Read
```bash
curl -X PUT http://localhost:8000/api/alerts/1 \
  -H "Content-Type: application/json" \
  -d '{"is_read": true}'
```

### Mark Alert as Resolved
```bash
curl -X PUT http://localhost:8000/api/alerts/1 \
  -H "Content-Type: application/json" \
  -d '{"is_resolved": true}'
```

### Mark Alert as Both Read and Resolved
```bash
curl -X PUT http://localhost:8000/api/alerts/1 \
  -H "Content-Type: application/json" \
  -d '{"is_read": true, "is_resolved": true}'
```

### Delete an Alert
```bash
curl -X DELETE http://localhost:8000/api/alerts/1
```

### Get Alert Statistics
```bash
curl "http://localhost:8000/api/alerts/stats/overview?days=7"
```

**Response Example:**
```json
{
  "total_alerts": 150,
  "critical_alerts": 12,
  "unread_alerts": 8,
  "unresolved_alerts": 25,
  "by_type": {
    "brute_force": 10,
    "suspicious_ip": 5,
    "error_spike": 8
  },
  "by_severity": {
    "critical": 12,
    "high": 45,
    "medium": 78,
    "low": 15
  },
  "time_period_days": 7
}
```

### Get Critical Alerts Only
```bash
curl "http://localhost:8000/api/alerts/critical/list?days=1"
```

### Get Unread Alert Count
```bash
curl http://localhost:8000/api/alerts/unread/count
```

**Response:**
```json
{
  "unread_count": 5
}
```

---

## 3. Statistics Endpoints

### Get Dashboard Statistics
```bash
curl "http://localhost:8000/api/stats/dashboard?days=7"
```

**Response Includes:**
- log_stats
- alert_stats
- logs_over_time
- alerts_over_time

### Get System Health
```bash
curl http://localhost:8000/api/stats/health
```

**Response Example:**
```json
{
  "status": "healthy",
  "database": "connected",
  "total_logs": 1250,
  "total_alerts": 150,
  "recent_logs_1h": 45,
  "recent_alerts_1h": 8,
  "timestamp": "2026-04-17T10:30:00"
}
```

### Get Threats Summary
```bash
curl "http://localhost:8000/api/stats/threats-summary?days=7"
```

**Response Example:**
```json
{
  "failed_logins": 45,
  "unique_ips": 12,
  "brute_force_alerts": 3,
  "suspicious_ip_alerts": 2,
  "error_spike_alerts": 1,
  "top_active_ips": [
    {"ip": "192.168.1.100", "count": 45},
    {"ip": "192.168.1.50", "count": 32}
  ],
  "time_period_days": 7
}
```

---

## 4. Root and Health Endpoints

### Get API Information
```bash
curl http://localhost:8000/
```

### Health Check
```bash
curl http://localhost:8000/health
```

### Get API Documentation
```bash
curl http://localhost:8000/api/docs
```

---

## Testing Workflow

### Complete Test Scenario

```bash
#!/bin/bash

BASE_URL="http://localhost:8000"
API_URL="$BASE_URL/api"

echo "1. Testing Health..."
curl $BASE_URL/health

echo -e "\n2. Uploading sample logs..."
curl -X POST -F "file=@sample-logs/sample.log" $API_URL/logs/upload-log

echo -e "\n3. Getting recent logs..."
curl "$API_URL/logs?limit=10"

echo -e "\n4. Getting alerts..."
curl "$API_URL/alerts?limit=10"

echo -e "\n5. Getting statistics..."
curl "$API_URL/stats/dashboard?days=7"

echo -e "\n6. Getting threat summary..."
curl "$API_URL/stats/threats-summary?days=7"

echo -e "\nTests completed!"
```

Save as `test-api.sh` and run:
```bash
chmod +x test-api.sh
./test-api.sh
```

---

## Error Handling

### Common Error Responses

**404 Not Found**
```json
{
  "detail": "Log not found"
}
```

**400 Bad Request**
```json
{
  "detail": "Invalid request parameters"
}
```

**500 Internal Server Error**
```json
{
  "error": "An unexpected error occurred",
  "detail": "Error message here"
}
```

---

## Performance Tips

1. **Use Pagination**: Always use `skip` and `limit` for large datasets
2. **Filter Early**: Use filter parameters to reduce response size
3. **Batch Operations**: Upload files with multiple logs instead of streaming individually
4. **Cache Results**: Frontend should cache frequently accessed stats
5. **Monitor Response Time**: Keep an eye on API response times

---

## Debugging Tips

### Check Backend Logs
```bash
# Terminal where backend is running will show logs
# Or check backend/logs/ directory for log files
```

### Test Database Connection
```bash
curl http://localhost:8000/api/stats/health
```

### Check API Specification
Visit: `http://localhost:8000/docs` (Swagger UI)
Or: `http://localhost:8000/redoc` (ReDoc)

---

## Rate Limiting (When Implemented)

```bash
# Check rate limit headers
curl -i "http://localhost:8000/api/logs?limit=50" | grep -i "x-rate-limit"
```

Expected headers:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1713351600
```
