import os

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/senior_job_portal")
DATABASE_NAME = os.getenv("DATABASE_NAME", "senior_job_portal")
API_PORT = int(os.getenv("API_PORT", "8000"))
