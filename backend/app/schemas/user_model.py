"""
사용자 관련 Pydantic 스키마 정의
- User: 사용자 기본 정보
- SaveJobRequest: 관심 일자리 저장 요청
- SavedJobResponse: 관심 일자리 저장 결과 응답
- SavedJobItem: 관심 일자리 목록 단일 아이템
- SavedJobListResponse: 관심 일자리 목록 응답
"""

from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field


class User(BaseModel):
    name: str
    age: Optional[int] = None
    region: Optional[str] = None


class SaveJobRequest(BaseModel):
    """관심 일자리 저장 요청 바디"""
    job_id: str = Field(..., description="채용공고 ID")
    source: str = Field(..., description="API 출처 ('senuri' 또는 'bsn')")
    job_data: Optional[dict[str, Any]] = Field(None, description="채용공고 원본 데이터 스냅샷")


class SaveJobResponse(BaseModel):
    """관심 일자리 저장 결과"""
    saved: bool
    already_exists: bool
    job_id: str


class SavedJobItem(BaseModel):
    """관심 일자리 목록 단일 아이템"""
    job_id: str
    source: str
    saved_at: str  # ISO 문자열
    job_data: Optional[dict[str, Any]] = None


class SavedJobListResponse(BaseModel):
    """관심 일자리 목록 응답"""
    user_id: str
    count: int
    items: list[SavedJobItem]


class DeleteJobResponse(BaseModel):
    """관심 일자리 삭제 결과"""
    deleted: bool
    job_id: str
