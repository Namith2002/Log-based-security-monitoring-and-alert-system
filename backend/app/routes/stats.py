"""
API routes for statistics and dashboard
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.services.database import get_db
from app.services.log_service import LogService
from app.services.alert_service import AlertService
from app.models.models import Log, Alert
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("/dashboard")
async def get_dashboard_stats(
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive dashboard statistics
    
    Args:
        days: Number of days to analyze
        db: Database session
        
    Returns:
        Dictionary with all dashboard metrics
    """
    log_stats = LogService.get_statistics(db, days=days)
    alert_stats = AlertService.get_alert_statistics(db, days=days)
    
    # Additional metrics
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    # Get logs over time (for charts)
    logs_over_time = []
    for i in range(days, 0, -1):
        day = datetime.utcnow() - timedelta(days=i)
        next_day = day + timedelta(days=1)
        count = db.query(Log).filter(
            Log.created_at >= day,
            Log.created_at < next_day
        ).count()
        logs_over_time.append({
            "date": day.strftime("%Y-%m-%d"),
            "count": count
        })
    
    # Get alerts over time (for charts)
    alerts_over_time = []
    for i in range(days, 0, -1):
        day = datetime.utcnow() - timedelta(days=i)
        next_day = day + timedelta(days=1)
        count = db.query(Alert).filter(
            Alert.created_at >= day,
            Alert.created_at < next_day
        ).count()
        alerts_over_time.append({
            "date": day.strftime("%Y-%m-%d"),
            "count": count
        })
    
    return {
        "log_stats": log_stats,
        "alert_stats": alert_stats,
        "logs_over_time": logs_over_time,
        "alerts_over_time": alerts_over_time
    }


@router.get("/health")
async def get_system_health(db: Session = Depends(get_db)):
    """
    Get system health status
    
    Args:
        db: Database session
        
    Returns:
        Dictionary with health metrics
    """
    try:
        # Test database connection
        total_logs = db.query(Log).count()
        total_alerts = db.query(Alert).count()
        
        # Check recent activity
        recent_logs = db.query(Log).filter(
            Log.created_at >= datetime.utcnow() - timedelta(hours=1)
        ).count()
        
        recent_alerts = db.query(Alert).filter(
            Alert.created_at >= datetime.utcnow() - timedelta(hours=1)
        ).count()
        
        return {
            "status": "healthy",
            "database": "connected",
            "total_logs": total_logs,
            "total_alerts": total_alerts,
            "recent_logs_1h": recent_logs,
            "recent_alerts_1h": recent_alerts,
            "timestamp": datetime.utcnow()
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e),
            "timestamp": datetime.utcnow()
        }


@router.get("/threats-summary")
async def get_threats_summary(
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get summary of detected threats
    
    Args:
        days: Number of days to analyze
        db: Database session
        
    Returns:
        Dictionary with threat summary
    """
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    # Count failed logins
    failed_logins = db.query(Log).filter(
        Log.event_type == 'login',
        Log.status == 'failure',
        Log.created_at >= cutoff_date
    ).count()
    
    # Count suspicious IPs
    suspicious_ips = db.query(Log.ip_address).filter(
        Log.created_at >= cutoff_date
    ).distinct().count()
    
    # Count brute force alerts
    brute_force_alerts = db.query(Alert).filter(
        Alert.alert_type == 'brute_force',
        Alert.created_at >= cutoff_date
    ).count()
    
    # Count suspicious IP alerts
    suspicious_ip_alerts = db.query(Alert).filter(
        Alert.alert_type == 'suspicious_ip',
        Alert.created_at >= cutoff_date
    ).count()
    
    # Count error spikes
    error_spikes = db.query(Alert).filter(
        Alert.alert_type == 'error_spike',
        Alert.created_at >= cutoff_date
    ).count()
    
    # Get most active IPs
    top_ips = []
    ip_results = db.query(Log.ip_address).filter(
        Log.created_at >= cutoff_date
    ).group_by(Log.ip_address).limit(5).all()
    
    for ip_row in ip_results:
        if ip_row[0]:
            count = db.query(Log).filter(
                Log.ip_address == ip_row[0],
                Log.created_at >= cutoff_date
            ).count()
            top_ips.append({"ip": ip_row[0], "count": count})
    
    return {
        "failed_logins": failed_logins,
        "unique_ips": suspicious_ips,
        "brute_force_alerts": brute_force_alerts,
        "suspicious_ip_alerts": suspicious_ip_alerts,
        "error_spike_alerts": error_spikes,
        "top_active_ips": top_ips,
        "time_period_days": days
    }
