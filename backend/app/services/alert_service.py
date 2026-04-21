"""
Alert service for managing security alerts
"""
from typing import List, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.models import Alert, Log
from app.utils.email_alerts import EmailAlertService
import json


class AlertService:
    """Service for managing alerts"""
    
    @staticmethod
    def create_alert(db: Session, alert_data: dict) -> Alert:
        """
        Create a new alert
        
        Args:
            db: Database session
            alert_data: Dictionary with alert information
            
        Returns:
            Created Alert object
        """
        # Convert log_ids list to JSON string if provided
        if 'log_ids' in alert_data and isinstance(alert_data['log_ids'], list):
            alert_data['log_ids'] = json.dumps(alert_data['log_ids'])
        
        db_alert = Alert(**alert_data)
        db.add(db_alert)
        db.commit()
        db.refresh(db_alert)
        return db_alert
    
    @staticmethod
    def get_alerts(
        db: Session,
        skip: int = 0,
        limit: int = 50,
        alert_type: Optional[str] = None,
        severity: Optional[str] = None,
        is_read: Optional[bool] = None,
        is_resolved: Optional[bool] = None,
        days: int = 7
    ) -> tuple[List[Alert], int]:
        """
        Get alerts with optional filtering
        
        Args:
            db: Database session
            skip: Number of records to skip
            limit: Number of records to return
            alert_type: Filter by alert type
            severity: Filter by severity
            is_read: Filter by read status
            is_resolved: Filter by resolved status
            days: Look back this many days
            
        Returns:
            Tuple of (alerts list, total count)
        """
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        query = db.query(Alert).filter(Alert.created_at >= cutoff_date)
        
        if alert_type:
            query = query.filter(Alert.alert_type == alert_type)
        if severity:
            query = query.filter(Alert.severity == severity)
        if is_read is not None:
            query = query.filter(Alert.is_read == is_read)
        if is_resolved is not None:
            query = query.filter(Alert.is_resolved == is_resolved)
        
        total = query.count()
        alerts = query.order_by(Alert.created_at.desc()).offset(skip).limit(limit).all()
        
        return alerts, total
    
    @staticmethod
    def get_alert_by_id(db: Session, alert_id: int) -> Optional[Alert]:
        """Get an alert by ID"""
        return db.query(Alert).filter(Alert.id == alert_id).first()
    
    @staticmethod
    def mark_as_read(db: Session, alert_id: int) -> Optional[Alert]:
        """Mark an alert as read"""
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if alert:
            alert.is_read = True
            db.commit()
            db.refresh(alert)
        return alert
    
    @staticmethod
    def mark_as_resolved(db: Session, alert_id: int) -> Optional[Alert]:
        """Mark an alert as resolved"""
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if alert:
            alert.is_resolved = True
            db.commit()
            db.refresh(alert)
        return alert
    
    @staticmethod
    def delete_alert(db: Session, alert_id: int) -> bool:
        """Delete an alert"""
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        if alert:
            db.delete(alert)
            db.commit()
            return True
        return False
    
    @staticmethod
    def get_unread_alert_count(db: Session) -> int:
        """Get count of unread alerts"""
        return db.query(Alert).filter(Alert.is_read == False).count()
    
    @staticmethod
    def get_critical_alerts(db: Session, days: int = 1) -> List[Alert]:
        """Get all critical alerts"""
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        return db.query(Alert).filter(
            Alert.severity == 'critical',
            Alert.created_at >= cutoff_date
        ).order_by(Alert.created_at.desc()).all()
    
    @staticmethod
    def get_alert_statistics(db: Session, days: int = 7) -> dict:
        """
        Get alert statistics
        
        Args:
            db: Database session
            days: Number of days to analyze
            
        Returns:
            Dictionary with statistics
        """
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        # Total alerts
        total_alerts = db.query(Alert).filter(Alert.created_at >= cutoff_date).count()
        
        # Critical alerts
        critical_alerts = db.query(Alert).filter(
            Alert.severity == 'critical',
            Alert.created_at >= cutoff_date
        ).count()
        
        # Unread alerts
        unread_alerts = db.query(Alert).filter(
            Alert.is_read == False,
            Alert.created_at >= cutoff_date
        ).count()
        
        # Unresolved alerts
        unresolved_alerts = db.query(Alert).filter(
            Alert.is_resolved == False,
            Alert.created_at >= cutoff_date
        ).count()
        
        # Alerts by type
        alerts_by_type = {}
        type_results = db.query(Alert.alert_type).filter(
            Alert.created_at >= cutoff_date
        ).distinct().all()
        
        for alert_type in type_results:
            if alert_type[0]:
                count = db.query(Alert).filter(
                    Alert.alert_type == alert_type[0],
                    Alert.created_at >= cutoff_date
                ).count()
                alerts_by_type[alert_type[0]] = count
        
        # Alerts by severity
        alerts_by_severity = {}
        severity_results = db.query(Alert.severity).filter(
            Alert.created_at >= cutoff_date
        ).distinct().all()
        
        for severity in severity_results:
            if severity[0]:
                count = db.query(Alert).filter(
                    Alert.severity == severity[0],
                    Alert.created_at >= cutoff_date
                ).count()
                alerts_by_severity[severity[0]] = count
        
        return {
            'total_alerts': total_alerts,
            'critical_alerts': critical_alerts,
            'unread_alerts': unread_alerts,
            'unresolved_alerts': unresolved_alerts,
            'by_type': alerts_by_type,
            'by_severity': alerts_by_severity,
            'time_period_days': days
        }
    
    @staticmethod
    def send_alert_email(
        recipient_email: str,
        alert_type: str,
        severity: str,
        message: str,
        ip_address: Optional[str] = None
    ) -> bool:
        """
        Send an alert email
        
        Args:
            recipient_email: Recipient email
            alert_type: Type of alert
            severity: Severity level
            message: Alert message
            ip_address: IP address involved
            
        Returns:
            True if successful
        """
        return EmailAlertService.send_alert_email(
            recipient_email, alert_type, severity, message, ip_address
        )
