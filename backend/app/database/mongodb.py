from pymongo import MongoClient
from app.config import MONGODB_URI, DATABASE_NAME

_client = MongoClient(MONGODB_URI)

def get_database():
    return _client[DATABASE_NAME]
