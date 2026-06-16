from fastapi import APIRouter, HTTPException, Query
from app.schemas.job_model import SenuriJobListResponse
from app.services.cache_service import get_jobs_from_cache, get_job_detail_from_cache
from app.services.job_service import fetch_job_list, fetch_job_info

router = APIRouter(tags=["jobs"])


@router.get("/", response_model=SenuriJobListResponse)
async def get_job_list(
    pageNo: int = Query(1, ge=1, description="페이지 번호"),
    numOfRows: int = Query(10, ge=1, le=100, description="페이지당 결과 수"),
    title: str = Query(None, description="채용공고 제목 검색어"),
    empType: str = Query(None, description="고용형태 코드"),
    workPlace: str = Query(None, description="근무지 (지역명)"),
):
    """100세누리 채용공고 목록 조회 (캐시 우선, fallback: 공공 API)"""
    try:
        result = await get_jobs_from_cache(pageNo, numOfRows, title, empType, workPlace)
        if result.get("totalCount", 0) > 0:
            return result
    except Exception:
        pass

    try:
        return await fetch_job_list(pageNo, numOfRows, title, empType, workPlace)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"공공 API 호출 실패: {str(e)}")


@router.get("/{job_id}")
async def get_job_info(job_id: str):
    """100세누리 채용공고 상세 조회 (캐시 우선, fallback: 공공 API)"""
    try:
        result = await get_job_detail_from_cache(job_id)
        if result:
            return result
    except Exception:
        pass

    try:
        result = await fetch_job_info(job_id)
        if not result:
            raise HTTPException(status_code=404, detail="채용공고를 찾을 수 없습니다.")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"공공 API 호출 실패: {str(e)}")