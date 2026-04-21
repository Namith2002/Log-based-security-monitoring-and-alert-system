"""
Log service for handling log operations
"""
from typing import List, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.models import Log
from app.utils.log_parser import LogParser
from app.utils.threat_detector import ThreatDetector
import json


class LogService:
    """Service for managing logs"""
    
    @staticmethod
    def create_log(db: Session, log_data: dict) -> Log:
        """
        Create a new log entry
        
        Args:
            db: Database session
            log_data: Dictionary with log information
            
        Returns:
            Created Log object
        """
        db_log = Log(**log_data)
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        return db_log
    
    @staticmethod
    def parse_and_store_log_line(db: Session, raw_log: str) -> Optional[Log]:
        """
        Parse a raw log line and store it in the database
        
        Args:
            db: Database session
            raw_log: Raw log line string
            
        Returns:
            Created Log object or None if parsing failed
        """
        parsed = LogParser.parse_log_line(raw_log)
        
        if parsed:
            db_log = LogService.create_log(db, parsed)
            return db_log
        
        return None
    
    @staticmethod
    def get_logs(
        db: Session,
        skip: int = 0,
        limit: int = 50,
        ip_address: Optional[str] = None,
        event_type: Optional[str] = None,
        status: Optional[str] = None,
        days: int = 7
    ) -> tuple[List[Log], int]:
        """
        Get logs with optional filtering
        
        Args:
            db: Database session
            skip: Number of records to skip
            limit: Number of records to return
            ip_address: Filter by IP address
            event_type: Filter by event type
            status: Filter by status
            days: Look back this many days
            
        Returns:
            Tuple of (logs list, total count)
        """
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        query = db.query(Log).filter(Log.created_at >= cutoff_date)
        
        if ip_address:
            query = query.filter(Log.ip_address == ip_address)
        if event_type:
            query = query.filter(Log.event_type == event_type)
        if status:
            query = query.filter(Log.status == status)
        
        total = query.count()
        logs = query.order_by(Log.timestamp.desc()).offset(skip).limit(limit).all()
        
        return logs, total
    
    @staticmethod
    def get_log_by_id(db: Session, log_id: int) -> Optional[Log]:
        """Get a log by ID"""
        return db.query(Log).filter(Log.id == log_id).first()
    
    @staticmethod
    def get_logs_by_ip(db: Session, ip_address: str, days: int = 7) -> List[Log]:
        """Get all logs from a specific IP address"""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        return db.query(Log).filter(
            Log.ip_address == ip_address,
            Log.created_at >= cutoff_date
        ).order_by(Log.timestamp.desc()).all()
    
    @staticmethod
    def get_failed_logins(db: Session, days: int = 1) -> List[Log]:
        """Get all failed login attempts"""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        return db.query(Log).filter(
            Log.event_type == 'login',
            Log.status == 'failure',
            Log.created_at >= cutoff_date
        ).order_by(Log.timestamp.desc()).all()
    
    @staticmethod
    def get_error_logs(db: Session, days: int = 1) -> List[Log]:
        """Get all error logs"""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        return db.query(Log).filter(
            Log.status == 'failure',
            Log.created_at >= cutoff_date
        ).order_by(Log.timestamp.desc()).all()
    
    @staticmethod
    def get_statistics(db: Session, days: int = 7) -> dict:
        """
        Get log statistics
        
        Args:
            db: Database session
            days: Number of days to analyze
            
        Returns:
            Dictionary with statistics
        """
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        # Total logs
        total_logs = db.query(Log).filter(Log.created_at >= cutoff_date).count()
        
        # Logs by type
        logs_by_type = db.query(Log.event_type).filter(
            Log.created_at >= cutoff_date
        ).distinct().all()
        
        # Failed logins
        failed_logins = db.query(Log).filter(
            Log.event_type == 'login',
            Log.status == 'failure',
            Log.created_at >= cutoff_date
        ).count()
        
        # Error count
        error_count = db.query(Log).filter(
            Log.status == 'failure',
            Log.created_at >= cutoff_date
        ).count()
        
        # Top IPs
        top_ips = db.query(Log.ip_address).filter(
            Log.created_at >= cutoff_date
        ).group_by(Log.ip_address).limit(10).all()
        
        return {
            'total_logs': total_logs,
            'failed_logins': failed_logins,
            'error_count': error_count,
            'event_types': [t[0] for t in logs_by_type if t[0]],
            'top_ips': [ip[0] for ip in top_ips if ip[0]],
            'time_period_days': days
        }
    
    @staticmethod
    def delete_old_logs(db: Session, days: int = 90) -> int:
        """
        Delete logs older than specified days
        
        Args:
            db: Database session
            days: Delete logs older than this many days
            
        Returns:
            Number of logs deleted
        """
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        deleted = db.query(Log).filter(Log.created_at < cutoff_date).delete()
        db.commit()
        return deleted
