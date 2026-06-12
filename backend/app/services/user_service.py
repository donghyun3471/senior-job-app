# 사용자 관련 비즈니스 로직을 작성합니다.
"""
관심 일자리 저장/조회/삭제 서비스
MongoDB 컬렉션: saved_jobs
  - user_id   : 사용자 식별자 (문자열, 프론트에서 관리)
  - job_id    : 채용공고 ID (SenuriService jobId 또는 BSN projNo)
  - source    : API 출처 ("senuri" | "bsn")
  - saved_at  : 저장 일시
  - job_data  : 채용공고 원본 데이터 스냅샷 (선택)
"""

from datetime import datetime, timezone
from app.database.mongodb import get_database


def _col():
    """saved_jobs 컬렉션 반환"""
    return get_database()["saved_jobs"]


async def save_job(user_id: str, job_id: str, source: str, job_data: dict = None) -> dict:
    """
    관심 일자리 저장 (중복 저장 방지)
    
    Returns:
        {"saved": True, "already_exists": bool}
    """
    col = _col()

    # 이미 저장된 경우 중복 저장 방지
    existing = await col.find_one({"user_id": user_id, "job_id": job_id})
    if existing:
        return {"saved": False, "already_exists": True, "job_id": job_id}

    doc = {
        "user_id": user_id,
        "job_id": job_id,
        "source": source,                              # "senuri" or "bsn"
        "saved_at": datetime.now(timezone.utc),
        "job_data": job_data or {},                    # 채용공고 스냅샷
    }
    await col.insert_one(doc)
    return {"saved": True, "already_exists": False, "job_id": job_id}


async def get_saved_jobs(user_id: str) -> list[dict]:
    """
    사용자의 관심 일자리 목록 조회 (최신 저장순)
    
    Returns:
        [{ job_id, source, saved_at, job_data }, ...]
    """
    col = _col()
    cursor = col.find(
        {"user_id": user_id},
        {"_id": 0, "user_id": 0}  # 불필요한 필드 제외
    ).sort("saved_at", -1)  # 최신 저장순

    results = []
    async for doc in cursor:
        # datetime → ISO 문자열 변환 (JSON 직렬화 대응)
        if "saved_at" in doc and isinstance(doc["saved_at"], datetime):
            doc["saved_at"] = doc["saved_at"].isoformat()
        results.append(doc)

    return results


async def delete_saved_job(user_id: str, job_id: str) -> dict:
    """
    관심 일자리 삭제
    
    Returns:
        {"deleted": bool, "job_id": str}
    """
    col = _col()
    result = await col.delete_one({"user_id": user_id, "job_id": job_id})
    return {
        "deleted": result.deleted_count > 0,
        "job_id": job_id,
    }
