"""
일별 공공 API 동기화 스케줄러
- 서버 시작 시 즉시 1회 동기화 실행
- 이후 매일 새벽 2시(KST)에 자동 동기화
- 전체 페이지를 순회하여 jobs_cache / bsn_cache 컬렉션에 upsert
"""

import math
import logging
from datetime import datetime, timezone, timedelta

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from app.services.job_service import fetch_job_list
from app.services.bsn_service import fetch_bsn_recruit_list
from app.database.mongodb import get_database

logger = logging.getLogger(__name__)

# KST = UTC+9
KST = timezone(timedelta(hours=9))

# 전역 스케줄러 인스턴스
scheduler = AsyncIOScheduler(timezone="Asia/Seoul")

# 공공 API 페이지당 최대 수집 건수
PAGE_SIZE = 100

# 채용공고 ID 필드명 우선순위 (실제 응답 확인 후 첫 번째 필드명으로 고정 가능)
_JOB_ID_FIELDS = ("recrtPblntSn", "jobId")
_BSN_ID_FIELDS = ("bsnId",)


def _extract_job_id(item: dict) -> str:
    """채용공고 아이템에서 ID를 추출. 없으면 빈 문자열 반환."""
    for field in _JOB_ID_FIELDS:
        val = item.get(field)
        if val:
            return str(val)
    logger.warning(f"[sync_jobs] job_id 필드를 찾을 수 없음: {list(item.keys())}")
    return ""


def _extract_bsn_id(item: dict) -> str:
    """모집공고 아이템에서 ID를 추출. 없으면 빈 문자열 반환."""
    for field in _BSN_ID_FIELDS:
        val = item.get(field)
        if val:
            return str(val)
    # bsnId가 없는 경우 projNo + projYear 조합으로 고유 식별자 생성
    proj_no = item.get("projNo")
    proj_year = item.get("projYear")
    if proj_no and proj_year:
        return f"{proj_year}_{proj_no}"
    logger.warning(f"[sync_bsn] bsn_id 필드를 찾을 수 없음: {list(item.keys())}")
    return ""


# ───────────────────────────────────────────
# 동기화 함수
# ───────────────────────────────────────────

async def sync_jobs() -> int:
    """
    SenuriService 채용공고 전체 수집 → jobs_cache에 upsert
    Returns: 저장된 총 건수
    """
    db = get_database()
    collection = db["jobs_cache"]
    synced_at = datetime.now(KST)

    # 첫 페이지로 totalCount 확인
    first_page = await fetch_job_list(pageNo=1, numOfRows=PAGE_SIZE)
    total_count = first_page.get("totalCount", 0)

    if total_count == 0:
        logger.warning("[sync_jobs] 수집된 채용공고 없음")
        return 0

    total_pages = math.ceil(total_count / PAGE_SIZE)
    logger.info(f"[sync_jobs] 총 {total_count}건 ({total_pages}페이지) 수집 시작")

    saved = 0
    for page in range(1, total_pages + 1):
        # 첫 페이지는 이미 수집했으므로 재사용
        data = first_page if page == 1 else await fetch_job_list(pageNo=page, numOfRows=PAGE_SIZE)
        for item in data.get("items", []):
            job_id = _extract_job_id(item)
            if not job_id:
                continue
            await collection.update_one(
                {"job_id": job_id},
                {"$set": {
                    "job_id": job_id,
                    "source": "senuri",
                    "synced_at": synced_at,   # datetime 객체로 저장 (MongoDB Date 타입)
                    "data": item,
                }},
                upsert=True,
            )
            saved += 1

    logger.info(f"[sync_jobs] 완료: {saved}건 저장")
    return saved


async def sync_bsn() -> int:
    """
    JobBsnInfoService 자립형일자리 모집공고 전체 수집 → bsn_cache에 upsert
    Returns: 저장된 총 건수
    """
    db = get_database()
    collection = db["bsn_cache"]
    synced_at = datetime.now(KST)

    first_page = await fetch_bsn_recruit_list(pageNo=1, numOfRows=PAGE_SIZE)
    total_count = first_page.get("totalCount", 0)

    if total_count == 0:
        logger.warning("[sync_bsn] 수집된 모집공고 없음")
        return 0

    total_pages = math.ceil(total_count / PAGE_SIZE)
    logger.info(f"[sync_bsn] 총 {total_count}건 ({total_pages}페이지) 수집 시작")

    saved = 0
    for page in range(1, total_pages + 1):
        data = first_page if page == 1 else await fetch_bsn_recruit_list(pageNo=page, numOfRows=PAGE_SIZE)
        for item in data.get("items", []):
            bsn_id = _extract_bsn_id(item)
            if not bsn_id:
                continue
            await collection.update_one(
                {"bsn_id": bsn_id},
                {"$set": {
                    "bsn_id": bsn_id,
                    "source": "bsn",
                    "synced_at": synced_at,   # datetime 객체로 저장
                    "data": item,
                }},
                upsert=True,
            )
            saved += 1

    logger.info(f"[sync_bsn] 완료: {saved}건 저장")
    return saved


async def run_daily_sync():
    """전체 동기화 실행 + sync_log 기록"""
    db = get_database()
    log_col = db["sync_log"]
    synced_at = datetime.now(KST)

    logger.info(f"[Scheduler] 일별 동기화 시작: {synced_at.isoformat()}")

    for sync_fn, sync_type in [(sync_jobs, "jobs"), (sync_bsn, "bsn")]:
        try:
            count = await sync_fn()
            await log_col.insert_one({
                "type": sync_type,
                "synced_at": synced_at,
                "count": count,
                "status": "success",
                "error": None,
            })
        except Exception as e:
            logger.error(f"[{sync_type}] 동기화 실패: {e}")
            await log_col.insert_one({
                "type": sync_type,
                "synced_at": synced_at,
                "count": 0,
                "status": "failed",
                "error": str(e),
            })

    logger.info("[Scheduler] 일별 동기화 완료")


# ───────────────────────────────────────────
# 스케줄러 시작 / 종료
# ───────────────────────────────────────────

def start_scheduler():
    """APScheduler 시작 + 매일 새벽 2시(KST) 동기화 등록"""
    scheduler.add_job(
        run_daily_sync,
        trigger=CronTrigger(hour=2, minute=0, timezone="Asia/Seoul"),
        id="daily_sync",
        replace_existing=True,
    )
    scheduler.start()
    logger.info("[Scheduler] 스케줄러 시작 (매일 02:00 KST 동기화 예약)")


def stop_scheduler():
    """APScheduler 종료"""
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("[Scheduler] 스케줄러 종료")
