#FastAPI 앱 생성
#진입 라우터 등록
#기본 테스트 API 작성
#서버 시작 설정

from fastapi import FastAPI
from app.routes.job_routes import router as job_router
from app.routes.user_routes import router as user_router
from app.routes.admin_routes import router as admin_router

app = FastAPI(title="Senior Job Aap API")

app.include_router(job_router, prefix="/api/jobs", tags=["jobs"])
app.include_router(user_router, prefix="/api/users", tags=["users"])
app.include_router(admin_router, prefix="/api/admin", tags=["admin"])
app.include_router(job_router)

@app.get("/")
def health_check():
    return {"message": "Senior Job app API is running"}
