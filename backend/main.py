
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.routers.items import router as items_router
from backend.routers.auth import router as auth_router
from backend.routers.reports import router as reports_router

app = FastAPI(
    title="Lost and Found Management System",
    description="Backend API for managing lost and found reports",
    version="1.0.0"
)

cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Lost and Found Backend is running!"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }

app.include_router(items_router)
app.include_router(auth_router)
app.include_router(reports_router)
