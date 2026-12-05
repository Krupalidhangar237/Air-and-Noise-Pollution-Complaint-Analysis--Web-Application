from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.core.init_db import init_database
from backend.app.api.auth_routes import router as auth_router
from backend.app.api.complaint_routes import router as complaint_router
from backend.app.api.admin_routes import router as admin_router
from backend.app.api.public_routes import router as public_router
from backend.app.api.analytics_routes import router as analytics_router
from backend.app.api.websocket_routes import router as ws_router
from backend.app.api.notification_routes import router as notif_router

app = FastAPI(
    title=settings.APP_NAME,
    description="Full-stack Air and Noise Pollution Complaint Management and Analysis System for Maharashtra, India.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Permits local Vite frontend & client access
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(auth_router)
app.include_router(complaint_router)
app.include_router(admin_router)
app.include_router(public_router)
app.include_router(analytics_router)
app.include_router(ws_router)
app.include_router(notif_router)

@app.on_event("startup")
def on_startup():
    print("[Application Startup] Verifying and ensuring database schema and seed data...")
    init_database()
    print("[Application Startup] System initialization completed successfully.")

@app.get("/", tags=["System"])
def root():
    return {
        "system": settings.APP_NAME,
        "jurisdiction": "Maharashtra, India",
        "status": "operational",
        "version": "1.0.0",
        "api_documentation": "/docs"
    }
