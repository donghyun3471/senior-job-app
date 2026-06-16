from fastapi import APIRouter, HTTPException, Query
from app.schemas.job_model import SenuriJobListResponse
from app.services.cache_service import get_jobs_from_cache, get_job_detail_from_cache
from app.services.job_service import fetch_job_list, fetch_job_info
from app.database.mongodb import get_database

router = APIRouter(tags=["jobs"])


@router.get("/", response_model=SenuriJobListResponse)
async def get_job_list(
    pageNo: int = Query(1, ge=1, description="페이지 번호"),
    numOfRows: int = Query(10, ge=1, le=100, description="페이지당 결과 수"),
    title: str = Query(None, description="채용공고 제목 검색어"),
    empType: str = Query(None, description="고용형태 코드"),
    workPlace: str = Query(None, description="근무지 (지역명)"),
    region: str = Query(None, description="근무지 (지역명, workPlace 호환용)"),
):
    """100세누리 채용공고 목록 조회 (캐시 우선, fallback: 공공 API)"""
    if not workPlace and region:
        workPlace = region
    try:
        # 캐시에 이미 데이터가 채워져 있다면 (수집된 공고가 1개 이상 존재)
        # 해당 검색 조건의 매칭 건수가 0건이라도 캐시 조회를 최종 결과로 반환합니다. (불필요한 공공 API 지연 방지)
        db = get_database()
        cache_count = await db["jobs_cache"].estimated_document_count()
        if cache_count > 0:
            result = await get_jobs_from_cache(pageNo, numOfRows, title, empType, workPlace)
            return result
    except Exception:
        pass

    try:
        return await fetch_job_list(pageNo, numOfRows, title, empType, workPlace)
    except Exception as e:
        # 공공 API 실패 시 로컬 캐시 데이터베이스로 재조회 폴백 (서버 중단 복구)
        try:
            result = await get_jobs_from_cache(pageNo, numOfRows, title, empType, workPlace)
            return result
        except Exception:
            raise HTTPException(
                status_code=502,
                detail=f"공공 API 및 로컬 캐시 데이터 조회가 모두 실패했습니다: {str(e)}"
            )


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
            # 공공 API 결과가 없을 경우 캐시 재시도
            result = await get_job_detail_from_cache(job_id)
            if not result:
                raise HTTPException(status_code=404, detail="채용공고를 찾을 수 없습니다.")
        return result
    except HTTPException:
        raise
    except Exception as e:
        # 공공 API 에러 발생 시 로컬 캐시로 폴백 상세조회 리턴
        try:
            result = await get_job_detail_from_cache(job_id)
            if result:
                return result
        except Exception:
            pass
        raise HTTPException(
            status_code=502,
            detail=f"공공 API 호출 및 캐시 상세조회에 모두 실패했습니다: {str(e)}"
        )