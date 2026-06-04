# 백앤드에서 사용할 환경 변수를 통합된 백앤드 코드용 변수로 관리하는 파일(변수 통제 유용함)
import os
from dotenv import load_dotenv  # .env에서 환경변수 참조

load_dotenv()

# ----- 서버 -----
MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME")
API_PORT = int(os.getenv("API_PORT", "8000"))
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:8081")
APP_ENV = os.getenv("APP_ENV", "development")

# ----- 공공데이터 API (한국노인인력개발원) -----
SENURI_API_KEY = os.getenv("SENURI_API_KEY")          # 두 API 공통 인증키

# API 1: 100세누리 구인정보 (채용공고 목록/상세)
SENURI_JOB_API_URL = os.getenv("SENURI_JOB_API_URL")  # /getJobList, /getJobInfo

# API 2: 자립형일자리 사업모집공고 (모집공고 목록/상세)
SENURI_BSN_API_URL = os.getenv("SENURI_BSN_API_URL")  # /getJobBsnRecruitList, /getJobBsnRecruitInfo
