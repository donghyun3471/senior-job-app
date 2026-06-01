from fastapi import APIRouter

router = APIRouter()

@router.post("/jobs")
def create_job():
    return {"message": "Job created"}
