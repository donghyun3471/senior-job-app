from fastapi import APIRouter, HTTPException, Query
from app.services.bsn_service import fetch_bsn_recruit_list, fetch_bsn_recruit_info

router = APIRouter(tags=["bsn"])


@router.get("/")
async def get_bsn_recruit_list(
    pageNo: int = Query(1, ge=1, description="페이지 번호"),
    numOfRows: int = Query(10, ge=1, le=100, description="페이지당 결과 수"),
):
    """자립형일자리 사업모집공고 목록 조회"""
    try:
        return await fetch_bsn_recruit_list(pageNo, numOfRows)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"공공 API 호출 실패: {str(e)}")


@router.get("/{bsn_id}")
async def get_bsn_recruit_info(bsn_id: str):
    """자립형일자리 사업모집공고 상세 조회"""
    try:
        result = await fetch_bsn_recruit_info(bsn_id)
        if not result:
            raise HTTPException(status_code=404, detail="모집공고를 찾을 수 없습니다.")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"공공 API 호출 실패: {str(e)}")
