# Senior Job Portal

노인층을 위한 일자리 정보를 한 곳에서 통합 검색하고, 고령자 친화적인 화면으로 제공하는 모바일 기반 일자리 포털 서비스입니다.

## 프로젝트 소개

Senior Job Portal은 여러 기관과 사이트에 흩어져 있는 노인 일자리 정보를 통합하여 제공하는 서비스입니다.

노인 구직자는 지역, 근무 시간, 급여, 업무 유형 등을 기준으로 일자리를 쉽게 검색할 수 있으며, 보호자나 사회복지사도 함께 활용할 수 있도록 단순하고 직관적인 UI를 목표로 합니다.

## 기술 스택

### Frontend

- Language: TypeScript
- Framework: React Native
- 개발 방식: Expo 또는 React Native CLI 확장 가능

### Backend

- Language: Python
- Framework: FastAPI 또는 Flask
- 권장 시작 방식: FastAPI
  - REST API 구현이 간단함
  - Swagger 기반 API 문서 자동 생성 가능
  - 검색/필터 API 구현에 적합함

### Database

- MongoDB
- Python Driver: PyMongo 또는 Motor

## 주요 기능

- 노인 일자리 정보 통합 조회
- 지역별 일자리 검색
- 근무 시간, 급여, 업무 유형별 필터링
- 일자리 상세 정보 확인
- 관심 일자리 저장
- 고령자 친화 UI 제공
  - 큰 글씨
  - 단순한 화면 구성
  - 명확한 버튼
  - 쉬운 검색 흐름
- 관리자용 일자리 등록 및 수정 기능
- MongoDB 기반 일자리 데이터 관리
- 공공데이터 및 외부 일자리 정보 연동 확장 가능

## 프로젝트 구조

```bash
senior-job-portal/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example
│
├── docs/
│   ├── project-overview.md
│   ├── problem-definition.md
│   ├── user-persona.md
│   ├── service-flow.md
│   ├── api-spec.md
│   └── database-schema.md
│
├── frontend/
│   ├── src/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── navigation/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   └── README.md
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routes/
│   │   ├── services/
│   │   ├── models/
│   │   ├── database/
│   │   └── utils/
│   ├── requirements.txt
│   └── README.md
│
├── data/
├── scripts/
├── design/
├── tests/
└── deploy/
```

## 폴더 역할

### frontend

React Native와 TypeScript 기반 모바일 앱 코드가 위치합니다.

- `screens/`: 앱 화면 단위 컴포넌트
- `components/`: 재사용 가능한 UI 컴포넌트
- `navigation/`: 화면 이동 구조
- `services/`: 백엔드 API 호출 함수
- `hooks/`: 커스텀 훅
- `types/`: TypeScript 타입 정의
- `utils/`: 공통 유틸 함수

### backend

Python 기반 API 서버 코드가 위치합니다.

- `main.py`: 서버 진입점
- `routes/`: API 라우터
- `services/`: 비즈니스 로직
- `models/`: 데이터 모델 또는 스키마
- `database/`: MongoDB 연결 관리
- `utils/`: 공통 유틸 함수

### data

외부에서 수집한 원본 데이터와 정제 데이터를 저장합니다.

- `raw/`: 원본 데이터
- `processed/`: 정제된 데이터
- `sample/`: 개발 및 테스트용 샘플 데이터

### scripts

데이터 수집, 정제, MongoDB 적재 스크립트를 저장합니다.

### docs

서비스 기획, API 명세, DB 구조 등 문서 파일을 저장합니다.

## 데이터베이스 구조 예시

### jobs 컬렉션

```json
{
  "_id": "ObjectId",
  "title": "복지관 급식 보조",
  "organization": "OO노인복지관",
  "region": "서울특별시 강북구",
  "workType": "공공형",
  "salary": 300000,
  "workTime": "주 3회, 하루 3시간",
  "description": "복지관 내 급식 보조 업무",
  "requirement": "만 60세 이상",
  "contact": "02-0000-0000",
  "deadline": "2026-12-31",
  "createdAt": "2026-06-01"
}
```

### users 컬렉션

```json
{
  "_id": "ObjectId",
  "name": "홍길동",
  "age": 67,
  "region": "서울특별시 강북구",
  "savedJobs": ["job_id_1", "job_id_2"],
  "createdAt": "2026-06-01"
}
```

## API 예시

```http
GET /api/jobs
GET /api/jobs?region=서울특별시
GET /api/jobs/{job_id}
POST /api/users/{user_id}/saved-jobs
POST /api/admin/jobs
```

## 실행 방법

### 1. 저장소 클론

```bash
git clone https://github.com/your-username/senior-job-portal.git
cd senior-job-portal
```

### 2. 백엔드 실행

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Flask로 변경하여 사용할 경우 `app/main.py`의 FastAPI 서버 구조를 Flask 앱 구조로 바꾸면 됩니다.

### 3. 프론트엔드 실행

```bash
cd frontend
npm install
npx expo start
```

## 환경 변수 예시

```env
MONGODB_URI=mongodb://localhost:27017/senior_job_portal
DATABASE_NAME=senior_job_portal
API_PORT=8000
```

## 핵심 사용자

- 60대 이상 노인 구직자
- 노인복지관 및 시니어클럽 담당자
- 가족 및 보호자
- 사회복지사
- 지자체 일자리 담당자

## 해결하려는 문제

현재 노인 일자리 정보는 공공기관, 복지관, 시니어클럽, 지자체 홈페이지 등 여러 곳에 흩어져 있습니다.

이로 인해 고령자는 자신에게 맞는 일자리를 찾기 어렵고, 보호자나 담당자도 정보를 한 번에 비교하기 어렵습니다.

본 프로젝트는 흩어진 노인 일자리 정보를 통합하고, 고령자도 쉽게 사용할 수 있는 모바일 중심 UI를 제공하여 일자리 접근성을 높이는 것을 목표로 합니다.

## 향후 개발 계획

- 공공데이터 API 연동
- 복지관 및 시니어클럽 채용 정보 크롤링
- 사용자 위치 기반 일자리 추천
- 음성 안내 기능 추가
- 지도 연동
- 관리자 웹 대시보드 구축
- 관심 일자리 알림 기능
- 보호자 공유 기능

## 라이선스

This project is licensed under the MIT License.
