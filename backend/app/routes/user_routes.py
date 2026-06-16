from fastapi import APIRouter, HTTPException, Depends, status
from app.schemas.user_model import (
    SaveJobRequest,
    SaveJobResponse,
    SavedJobListResponse,
    DeleteJobResponse,
)
from app.services.user_service import save_job, get_saved_jobs, delete_saved_job
from app.routes.auth_routes import get_current_user

router = APIRouter(tags=["users"])


@router.post("/{user_id}/saved-jobs", response_model=SaveJobResponse)
async def save_job_route(
    user_id: str,
    body: SaveJobRequest,
    current_user: dict = Depends(get_current_user),
):
    """관심 일자리 저장 (인증 필요)"""
    if current_user["username"] != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인의 관심 일자리만 수정할 수 있습니다."
        )
    try:
        result = await save_job(user_id, body.job_id, body.source, body.job_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"저장 실패: {str(e)}")


@router.get("/{user_id}/saved-jobs", response_model=SavedJobListResponse)
async def get_saved_jobs_route(
    user_id: str,
    current_user: dict = Depends(get_current_user),
):
    """관심 일자리 목록 조회 (인증 필요)"""
    if current_user["username"] != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인의 관심 일자리 목록만 조회할 수 있습니다."
        )
    try:
        jobs = await get_saved_jobs(user_id)
        return {"user_id": user_id, "count": len(jobs), "items": jobs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"조회 실패: {str(e)}")


@router.delete("/{user_id}/saved-jobs/{job_id}", response_model=DeleteJobResponse)
async def delete_saved_job_route(
    user_id: str,
    job_id: str,
    current_user: dict = Depends(get_current_user),
):
    """관심 일자리 삭제 (인증 필요)"""
    if current_user["username"] != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인의 관심 일자리만 수정할 수 있습니다."
        )
    try:
        result = await delete_saved_job(user_id, job_id)
        if not result["deleted"]:
            raise HTTPException(status_code=404, detail="저장된 일자리를 찾을 수 없습니다.")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"삭제 실패: {str(e)}")

