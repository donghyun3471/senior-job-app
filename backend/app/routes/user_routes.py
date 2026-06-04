from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.user_service import save_job, get_saved_jobs, delete_saved_job

router = APIRouter(tags=["users"])


# 관심 일자리 저장 요청 바디 스키마
class SaveJobRequest(BaseModel):
    job_id: str                      # 채용공고 ID
    source: str                      # "senuri" 또는 "bsn"
    job_data: Optional[dict] = None  # 채용공고 원본 데이터 스냅샷 (선택)


@router.post("/{user_id}/saved-jobs")
async def save_job_route(user_id: str, body: SaveJobRequest):
    """관심 일자리 저장"""
    try:
        result = await save_job(user_id, body.job_id, body.source, body.job_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"저장 실패: {str(e)}")


@router.get("/{user_id}/saved-jobs")
async def get_saved_jobs_route(user_id: str):
    """관심 일자리 목록 조회"""
    try:
        jobs = await get_saved_jobs(user_id)
        return {"user_id": user_id, "count": len(jobs), "items": jobs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"조회 실패: {str(e)}")


@router.delete("/{user_id}/saved-jobs/{job_id}")
async def delete_saved_job_route(user_id: str, job_id: str):
    """관심 일자리 삭제"""
    try:
        result = await delete_saved_job(user_id, job_id)
        if not result["deleted"]:
            raise HTTPException(status_code=404, detail="저장된 일자리를 찾을 수 없습니다.")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"삭제 실패: {str(e)}")
