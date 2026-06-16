# 백앤드에서 사용할 환경 변수를 통합된 백앤드 코드용 변수로 관리하는 파일(변수 통제 유용함)
import os
import logging
from dotenv import load_dotenv  # .env에서 환경변수 참조

load_dotenv()

logger = logging.getLogger(__name__)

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

# ----- 보안 -----
SECRET_KEY = os.getenv("SECRET_KEY", "")

# ----- 환경변수 검증 -----
_REQUIRED = {
    "MONGODB_URI": MONGODB_URI,
    "DATABASE_NAME": DATABASE_NAME,
    "SENURI_API_KEY": SENURI_API_KEY,
    "SENURI_JOB_API_URL": SENURI_JOB_API_URL,
    "SENURI_BSN_API_URL": SENURI_BSN_API_URL,
}
for _key, _val in _REQUIRED.items():
    if not _val:
        raise EnvironmentError(f"[Config] 필수 환경변수 누락: {_key} (.env 파일을 확인하세요)")

if SECRET_KEY in ("", "your-secret-key-change-this-in-production") and APP_ENV == "production":
    raise EnvironmentError("[Config] 운영 환경에서 SECRET_KEY를 반드시 변경해야 합니다.")
elif SECRET_KEY in ("", "your-secret-key-change-this-in-production"):
    logger.warning("[Config] SECRET_KEY가 기본값입니다. 운영 배포 전 딼드시 변경하세요.")
