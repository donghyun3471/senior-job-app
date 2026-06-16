# backend/app/database/mongodb.py
# Motor(비동기 MongoDB 드라이버)를 사용하여 FastAPI async 라우터와 호환
import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import MONGODB_URI, DATABASE_NAME

logger = logging.getLogger(__name__)

# Motor 클라이언트: 생성 자체는 동기, 실제 DB 작업은 await로 처리
# serverSelectionTimeoutMS=3000: MongoDB 미실행 시 30초 대기 대신 3초 후 fallback
client = AsyncIOMotorClient(MONGODB_URI, serverSelectionTimeoutMS=3000)
db = client[DATABASE_NAME]


def get_database():
    """DB 객체 반환 — 라우터/서비스에서 import하여 사용"""
    return db


async def ping_db() -> bool:
    """
    MongoDB 연결 상태 확인
    Returns: True(연결됨) / False(연결 실패)
    """
    try:
        await client.admin.command("ping")
        return True
    except Exception as e:
        logger.error(f"[DB] ping 실패: {e}")
        return False


async def ensure_indexes():
    """
    앱 시작 시 필요한 MongoDB 인덱스를 생성합니다.
    이미 존재하는 인덱스는 무시됩니다.
    """
    try:
        # jobs_cache: job_id 유니크 인덱스
        await db["jobs_cache"].create_index("job_id", unique=True, sparse=True)

        # jobs_cache: 지역 및 제목 검색 성능 향상을 위한 인덱스 추가
        await db["jobs_cache"].create_index("data.workPlcNm")
        await db["jobs_cache"].create_index("data.recrtTitle")
        await db["jobs_cache"].create_index("data.emplymShpNm")

        # bsn_cache: bsn_id 유니크 인덱스
        await db["bsn_cache"].create_index("bsn_id", unique=True, sparse=True)

        # saved_jobs: (user_id, job_id) 복합 유니크 인덱스 (중복 저장 방지 DB 레벨 보장)
        await db["saved_jobs"].create_index(
            [("user_id", 1), ("job_id", 1)],
            unique=True,
        )
        # saved_jobs: user_id 단독 인덱스 (목록 조회 성능)
        await db["saved_jobs"].create_index("user_id")

        # sync_log: synced_at 인덱스 (최신 로그 조회 성능)
        await db["sync_log"].create_index("synced_at")

        # users: username 유니크 인덱스 (중복 가입 방지)
        await db["users"].create_index("username", unique=True)

        logger.info("[DB] 인덱스 생성/확인 완료")
    except Exception as e:
        logger.error(f"[DB] 인덱스 생성 실패: {e}")