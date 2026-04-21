"""
Email alert system for sending security notifications
"""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
from app.config.settings import config
import logging

logger = logging.getLogger(__name__)


class EmailAlertService:
    """Send email alerts for security threats"""
    
    @staticmethod
    def send_alert_email(
        recipient_email: str,
        alert_type: str,
        severity: str,
        message: str,
        ip_address: Optional[str] = None,
        timestamp: Optional[str] = None
    ) -> bool:
        """
        Send an email alert for a security threat
        
        Args:
            recipient_email: Recipient email address
            alert_type: Type of alert (brute_force, suspicious_ip, etc.)
            severity: Severity level (low, medium, high, critical)
            message: Alert message
            ip_address: IP address involved (optional)
            timestamp: When the threat was detected (optional)
            
        Returns:
            True if email sent successfully, False otherwise
        """
        try:
            subject = f"[{severity.upper()}] Security Alert: {alert_type.replace('_', ' ').title()}"
            
            html_body = EmailAlertService._generate_email_html(
                alert_type, severity, message, ip_address, timestamp
            )
            
            # Create email message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = config.SENDER_EMAIL
            msg['To'] = recipient_email
            
            # Attach HTML version
            msg.attach(MIMEText(html_body, 'html'))
            
            # Send email
            with smtplib.SMTP(config.SMTP_SERVER, config.SMTP_PORT) as server:
                server.starttls()
                server.login(config.SENDER_EMAIL, config.SENDER_PASSWORD)
                server.send_message(msg)
            
            logger.info(f"Alert email sent to {recipient_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send alert email: {str(e)}")
            return False
    
    @staticmethod
    def send_batch_alerts(
        recipient_emails: List[str],
        alert_type: str,
        severity: str,
        message: str,
        ip_address: Optional[str] = None
    ) -> int:
        """
        Send alert emails to multiple recipients
        
        Args:
            recipient_emails: List of recipient email addresses
            alert_type: Type of alert
            severity: Severity level
            message: Alert message
            ip_address: IP address involved (optional)
            
        Returns:
            Number of emails sent successfully
        """
        sent_count = 0
        
        for email in recipient_emails:
            if EmailAlertService.send_alert_email(
                email, alert_type, severity, message, ip_address
            ):
                sent_count += 1
        
        return sent_count
    
    @staticmethod
    def _generate_email_html(
        alert_type: str,
        severity: str,
        message: str,
        ip_address: Optional[str] = None,
        timestamp: Optional[str] = None
    ) -> str:
        """
        Generate HTML email body
        
        Args:
            alert_type: Type of alert
            severity: Severity level
            message: Alert message
            ip_address: IP address involved
            timestamp: When the threat was detected
            
        Returns:
            HTML email body
        """
        
        # Color based on severity
        color_map = {
            'critical': '#d32f2f',
            'high': '#f57c00',
            'medium': '#fbc02d',
            'low': '#388e3c'
        }
        
        color = color_map.get(severity, '#666')
        
        ip_info = f"<p><strong>IP Address:</strong> {ip_address}</p>" if ip_address else ""
        timestamp_info = f"<p><strong>Detected at:</strong> {timestamp}</p>" if timestamp else ""
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {{ font-family: Arial, sans-serif; background-color: #f5f5f5; }}
                .container {{ max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; }}
                .header {{ background-color: {color}; color: white; padding: 20px; border-radius: 4px; margin-bottom: 20px; }}
                .alert-type {{ font-size: 24px; font-weight: bold; margin: 0; }}
                .severity {{ font-size: 14px; opacity: 0.9; margin: 5px 0 0 0; }}
                .content {{ padding: 20px 0; }}
                .message {{ background-color: #f0f0f0; padding: 15px; border-left: 4px solid {color}; margin: 15px 0; }}
                .footer {{ color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px; margin-top: 20px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <p class="alert-type">{alert_type.replace('_', ' ').title()}</p>
                    <p class="severity">Severity: {severity.upper()}</p>
                </div>
                
                <div class="content">
                    <div class="message">{message}</div>
                    
                    {ip_info}
                    {timestamp_info}
                    
                    <p><strong>Action Required:</strong> Please log in to your security dashboard to review this alert and take appropriate action if needed.</p>
                </div>
                
                <div class="footer">
                    <p>This is an automated security alert from the Log Security Monitoring System.</p>
                    <p>If you believe this alert is incorrect, please contact your system administrator.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return html
    
    @staticmethod
    def send_daily_digest(
        recipient_email: str,
        total_alerts: int,
        critical_alerts: int,
        alerts_summary: dict
    ) -> bool:
        """
        Send a daily digest email with security summary
        
        Args:
            recipient_email: Recipient email address
            total_alerts: Total alerts in the day
            critical_alerts: Number of critical alerts
            alerts_summary: Dictionary with alert type summaries
            
        Returns:
            True if email sent successfully, False otherwise
        """
        try:
            subject = f"Daily Security Digest - {total_alerts} Alerts Detected"
            
            alerts_html = ""
            for alert_type, count in alerts_summary.items():
                alerts_html += f"<tr><td>{alert_type.replace('_', ' ').title()}</td><td style='text-align: right;'>{count}</td></tr>"
            
            html_body = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body {{ font-family: Arial, sans-serif; background-color: #f5f5f5; }}
                    .container {{ max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 8px; }}
                    .header {{ background-color: #1976d2; color: white; padding: 20px; border-radius: 4px; margin-bottom: 20px; }}
                    h1 {{ margin: 0; }}
                    table {{ width: 100%; border-collapse: collapse; margin: 15px 0; }}
                    th, td {{ padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }}
                    th {{ background-color: #f0f0f0; font-weight: bold; }}
                    .critical {{ color: #d32f2f; font-weight: bold; }}
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>Daily Security Digest</h1>
                    </div>
                    
                    <div>
                        <h2>Summary</h2>
                        <p><strong>Total Alerts:</strong> {total_alerts}</p>
                        <p class="critical">Critical Alerts: {critical_alerts}</p>
                        
                        <h2>Alert Breakdown</h2>
                        <table>
                            <tr>
                                <th>Alert Type</th>
                                <th>Count</th>
                            </tr>
                            {alerts_html}
                        </table>
                        
                        <p><a href="http://localhost:3000/dashboard" style="background-color: #1976d2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px;">View Dashboard</a></p>
                    </div>
                    
                    <div style="color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px; margin-top: 20px;">
                        <p>This is an automated digest from the Log Security Monitoring System.</p>
                    </div>
                </div>
            </body>
            </html>
            """
            
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = config.SENDER_EMAIL
            msg['To'] = recipient_email
            
            msg.attach(MIMEText(html_body, 'html'))
            
            with smtplib.SMTP(config.SMTP_SERVER, config.SMTP_PORT) as server:
                server.starttls()
                server.login(config.SENDER_EMAIL, config.SENDER_PASSWORD)
                server.send_message(msg)
            
            logger.info(f"Daily digest sent to {recipient_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send daily digest: {str(e)}")
            return False
