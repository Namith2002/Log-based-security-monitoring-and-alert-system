"""
API routes for log operations
"""
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.services.database import get_db
from app.services.log_service import LogService
from app.services.alert_service import AlertService
from app.utils.threat_detector import ThreatDetector
from app.utils.log_parser import LogParser
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/api/logs", tags=["logs"])


class LogResponse(BaseModel):
    id: int
    timestamp: datetime
    ip_address: Optional[str] = None
    event_type: Optional[str] = None
    status: Optional[str] = None
    user: Optional[str] = None
    resource: Optional[str] = None
    severity: Optional[str] = None
    
    class Config:
        from_attributes = True


class LogsListResponse(BaseModel):
    logs: List[LogResponse]
    total: int
    skip: int
    limit: int


class StreamLogRequest(BaseModel):
    raw_log: str


@router.post("/upload-log", response_model=dict)
async def upload_log(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload a log file for processing
    
    Args:
        file: Log file to upload
        db: Database session
        
    Returns:
        Dictionary with processing results
    """
    try:
        contents = await file.read()
        text = contents.decode('utf-8')
        
        lines = text.split('\n')
        processed = 0
        failed = 0
        alerts_generated = 0
        
        for line in lines:
            if line.strip():
                log = LogService.parse_and_store_log_line(db, line)
                
                if log:
                    processed += 1
                    
                    # Run threat detection
                    threats = ThreatDetector.run_threat_detection(db, log)
                    
                    for threat in threats:
                        alert = AlertService.create_alert(db, threat)
                        alerts_generated += 1
                else:
                    failed += 1
        
        return {
            "filename": file.filename,
            "processed": processed,
            "failed": failed,
            "alerts_generated": alerts_generated,
            "message": f"Successfully processed {processed} logs"
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/stream-log", response_model=dict)
async def stream_log(
    request: StreamLogRequest,
    db: Session = Depends(get_db)
):
    """
    Stream a single log entry in real-time
    
    Args:
        request: Request containing raw log line
        db: Database session
        
    Returns:
        Dictionary with processing result
    """
    try:
        log = LogService.parse_and_store_log_line(db, request.raw_log)
        
        if not log:
            raise HTTPException(status_code=400, detail="Failed to parse log")
        
        # Run threat detection
        threats = ThreatDetector.run_threat_detection(db, log)
        alerts = []
        
        for threat in threats:
            alert = AlertService.create_alert(db, threat)
            alerts.append({
                "id": alert.id,
                "alert_type": alert.alert_type,
                "severity": alert.severity,
                "message": alert.message
            })
        
        return {
            "log_id": log.id,
            "ip_address": log.ip_address,
            "event_type": log.event_type,
            "status": log.status,
            "alerts_generated": len(alerts),
            "alerts": alerts
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("", response_model=LogsListResponse)
async def get_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    ip_address: str = Query(None),
    event_type: str = Query(None),
    status: str = Query(None),
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get logs with optional filtering
    
    Args:
        skip: Number of records to skip
        limit: Number of records to return
        ip_address: Filter by IP address
        event_type: Filter by event type
        status: Filter by status
        days: Look back this many days
        db: Database session
        
    Returns:
        List of logs and pagination info
    """
    logs, total = LogService.get_logs(
        db,
        skip=skip,
        limit=limit,
        ip_address=ip_address,
        event_type=event_type,
        status=status,
        days=days
    )
    
    return LogsListResponse(logs=logs, total=total, skip=skip, limit=limit)


@router.get("/{log_id}", response_model=LogResponse)
async def get_log(log_id: int, db: Session = Depends(get_db)):
    """
    Get a specific log by ID
    
    Args:
        log_id: Log ID
        db: Database session
        
    Returns:
        Log details
    """
    log = LogService.get_log_by_id(db, log_id)
    
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    
    return log


@router.get("/stats/overview", response_model=dict)
async def get_log_stats(
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get log statistics
    
    Args:
        days: Number of days to analyze
        db: Database session
        
    Returns:
        Dictionary with statistics
    """
    stats = LogService.get_statistics(db, days=days)
    return stats


@router.get("/ip/{ip_address}", response_model=List[LogResponse])
async def get_logs_by_ip(
    ip_address: str,
    days: int = Query(7, ge=1, le=90),
    db: Session = Depends(get_db)
):
    """
    Get all logs from a specific IP address
    
    Args:
        ip_address: IP address to query
        days: Number of days to look back
        db: Database session
        
    Returns:
        List of logs from that IP
    """
    logs = LogService.get_logs_by_ip(db, ip_address, days=days)
    return logs
