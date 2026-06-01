from fastapi import FastAPI
from app.routes.job_routes import router as job_router
from app.routes.user_routes import router as user_router
from app.routes.admin_routes import router as admin_router

app = FastAPI(title="Senior Job Portal API")

app.include_router(job_router, prefix="/api/jobs", tags=["jobs"])
app.include_router(user_router, prefix="/api/users", tags=["users"])
app.include_router(admin_router, prefix="/api/admin", tags=["admin"])

@app.get("/")
def health_check():
    return {"message": "Senior Job Portal API is running"}
