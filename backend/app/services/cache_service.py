"""
캐시 조회 서비스
MongoDB에 저장된 jobs_cache / bsn_cache 컬렉션에서 데이터를 조회합니다.
실제 공공 API를 호출하지 않고 DB에서 빠르게 응답합니다.
"""

from app.database.mongodb import get_database


# ───────────────────────────────────────────
# 채용공고 (SenuriService) 캐시 조회
# ───────────────────────────────────────────

async def get_jobs_from_cache(
    pageNo: int = 1,
    numOfRows: int = 10,
    title: str = None,
    empType: str = None,
    workPlace: str = None,
) -> dict:
    """
    jobs_cache 컬렉션에서 채용공고 목록 조회 (페이지네이션 + 필터)
    """
    db = get_database()
    collection = db["jobs_cache"]

    # 필터 조건 구성 (실제 공공 API 응답 필드명 기준)
    query = {"source": {"$ne": "admin"}}  # 관리자 등록 공고는 별도 처리
    if title:
        query["data.recrtTitle"] = {"$regex": title, "$options": "i"}
    if empType:
        query["data.emplymShpNm"] = {"$regex": empType, "$options": "i"}
    if workPlace:
        query["data.workPlcNm"] = {"$regex": workPlace, "$options": "i"}

    total_count = await collection.count_documents(query)
    skip = (pageNo - 1) * numOfRows

    # 접수중(1순위) > 기타 상태(2순위) > 마감/접수마감(3순위) 우선순위 정렬 파이프라인 구성
    pipeline = [
        {"$match": query},
        {
            "$addFields": {
                "priority": {
                    "$cond": {
                        "if": {"$eq": ["$data.deadline", "접수중"]},
                        "then": 1,
                        "else": {
                            "$cond": {
                                "if": {
                                    "$or": [
                                        {"$eq": ["$data.deadline", "마감"]},
                                        {"$eq": ["$data.deadline", "접수마감"]},
                                    ]
                                },
                                "then": 3,
                                "else": 2
                            }
                        }
                    }
                }
            }
        },
        {"$sort": {"priority": 1, "synced_at": -1, "_id": -1}},
        {"$skip": skip},
        {"$limit": numOfRows},
        {"$project": {"_id": 0, "data": 1}}
    ]

    cursor = collection.aggregate(pipeline)
    items = []
    async for doc in cursor:
        items.append(doc["data"])

    return {
        "totalCount": total_count,
        "pageNo": pageNo,
        "numOfRows": numOfRows,
        "items": items,
        "source": "cache",
    }


async def get_job_detail_from_cache(job_id: str) -> dict:
    """
    jobs_cache 컬렉션에서 채용공고 상세 조회
    """
    db = get_database()
    collection = db["jobs_cache"]

    doc = await collection.find_one({"job_id": job_id}, {"_id": 0, "data": 1})
    if doc:
        return doc["data"]
    return {}


# ───────────────────────────────────────────
# 자립형일자리 모집공고 (JobBsnInfoService) 캐시 조회
# ───────────────────────────────────────────

async def get_bsn_from_cache(
    pageNo: int = 1,
    numOfRows: int = 10,
) -> dict:
    """
    bsn_cache 컬렉션에서 모집공고 목록 조회 (페이지네이션)
    """
    db = get_database()
    collection = db["bsn_cache"]

    total_count = await collection.count_documents({})
    skip = (pageNo - 1) * numOfRows

    cursor = collection.find({}, {"_id": 0, "data": 1}).skip(skip).limit(numOfRows)
    items = []
    async for doc in cursor:
        items.append(doc["data"])

    return {
        "totalCount": total_count,
        "pageNo": pageNo,
        "numOfRows": numOfRows,
        "items": items,
        "source": "cache",
    }


async def get_bsn_detail_from_cache(bsn_id: str) -> dict:
    """
    bsn_cache 컬렉션에서 모집공고 상세 조회
    """
    db = get_database()
    collection = db["bsn_cache"]

    doc = await collection.find_one({"bsn_id": bsn_id}, {"_id": 0, "data": 1})
    if doc:
        return doc["data"]
    return {}


# ───────────────────────────────────────────
# 동기화 상태 조회
# ───────────────────────────────────────────

async def get_sync_status() -> dict:
    """
    마지막 동기화 시각과 캐시 건수를 반환
    """
    db = get_database()
    log_col = db["sync_log"]
    jobs_col = db["jobs_cache"]
    bsn_col = db["bsn_cache"]

    last_log = await log_col.find_one(
        {"status": "success"},
        sort=[("synced_at", -1)],
        projection={"_id": 0},
    )

    return {
        "last_synced_at": last_log["synced_at"] if last_log else None,
        "jobs_count": await jobs_col.count_documents({}),
        "bsn_count": await bsn_col.count_documents({}),
    }
