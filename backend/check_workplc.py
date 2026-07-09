import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import MONGODB_URI, DATABASE_NAME

async def main():
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[DATABASE_NAME]
    collection = db["jobs_cache"]

    # 서로 다른 workPlc 값 30개 정도 뽑아보기
    cursor = collection.find(
        {"data.workPlc": {"$exists": True}},
        {"_id": 0, "data.workPlc": 1, "data.workPlcNm": 1, "data.oranNm": 1}
    ).limit(30)

    async for doc in cursor:
        d = doc.get("data", {})
        print(f"workPlc={d.get('workPlc')} | workPlcNm={d.get('workPlcNm')} | 기관={d.get('oranNm')}")

    client.close()

asyncio.run(main())