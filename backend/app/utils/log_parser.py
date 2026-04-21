"""
Log parsing utilities for extracting structured data from raw logs
"""
import re
from datetime import datetime
from typing import Dict, Optional


class LogParser:
    """Parse various log formats and extract relevant information"""
    
    @staticmethod
    def parse_log_line(log_line: str) -> Optional[Dict]:
        """
        Parse a single log line and extract structured data
        Supports common log formats (Apache, Nginx, System logs)
        
        Args:
            log_line: Raw log line string
            
        Returns:
            Dictionary with parsed fields or None if parsing fails
        """
        
        # Try different log format patterns
        
        # Pattern 1: Apache/Nginx Access Log
        # 192.168.1.1 - user [17/Apr/2026:10:15:30 +0000] "GET /api/logs HTTP/1.1" 200 1234
        apache_pattern = r'(\d+\.\d+\.\d+\.\d+)\s+\S+\s+(\S+)\s+\[([^\]]+)\]\s+"(\S+)\s+(\S+)\s+(\S+)"\s+(\d+)\s+(\d+)'
        
        match = re.search(apache_pattern, log_line)
        if match:
            return LogParser._parse_apache_log(match)
        
        # Pattern 2: Failed Login Log
        # 2026-04-17 10:15:30 Failed login attempt for user 'admin' from 192.168.1.100
        login_pattern = r'(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s+(.+?)\s+user\s+[\'"]([^\'"]+)[\'"].*?(\d+\.\d+\.\d+\.\d+)'
        
        match = re.search(login_pattern, log_line, re.IGNORECASE)
        if match:
            return LogParser._parse_login_log(match, log_line)
        
        # Pattern 3: Generic timestamp + event format
        # 2026-04-17 10:15:30 ERROR: Database connection failed
        generic_pattern = r'(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2})\s+(\w+):\s+(.+)'
        
        match = re.search(generic_pattern, log_line)
        if match:
            return LogParser._parse_generic_log(match, log_line)
        
        # Pattern 4: Syslog format
        # Apr 17 10:15:30 hostname sshd[1234]: Failed password for invalid user from 192.168.1.100
        syslog_pattern = r'(\w+\s+\d+\s+\d{2}:\d{2}:\d{2})\s+(\S+)\s+(\S+)\[(\d+)\]:\s+(.+?)\s+(\d+\.\d+\.\d+\.\d+)?'
        
        match = re.search(syslog_pattern, log_line)
        if match:
            return LogParser._parse_syslog_log(match, log_line)
        
        # Fallback: return generic structure
        return {
            'timestamp': datetime.utcnow(),
            'ip_address': LogParser._extract_ip(log_line),
            'event_type': 'unknown',
            'status': 'unknown',
            'user': None,
            'resource': None,
            'raw_log': log_line,
            'severity': 'info'
        }
    
    @staticmethod
    def _parse_apache_log(match) -> Dict:
        """Parse Apache/Nginx access log"""
        try:
            ip = match.group(1)
            user = match.group(2)
            timestamp_str = match.group(3)
            method = match.group(4)
            resource = match.group(5)
            status_code = int(match.group(7))
            
            timestamp = LogParser._parse_timestamp(timestamp_str)
            status = 'success' if 200 <= status_code < 300 else 'failure'
            
            return {
                'timestamp': timestamp,
                'ip_address': ip,
                'event_type': 'http_access',
                'status': status,
                'user': user if user != '-' else None,
                'resource': resource,
                'raw_log': match.group(0),
                'severity': 'warning' if status == 'failure' else 'info'
            }
        except Exception:
            return None
    
    @staticmethod
    def _parse_login_log(match, raw_log: str) -> Dict:
        """Parse login attempt log"""
        try:
            timestamp_str = match.group(1)
            event = match.group(2)
            user = match.group(3)
            ip = match.group(4)
            
            timestamp = LogParser._parse_timestamp(timestamp_str)
            status = 'failure' if 'failed' in event.lower() else 'success'
            
            return {
                'timestamp': timestamp,
                'ip_address': ip,
                'event_type': 'login',
                'status': status,
                'user': user,
                'resource': None,
                'raw_log': raw_log,
                'severity': 'warning' if status == 'failure' else 'info'
            }
        except Exception:
            return None
    
    @staticmethod
    def _parse_generic_log(match, raw_log: str) -> Dict:
        """Parse generic timestamp + event format"""
        try:
            timestamp_str = match.group(1)
            level = match.group(2)
            message = match.group(3)
            
            timestamp = LogParser._parse_timestamp(timestamp_str)
            
            # Determine severity based on level
            severity_map = {
                'error': 'critical',
                'warn': 'warning',
                'info': 'info',
                'debug': 'info'
            }
            severity = severity_map.get(level.lower(), 'info')
            
            return {
                'timestamp': timestamp,
                'ip_address': LogParser._extract_ip(raw_log),
                'event_type': level.lower(),
                'status': 'failure' if level.lower() == 'error' else 'success',
                'user': None,
                'resource': None,
                'raw_log': raw_log,
                'severity': severity
            }
        except Exception:
            return None
    
    @staticmethod
    def _parse_syslog_log(match, raw_log: str) -> Dict:
        """Parse syslog format"""
        try:
            timestamp_str = match.group(1)
            hostname = match.group(2)
            process = match.group(3)
            message = match.group(5)
            ip = match.group(6)
            
            timestamp = LogParser._parse_syslog_timestamp(timestamp_str)
            
            return {
                'timestamp': timestamp,
                'ip_address': ip or LogParser._extract_ip(raw_log),
                'event_type': process.lower(),
                'status': 'failure' if 'failed' in message.lower() else 'success',
                'user': None,
                'resource': None,
                'raw_log': raw_log,
                'severity': 'warning' if 'failed' in message.lower() else 'info'
            }
        except Exception:
            return None
    
    @staticmethod
    def _extract_ip(text: str) -> Optional[str]:
        """Extract IP address from text"""
        ip_pattern = r'\d+\.\d+\.\d+\.\d+'
        match = re.search(ip_pattern, text)
        return match.group(0) if match else None
    
    @staticmethod
    def _parse_timestamp(timestamp_str: str) -> datetime:
        """Parse timestamp string to datetime object"""
        # Try various formats
        formats = [
            '%d/%b/%Y:%H:%M:%S %z',
            '%Y-%m-%d %H:%M:%S',
            '%d/%b/%Y:%H:%M:%S',
            '%Y-%m-%d %H:%M:%S,%f'
        ]
        
        for fmt in formats:
            try:
                # Remove timezone info if present for simpler parsing
                if '+' in timestamp_str or timestamp_str.endswith('Z'):
                    ts = timestamp_str.split('+')[0] if '+' in timestamp_str else timestamp_str.rstrip('Z')
                    return datetime.strptime(ts.strip(), '%d/%b/%Y:%H:%M:%S')
                return datetime.strptime(timestamp_str, fmt)
            except ValueError:
                continue
        
        # Fallback to current time
        return datetime.utcnow()
    
    @staticmethod
    def _parse_syslog_timestamp(timestamp_str: str) -> datetime:
        """Parse syslog timestamp to datetime object"""
        try:
            # Remove year if not present
            dt = datetime.strptime(timestamp_str, '%b %d %H:%M:%S')
            # Set year to current year
            dt = dt.replace(year=datetime.utcnow().year)
            return dt
        except ValueError:
            return datetime.utcnow()
