#백앤드에서 사용할 환경 변수를 통합된 백앤드 코드용 변수로 관리하는 파일(변수 통제 유용함)
import os
from dotenv import load_dotenv #.env에서 환경변수 참조

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("DATABASE_NAME")
API_PORT = int(os.getenv("API_PORT"))
