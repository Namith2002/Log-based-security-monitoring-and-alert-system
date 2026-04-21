"""
Threat detection logic for identifying security threats in logs
"""
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.models import Log, Alert, ThreatRule
from app.config.settings import config


class ThreatDetector:
    """Detect security threats based on log patterns"""
    
    @staticmethod
    def detect_brute_force_attempts(db: Session, ip_address: str, time_window_minutes: int = 15) -> Optional[Dict]:
        """
        Detect brute force attacks (multiple failed login attempts)
        
        Args:
            db: Database session
            ip_address: IP address to check
            time_window_minutes: Time window for counting attempts
            
        Returns:
            Alert dict if threat detected, None otherwise
        """
        cutoff_time = datetime.utcnow() - timedelta(minutes=time_window_minutes)
        
        failed_attempts = db.query(Log).filter(
            Log.ip_address == ip_address,
            Log.event_type == 'login',
            Log.status == 'failure',
            Log.timestamp >= cutoff_time
        ).count()
        
        if failed_attempts >= config.FAILED_LOGIN_THRESHOLD:
            return {
                'alert_type': 'brute_force',
                'severity': 'critical' if failed_attempts > 20 else 'high',
                'message': f'Brute force attack detected: {failed_attempts} failed login attempts from {ip_address} in the last {time_window_minutes} minutes',
                'ip_address': ip_address,
                'threat_count': failed_attempts
            }
        
        return None
    
    @staticmethod
    def detect_suspicious_ip(db: Session, ip_address: str) -> Optional[Dict]:
        """
        Detect access from suspicious/blacklisted IPs
        
        Args:
            db: Database session
            ip_address: IP address to check
            
        Returns:
            Alert dict if threat detected, None otherwise
        """
        if ip_address in config.SUSPICIOUS_IPS:
            log_count = db.query(Log).filter(Log.ip_address == ip_address).count()
            
            return {
                'alert_type': 'suspicious_ip',
                'severity': 'critical',
                'message': f'Access detected from blacklisted IP: {ip_address}. This IP is on the suspicious list.',
                'ip_address': ip_address,
                'threat_count': log_count
            }
        
        return None
    
    @staticmethod
    def detect_error_spike(db: Session, time_window_minutes: int = 5) -> Optional[Dict]:
        """
        Detect sudden spike in error logs
        
        Args:
            db: Database session
            time_window_minutes: Time window for counting errors
            
        Returns:
            Alert dict if threat detected, None otherwise
        """
        cutoff_time = datetime.utcnow() - timedelta(minutes=time_window_minutes)
        
        error_count = db.query(Log).filter(
            Log.status == 'failure',
            Log.timestamp >= cutoff_time
        ).count()
        
        if error_count >= config.ERROR_SPIKE_THRESHOLD:
            return {
                'alert_type': 'error_spike',
                'severity': 'high',
                'message': f'Error spike detected: {error_count} errors in the last {time_window_minutes} minutes',
                'ip_address': None,
                'threat_count': error_count
            }
        
        return None
    
    @staticmethod
    def detect_unusual_time_activity(db: Session, ip_address: str, unusual_hours: List[int] = None) -> Optional[Dict]:
        """
        Detect unusual activity outside business hours
        
        Args:
            db: Database session
            ip_address: IP address to check
            unusual_hours: Hours considered unusual (default: 22-6)
            
        Returns:
            Alert dict if threat detected, None otherwise
        """
        if unusual_hours is None:
            unusual_hours = [22, 23, 0, 1, 2, 3, 4, 5]  # 10 PM to 6 AM
        
        recent_logs = db.query(Log).filter(
            Log.ip_address == ip_address,
            Log.timestamp >= datetime.utcnow() - timedelta(hours=1)
        ).all()
        
        unusual_activity = sum(1 for log in recent_logs if log.timestamp.hour in unusual_hours)
        
        if unusual_activity >= 5:
            return {
                'alert_type': 'unusual_activity',
                'severity': 'medium',
                'message': f'Unusual activity detected from {ip_address} during off-business hours: {unusual_activity} activities logged between 10 PM and 6 AM',
                'ip_address': ip_address,
                'threat_count': unusual_activity
            }
        
        return None
    
    @staticmethod
    def detect_repeated_access_attempts(db: Session, ip_address: str, resource: str, threshold: int = 10, time_window_minutes: int = 10) -> Optional[Dict]:
        """
        Detect repeated access attempts to the same resource
        
        Args:
            db: Database session
            ip_address: IP address to check
            resource: Resource being accessed
            threshold: Number of attempts to trigger alert
            time_window_minutes: Time window for counting
            
        Returns:
            Alert dict if threat detected, None otherwise
        """
        cutoff_time = datetime.utcnow() - timedelta(minutes=time_window_minutes)
        
        attempt_count = db.query(Log).filter(
            Log.ip_address == ip_address,
            Log.resource == resource,
            Log.timestamp >= cutoff_time
        ).count()
        
        if attempt_count >= threshold:
            return {
                'alert_type': 'repeated_access',
                'severity': 'high',
                'message': f'Repeated access attempts detected from {ip_address} to resource {resource}: {attempt_count} attempts in {time_window_minutes} minutes',
                'ip_address': ip_address,
                'threat_count': attempt_count
            }
        
        return None
    
    @staticmethod
    def run_threat_detection(db: Session, log: Log) -> List[Dict]:
        """
        Run all threat detection checks on a new log entry
        
        Args:
            db: Database session
            log: Log entry to analyze
            
        Returns:
            List of detected alerts
        """
        alerts = []
        
        # Check for suspicious IP
        suspicious_ip_alert = ThreatDetector.detect_suspicious_ip(db, log.ip_address)
        if suspicious_ip_alert:
            alerts.append(suspicious_ip_alert)
        
        # Check for brute force attempts if it's a login attempt
        if log.event_type == 'login' and log.status == 'failure':
            brute_force_alert = ThreatDetector.detect_brute_force_attempts(db, log.ip_address)
            if brute_force_alert:
                alerts.append(brute_force_alert)
        
        # Check for unusual time activity
        if log.ip_address:
            unusual_activity_alert = ThreatDetector.detect_unusual_time_activity(db, log.ip_address)
            if unusual_activity_alert:
                alerts.append(unusual_activity_alert)
        
        # Check for repeated access attempts
        if log.resource and log.ip_address:
            repeated_access_alert = ThreatDetector.detect_repeated_access_attempts(db, log.ip_address, log.resource)
            if repeated_access_alert:
                alerts.append(repeated_access_alert)
        
        return alerts
    
    @staticmethod
    def get_threat_summary(db: Session, days: int = 7) -> Dict:
        """
        Get a summary of threats over a time period
        
        Args:
            db: Database session
            days: Number of days to look back
            
        Returns:
            Dictionary with threat summary
        """
        cutoff_time = datetime.utcnow() - timedelta(days=days)
        
        total_alerts = db.query(Alert).filter(Alert.created_at >= cutoff_time).count()
        critical_alerts = db.query(Alert).filter(
            Alert.created_at >= cutoff_time,
            Alert.severity == 'critical'
        ).count()
        
        alert_types = db.query(Alert.alert_type, Alert.alert_type).filter(
            Alert.created_at >= cutoff_time
        ).distinct().all()
        
        return {
            'total_alerts': total_alerts,
            'critical_alerts': critical_alerts,
            'alert_types': [at[0] for at in alert_types if at[0]],
            'time_period_days': days
        }
