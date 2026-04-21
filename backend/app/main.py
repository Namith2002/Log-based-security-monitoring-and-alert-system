"""
Main FastAPI application for Log Security Monitoring System
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.services.database import init_db, get_db
from app.config.settings import config
from app.routes import logs, alerts, stats
import logging
import os

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create uploads directory if it doesn't exist
os.makedirs(config.UPLOAD_DIR, exist_ok=True)

# Initialize FastAPI app
app = FastAPI(
    title="Log Security Monitoring System",
    description="A system for collecting, analyzing, and monitoring logs to detect security threats",
    version="1.0.0"
)

# Add CORS middleware - must be added first for proper ordering
cors_origins = [origin.strip() for origin in config.CORS_ORIGINS] if isinstance(config.CORS_ORIGINS, list) else config.CORS_ORIGINS
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database
@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    try:
        init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize database: {str(e)}")


# Include routes
app.include_router(logs.router)
app.include_router(alerts.router)
app.include_router(stats.router)


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Welcome to Log Security Monitoring System",
        "version": "1.0.0",
        "docs": "/docs",
        "endpoints": {
            "logs": "/api/logs",
            "alerts": "/api/alerts",
            "stats": "/api/stats"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Log Security Monitoring System"
    }


@app.get("/api/docs")
async def get_documentation():
    """Get API documentation"""
    return {
        "documentation": "API documentation available at /docs and /redoc",
        "version": "1.0.0"
    }


# Error handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    logger.error(f"Unhandled exception: {str(exc)}")
    return {
        "error": "An unexpected error occurred",
        "detail": str(exc)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
