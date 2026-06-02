# backend/app/database/mongodb.py
# 몽고디비에 실제 연결을 실행하는 코드
from pymongo import MongoClient
from app.config import MONGODB_URI, DATABASE_NAME

client = MongoClient(MONGODB_URI)  #db서버 연결 객체(client) 생성
db = client[DATABASE_NAME] #생성된 서버연결 객체에서 데이터베이스 선택하여 db객체 생성

def get_database():
    return db