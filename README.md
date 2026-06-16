# Senior Job Portal

노인층을 위한 일자리 정보를 한 곳에서 통합 검색하고, 고령자 친화적인 화면으로 제공하는 모바일 기반 일자리 포털 서비스입니다.

## 프로젝트 소개

Senior Job Portal은 여러 기관과 사이트에 흩어져 있는 노인 일자리 정보를 통합하여 제공하는 서비스입니다.

노인 구직자는 지역, 근무 시간, 급여, 업무 유형 등을 기준으로 일자리를 쉽게 검색할 수 있으며, 보호자나 사회복지사도 함께 활용할 수 있도록 단순하고 직관적인 UI를 목표로 합니다.

## 기술 스택

### Frontend

- Language: TypeScript
- Framework: React Native
- 개발 방식: Expo

### Backend

- Language: Python
- Framework: FastAPI
- DB Driver: Motor (비동기 MongoDB 드라이버)
- HTTP Client: httpx (공공 API 비동기 호출)
- 서버: Uvicorn

### Database

- MongoDB
- Python Driver: Motor (AsyncIOMotorClient)

### 공공 API (상업적 이용 가능 ✅)

| API | 제공기관 | 용도 |
|-----|--------|------|
| 100세누리 구인정보 (SenuriService) | 한국노인인력개발원 | 채용공고 목록/상세 |
| 자립형일자리 모집공고 (JobBsnInfoService) | 한국노인인력개발원 | 자립형 일자리 모집공고 목록/상세 |

## 주요 기능

- 노인 일자리 정보 통합 조회 (공공 API 2종 연동)
- 지역별 일자리 검색
- 근무 시간, 급여, 업무 유형별 필터링
- 일자리 상세 정보 확인
- 관심 일자리 저장 / 조회 / 삭제 (MongoDB)
- 고령자 친화 UI 제공
  - 큰 글씨
  - 단순한 화면 구성
  - 명확한 버튼
  - 쉬운 검색 흐름
- 관리자용 일자리 등록 및 수정 기능

## 프로젝트 구조

```bash
senior-job-portal/
├── README.md
├── LICENSE
├── .gitignore
├── .env.example           # 환경 변수 템플릿 (git 공유용)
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
│   │   ├── main.py            # FastAPI 앱 진입점, CORS 설정
│   │   ├── config.py          # 환경 변수 통합 관리
│   │   ├── database/
│   │   │   └── mongodb.py     # Motor 비동기 MongoDB 연결
│   │   ├── routes/
│   │   │   ├── job_routes.py      # /api/jobs — 100세누리 구인정보
│   │   │   ├── bsn_routes.py      # /api/bsn  — 자립형일자리 모집공고
│   │   │   ├── user_routes.py     # /api/users — 관심 일자리 저장/조회/삭제
│   │   │   └── admin_routes.py    # /api/admin — 관리자 기능
│   │   ├── services/
│   │   │   ├── job_service.py     # 100세누리 API 호출 + XML 파싱
│   │   │   ├── bsn_service.py     # 자립형일자리 API 호출 + XML 파싱
│   │   │   └── user_service.py    # 관심 일자리 비즈니스 로직
│   │   ├── schemas/
│   │   │   ├── job_model.py
│   │   │   └── user_model.py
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

## API 엔드포인트

### 회원 인증 (JWT)
```http
POST /api/auth/register               # 회원가입 (PBKDF2 암호화)
POST /api/auth/login                  # 로그인 (JWT 토큰 발급)
GET  /api/auth/me                     # 내 정보 조회 (토큰 인증 필요)
```

### 채용정보 (100세누리)
```http
GET /api/jobs/                        # 채용공고 목록 (title, empType, workPlace 필터)
GET /api/jobs/{job_id}                # 채용공고 상세
```

### 자립형일자리 모집공고
```http
GET /api/bsn/                         # 모집공고 목록
GET /api/bsn/{bsn_id}                 # 모집공고 상세
```

### 관심 일자리 (인증 토큰 필요)
```http
POST   /api/users/{user_id}/saved-jobs            # 관심 일자리 저장
GET    /api/users/{user_id}/saved-jobs            # 관심 일자리 목록 조회
DELETE /api/users/{user_id}/saved-jobs/{job_id}   # 관심 일자리 삭제
```

### 관리자
```http
POST /api/admin/jobs                  # 일자리 등록
```

## 데이터베이스 구조

### saved_jobs 컬렉션 (관심 일자리)

```json
{
  "_id": "ObjectId",
  "user_id": "user_123",
  "job_id": "KJAX002606020006",
  "source": "senuri",
  "saved_at": "2026-06-04T11:00:00Z",
  "job_data": { "채용공고 원본 데이터 스냅샷" }
}
```

### jobs 컬렉션 (참고용)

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

## 실행 방법

### 1. 저장소 클론

```bash
git clone https://github.com/your-username/senior-job-portal.git
cd senior-job-portal
```

### 2. 환경 변수 설정

```bash
cp .env.example .env
# .env 파일을 열어 발급받은 API 키와 MongoDB URI를 입력
```

### 3. 백엔드 실행

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

서버 실행 후 아래 주소에서 API를 확인할 수 있습니다:

- API 문서 (Swagger): http://localhost:8000/docs
- API 문서 (ReDoc): http://localhost:8000/redoc

### 4. 프론트엔드 실행

```bash
cd frontend
npm install
npx expo start
```

## 환경 변수

`.env.example`을 복사하여 `.env`로 만든 후 값을 채워주세요.

```env
# 공공 API (한국노인인력개발원) - data.go.kr에서 발급
SENURI_API_KEY=your-api-key
SENURI_JOB_API_URL=https://apis.data.go.kr/B552474/SenuriService
SENURI_BSN_API_URL=https://apis.data.go.kr/B552474/JobBsnInfoService

# MongoDB
MONGODB_URI=mongodb://localhost:27017/senior_job_portal
DATABASE_NAME=senior_job_portal

# 서버
API_PORT=8000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081

# 환경 구분
APP_ENV=development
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

- 공공데이터 API 추가 연동
- 사용자 위치 기반 일자리 추천
- 음성 안내 기능 추가
- 지도 연동
- 관리자 웹 대시보드 구축
- 관심 일자리 알림 기능
- 보호자 공유 기능

## 라이선스

This project is licensed under the MIT License.
