from app.database.mongodb import get_database

sample_jobs = [
    {
        "id": "1",
        "title": "복지관 급식 보조",
        "organization": "OO노인복지관",
        "region": "서울특별시 강북구",
        "workType": "공공형",
        "salary": 300000,
        "workTime": "주 3회, 하루 3시간"
    }
]

def get_jobs(region: str | None = None):
    if region:
        return [job for job in sample_jobs if region in job["region"]]
    return sample_jobs

def get_job_by_id(job_id: str):
    return next((job for job in sample_jobs if job["id"] == job_id), None)
