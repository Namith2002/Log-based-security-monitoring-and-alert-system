"""
API routes for alert operations
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.services.database import get_db
from app.services.alert_service import AlertService
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/api/alerts", tags=["alerts"])


class AlertResponse(BaseModel):
    id: int
    alert_type: Optional[str] = None
    severity: Optional[str] = None
    message: Optional[str] = None
    ip_address: Optional[str] = None
    threat_count: int
    is_read: bool
    is_resolved: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class AlertsListResponse(BaseModel):
    alerts: List[AlertResponse]
    total: int
    skip: int
    limit: int


class AlertUpdateRequest(BaseModel):
    is_read: bool = None
    is_resolved: bool = None


@router.get("", response_model=AlertsListResponse)
async def get_alerts(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    alert_type: str = Query(None),
    severity: str = Query(None),
    is_read: bool = Query(None),
    is_resolved: bool = Query(None),
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get alerts with optional filtering
    
    Args:
        skip: Number of records to skip
        limit: Number of records to return
        alert_type: Filter by alert type
        severity: Filter by severity
        is_read: Filter by read status
        is_resolved: Filter by resolved status
        days: Look back this many days
        db: Database session
        
    Returns:
        List of alerts and pagination info
    """
    alerts, total = AlertService.get_alerts(
        db,
        skip=skip,
        limit=limit,
        alert_type=alert_type,
        severity=severity,
        is_read=is_read,
        is_resolved=is_resolved,
        days=days
    )
    
    return AlertsListResponse(alerts=alerts, total=total, skip=skip, limit=limit)


@router.get("/{alert_id}", response_model=AlertResponse)
async def get_alert(alert_id: int, db: Session = Depends(get_db)):
    """
    Get a specific alert by ID
    
    Args:
        alert_id: Alert ID
        db: Database session
        
    Returns:
        Alert details
    """
    alert = AlertService.get_alert_by_id(db, alert_id)
    
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    return alert


@router.put("/{alert_id}", response_model=AlertResponse)
async def update_alert(
    alert_id: int,
    request: AlertUpdateRequest,
    db: Session = Depends(get_db)
):
    """
    Update an alert status
    
    Args:
        alert_id: Alert ID
        request: Update request
        db: Database session
        
    Returns:
        Updated alert
    """
    alert = AlertService.get_alert_by_id(db, alert_id)
    
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    if request.is_read is not None:
        AlertService.mark_as_read(db, alert_id)
    
    if request.is_resolved is not None:
        AlertService.mark_as_resolved(db, alert_id)
    
    return AlertService.get_alert_by_id(db, alert_id)


@router.delete("/{alert_id}", response_model=dict)
async def delete_alert(alert_id: int, db: Session = Depends(get_db)):
    """
    Delete an alert
    
    Args:
        alert_id: Alert ID
        db: Database session
        
    Returns:
        Success message
    """
    if AlertService.delete_alert(db, alert_id):
        return {"message": "Alert deleted successfully"}
    
    raise HTTPException(status_code=404, detail="Alert not found")


@router.get("/stats/overview", response_model=dict)
async def get_alert_stats(
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get alert statistics
    
    Args:
        days: Number of days to analyze
        db: Database session
        
    Returns:
        Dictionary with statistics
    """
    stats = AlertService.get_alert_statistics(db, days=days)
    return stats


@router.get("/critical/list", response_model=List[AlertResponse])
async def get_critical_alerts(
    days: int = Query(1, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get all critical alerts
    
    Args:
        days: Number of days to look back
        db: Database session
        
    Returns:
        List of critical alerts
    """
    alerts = AlertService.get_critical_alerts(db, days=days)
    return alerts


@router.get("/unread/count", response_model=dict)
async def get_unread_count(db: Session = Depends(get_db)):
    """
    Get count of unread alerts
    
    Args:
        db: Database session
        
    Returns:
        Count of unread alerts
    """
    count = AlertService.get_unread_alert_count(db)
    return {"unread_count": count}
