import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Header, status
from pydantic import BaseModel, Field

from app.database.mongodb import get_database
from app.utils.auth_utils import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token,
)

logger = logging.getLogger(__name__)
router = APIRouter(tags=["auth"])


# ==============================================================================
# Pydantic 요청/응답 스키마 정의
# ==============================================================================

class UserRegister(BaseModel):
    username: str = Field(..., min_length=4, description="사용자 아이디 (최소 4자)")
    password: str = Field(..., min_length=8, description="비밀번호 (최소 8자)")
    name: str = Field(..., description="이름")
    age: Optional[int] = Field(None, description="나이")
    region: Optional[str] = Field(None, description="선호 지역")


class UserLogin(BaseModel):
    username: str = Field(..., description="사용자 아이디")
    password: str = Field(..., description="비밀번호")


class UserResponse(BaseModel):
    username: str
    name: str
    age: Optional[int] = None
    region: Optional[str] = None


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ==============================================================================
# 공통 토큰 검증 의존성 함수 (BFF/인가 미들웨어 역할)
# ==============================================================================

async def get_current_user(authorization: str = Header(None)) -> dict:
    """
    HTTP Authorization 헤더에서 Bearer 토큰을 추출하고 검증하여 현재 유저 정보를 반환합니다.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="로그인이 필요합니다.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = authorization.split(" ")[1]
    payload = verify_access_token(token)
    
    if not payload or "sub" not in payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="인증 토큰이 만료되었거나 올바르지 않습니다.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    db = get_database()
    user = await db["users"].find_one({"username": payload["sub"]})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="등록되지 않은 사용자입니다.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


# ==============================================================================
# API 엔드포인트 구현
# ==============================================================================

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(body: UserRegister):
    """
    회원가입 API
    - 아이디 중복 체크
    - 패스워드 최소 길이 검증
    - 안전한 솔트를 통한 일방향 암호화 보관
    """
    db = get_database()
    
    # 1) 아이디 중복 체크
    existing = await db["users"].find_one({"username": body.username})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 존재하는 아이디입니다."
        )
    
    # 2) 비밀번호 일방향 암호화
    password_hash, salt = hash_password(body.password)
    
    # 3) DB 저장
    user_doc = {
        "username": body.username,
        "password_hash": password_hash,
        "salt": salt,
        "name": body.name,
        "age": body.age,
        "region": body.region,
    }
    
    try:
        await db["users"].insert_one(user_doc)
        logger.info(f"[Auth] 회원가입 완료: {body.username}")
        return {"message": "회원가입이 완료되었습니다."}
    except Exception as e:
        logger.error(f"[Auth] 회원가입 DB 처리 실패: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="회원가입 처리 중 오류가 발생했습니다."
        )


@router.post("/login", response_model=LoginResponse)
async def login(body: UserLogin):
    """
    로그인 API
    - 사용자 신원 파악
    - 타이밍 어택 저항 대조 검증
    - 만료기간이 정의된 서명 토큰 발급
    """
    db = get_database()
    
    user = await db["users"].find_one({"username": body.username})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 올바르지 않습니다."
        )
        
    # 비밀번호 대조 검증
    is_valid = verify_password(body.password, user["password_hash"], user["salt"])
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="아이디 또는 비밀번호가 올바르지 않습니다."
        )
        
    # JWT 형식 서명 토큰 생성 (하루 유효)
    token = create_access_token({"sub": user["username"]})
    
    logger.info(f"[Auth] 로그인 성공: {user['username']}")
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "username": user["username"],
            "name": user["name"],
            "age": user.get("age"),
            "region": user.get("region"),
        }
    }


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """
    현재 로그인된 사용자 프로필 반환
    """
    return {
        "username": current_user["username"],
        "name": current_user["name"],
        "age": current_user.get("age"),
        "region": current_user.get("region"),
    }
