# FastAPI 앱 생성
# 진입 라우터 등록
# 기본 테스트 API 작성
# 서버 시작 설정

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.job_routes import router as job_router
from app.routes.user_routes import router as user_router
from app.routes.admin_routes import router as admin_router
from app.routes.bsn_routes import router as bsn_router
from app.config import ALLOWED_ORIGINS

app = FastAPI(title="Senior Job App API")

# CORS 설정: 프론트엔드(React Native/Expo)에서 API 호출 허용
origins = [o.strip() for o in ALLOWED_ORIGINS.split(",") if o.strip()] if ALLOWED_ORIGINS else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,       # .env의 ALLOWED_ORIGINS 값 사용
    allow_credentials=True,
    allow_methods=["*"],         # GET, POST, DELETE 등 전체 허용
    allow_headers=["*"],
)

app.include_router(job_router, prefix="/api/jobs", tags=["jobs"])
app.include_router(user_router, prefix="/api/users", tags=["users"])
app.include_router(admin_router, prefix="/api/admin", tags=["admin"])
app.include_router(bsn_router, prefix="/api/bsn", tags=["bsn"])


@app.get("/")
def health_check():
    return {"message": "Senior Job App API is running"}
