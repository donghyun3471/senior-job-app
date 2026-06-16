# Backend

Python + FastAPI 기반 API 서버입니다.
database: 서버용 DB 생성, 연결
routes: 구현된 기능 호출
schemas: 데이터 타입 및 구조 정의
services: 기능 구현(함수 단위)
DTO(미구현): 데이터 전송 범위 지정(service에서 참고하여 사용), 필요한 데이터만 구조화, 민감한 데이터 제외 등을 가능하게 함

```
bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --reload-exclude=venv
```