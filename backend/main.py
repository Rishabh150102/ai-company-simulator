from fastapi import FastAPI
from routers import health, companies, leaderboard
import models
from database import engine
# Create tables if they don't exist
models.Base.metadata.create_all(bind=engine)
from fastapi.middleware.cors import CORSMiddleware
from config import settings

app = FastAPI(title="AI Company Simulator API")

origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://ai-company-simulator-ten.vercel.app"
]

if settings.FRONTEND_URL:
    origins.append(settings.FRONTEND_URL)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

app.include_router(health.router)
app.include_router(companies.router)
app.include_router(leaderboard.router)

