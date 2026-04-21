"""
Database models for the Log Security Monitoring System
"""
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()


class User(Base):
    """User model for authentication"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Log(Base):
    """Log model for storing parsed logs"""
    __tablename__ = "logs"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, index=True)
    ip_address = Column(String, index=True)
    event_type = Column(String, index=True)  # e.g., 'login', 'error', 'access'
    status = Column(String)  # 'success', 'failure', 'warning'
    user = Column(String, nullable=True)
    resource = Column(String, nullable=True)
    raw_log = Column(Text)
    severity = Column(String, default='info')  # 'info', 'warning', 'critical'
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    def __repr__(self):
        return f"<Log(id={self.id}, ip={self.ip_address}, event={self.event_type}, status={self.status})>"


class Alert(Base):
    """Alert model for storing generated alerts"""
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True)
    alert_type = Column(String, index=True)  # 'brute_force', 'suspicious_ip', 'error_spike', 'unusual_activity'
    severity = Column(String, index=True)  # 'low', 'medium', 'high', 'critical'
    message = Column(Text)
    ip_address = Column(String, nullable=True, index=True)
    threat_count = Column(Integer, default=1)
    is_read = Column(Boolean, default=False, index=True)
    is_resolved = Column(Boolean, default=False)
    log_ids = Column(Text)  # JSON string of related log IDs
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<Alert(id={self.id}, type={self.alert_type}, severity={self.severity})>"


class ThreatRule(Base):
    """Model for threat detection rules"""
    __tablename__ = "threat_rules"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text)
    rule_type = Column(String)  # 'brute_force', 'suspicious_ip', 'error_spike', 'pattern'
    threshold = Column(Integer)
    time_window = Column(Integer)  # in minutes
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class LogSource(Base):
    """Model for tracking log sources"""
    __tablename__ = "log_sources"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    source_type = Column(String)  # 'file_upload', 'api_stream', 'external'
    source_url = Column(String, nullable=True)
    last_ingested = Column(DateTime, nullable=True)
    total_logs_ingested = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class SystemStats(Base):
    """Model for storing system statistics"""
    __tablename__ = "system_stats"
    
    id = Column(Integer, primary_key=True, index=True)
    total_logs = Column(Integer, default=0)
    total_alerts = Column(Integer, default=0)
    critical_alerts = Column(Integer, default=0)
    failed_login_attempts = Column(Integer, default=0)
    suspicious_ips_detected = Column(Integer, default=0)
    last_updated = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
