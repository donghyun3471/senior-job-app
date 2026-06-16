import logging
from fastapi import APIRouter, BackgroundTasks, HTTPException

from app.schemas.job_model import AdminJobCreate
from app.scheduler import run_daily_sync
from app.services.cache_service import get_sync_status
from app.database.mongodb import get_database

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/jobs", status_code=201)
async def create_job(body: AdminJobCreate):
    """
    관리자 공고 직접 등록
    공공 API 외에 별도 공고를 DB에 직접 저장합니다.
    """
    db = get_database()
    from datetime import datetime, timezone

    doc = {
        **body.model_dump(exclude_none=True),
        "source": "admin",
        "createdAt": datetime.now(timezone.utc),
    }
    result = await db["jobs_cache"].insert_one(doc)
    logger.info(f"[Admin] 공고 등록: {result.inserted_id}")
    return {"message": "공고가 등록되었습니다.", "id": str(result.inserted_id)}


@router.post("/sync")
async def trigger_sync(background_tasks: BackgroundTasks):
    """수동으로 즉시 동기화 트리거 (백그라운드 실행)"""
    background_tasks.add_task(run_daily_sync)
    return {"message": "동기화를 백그라운드에서 시작했습니다."}


@router.get("/sync/status")
async def sync_status():
    """마지막 동기화 시각 및 캐시 건수 조회"""
    return await get_sync_status()
