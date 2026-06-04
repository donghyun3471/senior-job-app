# backend/app/database/mongodb.py
# Motor(비동기 MongoDB 드라이버)를 사용하여 FastAPI async 라우터와 호환
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import MONGODB_URI, DATABASE_NAME

# Motor 클라이언트: 생성 자체는 동기, 실제 DB 작업은 await로 처리
client = AsyncIOMotorClient(MONGODB_URI)
db = client[DATABASE_NAME]

def get_database():
    """DB 객체 반환 — 라우터/서비스에서 import하여 사용"""
    return db