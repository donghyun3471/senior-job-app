from fastapi import APIRouter
from app.database.mongodb import get_database

router = APIRouter(prefix="/api/jobs", tags=["jobs"])

db = get_database()
jobs_collection = db["jobs"]