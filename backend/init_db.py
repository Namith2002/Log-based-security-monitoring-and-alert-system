"""
Database initialization script for Log Security Monitoring System
Run this before starting the application
"""

from app.services.database import init_db
from app.config.settings import config

if __name__ == "__main__":
    print("Initializing database...")
    try:
        init_db()
        print("✓ Database initialized successfully!")
        print(f"✓ Database URL: {config.DATABASE_URL}")
        print("\nNext steps:")
        print("1. Copy .env.example to .env and update configuration")
        print("2. Install dependencies: pip install -r requirements.txt")
        print("3. Run the application: python run.py")
    except Exception as e:
        print(f"✗ Error initializing database: {str(e)}")
        exit(1)
