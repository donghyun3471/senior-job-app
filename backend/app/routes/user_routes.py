from fastapi import APIRouter

router = APIRouter()

@router.post("/{user_id}/saved-jobs")
def save_job(user_id: str, job_id: str):
    return {"user_id": user_id, "job_id": job_id, "saved": True}
