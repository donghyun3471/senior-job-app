"""
FastAPI 앱 진입점 (MongoDB 연동 및 핫리로드 트리거)
- lifespan: 서버 시작 시 로깅 설정 → 인덱스 생성 → 즉시 동기화 → 스케줄러 등록
- CORS 설정
- 라우터 등록
- 헬스체크 (DB 연결 상태 포함)
"""

import asyncio
import logging
import logging.config
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.job_routes import router as job_router
from app.routes.user_routes import router as user_router
from app.routes.admin_routes import router as admin_router
from app.routes.bsn_routes import router as bsn_router
from app.routes.auth_routes import router as auth_router
from app.config import ALLOWED_ORIGINS, APP_ENV
from app.scheduler import start_scheduler, stop_scheduler, run_daily_sync
from app.database.mongodb import ping_db, ensure_indexes


# ─── 로깅 설정 ────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.DEBUG if APP_ENV == "development" else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


# ─── Lifespan ─────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """앱 시작 / 종료 시 실행되는 lifespan 핸들러"""

    # ── 시작 ──
    logger.info(f"[Startup] 환경: {APP_ENV}")

    # 1) MongoDB 인덱스 생성 (백그라운드 — MongoDB 미실행 시에도 서버 듸어야 함)
    asyncio.create_task(ensure_indexes())

    # 2) 스케줄러 등록 (매일 02:00 KST)
    start_scheduler()

    # 3) 서버 시작 시 즉시 동기화 (백그라운드)
    logger.info("[Startup] 초기 데이터 동기화 시작 (백그라운드)")
    asyncio.create_task(run_daily_sync())

    yield  # ── 앱 실행 중 ──

    # ── 종료 ──
    stop_scheduler()
    logger.info("[Shutdown] 서버 종료")


# ─── FastAPI 앱 ───────────────────────────────────────────────────────────────
app = FastAPI(
    title="Senior Job App API",
    description="노인 일자리 통합 검색 서비스 백엔드 API",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS 설정: 프론트엔드(React Native/Expo)에서 API 호출 허용
origins = (
    [o.strip() for o in ALLOWED_ORIGINS.split(",") if o.strip()]
    if ALLOWED_ORIGINS
    else ["*"]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── 라우터 등록 ──────────────────────────────────────────────────────────────
app.include_router(job_router,   prefix="/api/jobs",  tags=["jobs"])
app.include_router(user_router,  prefix="/api/users", tags=["users"])
app.include_router(admin_router, prefix="/api/admin", tags=["admin"])
app.include_router(bsn_router,   prefix="/api/bsn",   tags=["bsn"])
app.include_router(auth_router,  prefix="/api/auth",  tags=["auth"])


# ─── 헬스체크 ─────────────────────────────────────────────────────────────────
@app.get("/", tags=["health"])
async def health_check():
    """서버 및 DB 연결 상태 확인"""
    db_ok = await ping_db()
    return {
        "status": "ok",
        "db": "connected" if db_ok else "disconnected",
        "env": APP_ENV,
    }
