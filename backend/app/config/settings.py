"""
Configuration settings for the Log Security Monitoring System
"""
import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Base configuration"""
    
    # Database
    DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./logs_security.db')
    
    # JWT Settings
    SECRET_KEY = os.getenv('SECRET_KEY', 'your-secret-key-change-this-in-production')
    ALGORITHM = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES = 30
    
    # Email Configuration
    SMTP_SERVER = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
    SMTP_PORT = int(os.getenv('SMTP_PORT', 587))
    SENDER_EMAIL = os.getenv('SENDER_EMAIL', 'your-email@gmail.com')
    SENDER_PASSWORD = os.getenv('SENDER_PASSWORD', 'your-app-password')
    
    # Alert Settings
    FAILED_LOGIN_THRESHOLD = 5  # Number of failed logins to trigger alert
    FAILED_LOGIN_WINDOW = 15  # Time window in minutes
    ERROR_SPIKE_THRESHOLD = 10  # Number of errors to trigger spike alert
    ERROR_SPIKE_WINDOW = 5  # Time window in minutes
    
    # Suspicious IPs (can be expanded from an external threat intelligence source)
    SUSPICIOUS_IPS = [
        '192.168.1.100',
        '10.0.0.50',
        '172.16.0.1'
    ]
    
    # CORS
    CORS_ORIGINS = os.getenv('CORS_ORIGINS', 'http://localhost:3000,http://localhost:5173').split(',')
    
    # File Upload
    UPLOAD_DIR = os.getenv('UPLOAD_DIR', './uploads')
    MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB
    ALLOWED_EXTENSIONS = {'log', 'txt'}
    
    # Pagination
    ITEMS_PER_PAGE = 50


class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True


class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    SECRET_KEY = os.getenv('SECRET_KEY')  # Must be set in production
    SENDER_PASSWORD = os.getenv('SENDER_PASSWORD')  # Must be set in production


class TestingConfig(Config):
    """Testing configuration"""
    DATABASE_URL = 'sqlite:///./test.db'
    TESTING = True


# Load the appropriate config based on environment
ENV = os.getenv('ENV', 'development')

if ENV == 'production':
    config = ProductionConfig()
elif ENV == 'testing':
    config = TestingConfig()
else:
    config = DevelopmentConfig()
