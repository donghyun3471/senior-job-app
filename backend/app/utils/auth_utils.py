import os
import hmac
import hashlib
import secrets
import json
import base64
import time
import logging
from app.config import SECRET_KEY as CONFIG_SECRET_KEY

logger = logging.getLogger(__name__)

# Secure secret key resolution with ephemeral fallback
def _get_secret_key() -> str:
    from app.config import APP_ENV
    if CONFIG_SECRET_KEY:
        # 개발 환경에서는 코드 수정으로 인한 uvicorn 재기동 시 토큰 만료(401)를 방지하기 위해 기본 시크릿 키도 수용합니다.
        if APP_ENV == "development" or CONFIG_SECRET_KEY != "your-secret-key-change-this-in-production":
            return CONFIG_SECRET_KEY
    logger.warning("[Security] JWT SECRET_KEY가 환경 변수 혹은 설정 파일에 안전하게 세팅되지 않아 휘발성 임시 비밀키를 동적 생성합니다. 멀티 인스턴스 배포 시 세션 검증이 실패할 수 있습니다.")
    return secrets.token_hex(32)

SECRET_KEY = _get_secret_key()


# ==============================================================================
# 비밀번호 일방향 암호화 (PBKDF2-HMAC-SHA256)
# ==============================================================================

# TODO(security): 고령자 사용자 패스워드를 PBKDF2-HMAC-SHA256 단방향 해시 알고리즘과 고유 솔트를 사용하여 안전하게 보관합니다.
def hash_password(password: str, salt: str = None) -> tuple[str, str]:
    """
    비밀번호 일방향 해시 적용
    Args:
        password: 평문 비밀번호
        salt: 해시 솔트 (None인 경우 임의 생성)
    Returns:
        (hashed_password_hex, salt_hex)
    """
    if not salt:
        salt = secrets.token_hex(16)
    
    salt_bytes = bytes.fromhex(salt)
    
    # 100,000번의 반복 회수를 적용하여 해시 강도(KDF) 보강
    hashed = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt_bytes,
        100000
    )
    return hashed.hex(), salt


def verify_password(plain_password: str, hashed_password: str, salt: str) -> bool:
    """
    평문 비밀번호와 해시 비밀번호 대조 검증 (타이밍 공격 방지 위해 compare_digest 사용)
    """
    new_hash, _ = hash_password(plain_password, salt)
    return hmac.compare_digest(new_hash, hashed_password)


# ==============================================================================
# 암호화 기반 무상태 세션 관리 (JWT 규격 서명 토큰)
# ==============================================================================

# TODO(security): 세션 토큰은 HMAC-SHA256 대칭키 서명을 활용하여 위변조가 불가능한 JWT 형태로 생성하고 만료시간(exp)을 검증합니다.
def create_access_token(data: dict, expires_in_seconds: int = 86400) -> str:
    """
    HMAC-SHA256 대칭키 서명을 포함한 JWT 규격 토큰 생성
    """
    payload = data.copy()
    payload["exp"] = int(time.time()) + expires_in_seconds
    
    # JSON 인코딩 및 URL-Safe Base64 직렬화 (패딩 문자 제거)
    payload_bytes = json.dumps(payload).encode("utf-8")
    payload_b64 = base64.urlsafe_b64encode(payload_bytes).decode("utf-8").rstrip("=")
    
    # 비밀키 및 HMAC-SHA256 서명 생성
    signature = hmac.new(
        SECRET_KEY.encode("utf-8"),
        payload_b64.encode("utf-8"),
        hashlib.sha256
    ).digest()
    signature_b64 = base64.urlsafe_b64encode(signature).decode("utf-8").rstrip("=")
    
    return f"{payload_b64}.{signature_b64}"


def verify_access_token(token: str) -> dict | None:
    """
    토큰의 서명 무결성 및 만료 시간 확인
    """
    try:
        parts = token.split(".")
        if len(parts) != 2:
            return None
        payload_b64, signature_b64 = parts[0], parts[1]
        
        # 기대하는 서명 값 재현
        expected_signature = hmac.new(
            SECRET_KEY.encode("utf-8"),
            payload_b64.encode("utf-8"),
            hashlib.sha256
        ).digest()
        expected_signature_b64 = base64.urlsafe_b64encode(expected_signature).decode("utf-8").rstrip("=")
        
        # 서명 불일치 시 거부 (타이밍 공격 차단)
        if not hmac.compare_digest(signature_b64, expected_signature_b64):
            return None
        
        # Base64 패딩 복원 후 디코딩
        pad = len(payload_b64) % 4
        if pad:
            payload_b64 += "=" * (4 - pad)
        
        payload_bytes = base64.urlsafe_b64decode(payload_b64.encode("utf-8"))
        payload = json.loads(payload_bytes.decode("utf-8"))
        
        # 만료 일자(exp) 확인
        if "exp" in payload and payload["exp"] < time.time():
            return None
            
        return payload
    except Exception:
        return None
