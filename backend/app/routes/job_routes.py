from fastapi import APIRouter
from app.services.job_service import get_jobs, get_job_by_id

router = APIRouter()

@router.get("")
def list_jobs(region: str | None = None):
    return get_jobs(region=region)

@router.get("/{job_id}")
def detail_job(job_id: str):
    return get_job_by_id(job_id)
