"""
채용공고 관련 Pydantic 스키마 정의

공공 API(SenuriService / JobBsnInfoService) 응답 필드 기반으로 정의.
- SenuriJob: 100세누리 채용공고 단일 아이템
- SenuriJobListResponse: 채용공고 목록 응답
- BsnJob: 자립형일자리 모집공고 단일 아이템
- BsnJobListResponse: 모집공고 목록 응답
- AdminJobCreate: 관리자 공고 직접 등록 요청
"""

from typing import Optional, Any
from pydantic import BaseModel, Field


# ─── 100세누리 채용공고 (SenuriService) ────────────────────────────────────

class SenuriJob(BaseModel):
    """100세누리 채용공고 단일 아이템 (공공 API 응답 필드)"""
    jobId: Optional[str] = None            # 공고 ID
    recrtTitle: Optional[str] = None       # 공고 제목
    oranNm: Optional[str] = None           # 기관명
    workPlcNm: Optional[str] = None        # 근무지
    emplymShpNm: Optional[str] = None      # 고용형태
    frDd: Optional[str] = None             # 접수 시작일
    toDd: Optional[str] = None             # 접수 마감일
    deadline: Optional[str] = None         # 접수상태
    acptMthd: Optional[str] = None         # 접수방법
    recrtPblntSn: Optional[str] = None     # 채용공고 일련번호

    class Config:
        extra = "allow"  # 공공 API 필드 추가 시 에러 없이 수용


class SenuriJobListResponse(BaseModel):
    """채용공고 목록 응답"""
    totalCount: int
    pageNo: int
    numOfRows: int
    items: list[dict[str, Any]]
    source: Optional[str] = "cache"  # "cache" | "api"


# ─── 자립형일자리 모집공고 (JobBsnInfoService) ─────────────────────────────

class BsnJob(BaseModel):
    """자립형일자리 모집공고 단일 아이템 (공공 API 응답 필드)"""
    bsnId: Optional[str] = None            # 사업 ID
    bsnNm: Optional[str] = None            # 사업명
    oranNm: Optional[str] = None           # 운영기관명
    rcrtBgngDt: Optional[str] = None       # 모집 시작일
    rcrtEndDt: Optional[str] = None        # 모집 종료일
    workPlcNm: Optional[str] = None        # 근무지

    class Config:
        extra = "allow"


class BsnJobListResponse(BaseModel):
    """모집공고 목록 응답"""
    totalCount: int
    pageNo: int
    numOfRows: int
    items: list[dict[str, Any]]
    source: Optional[str] = "cache"


# ─── 관리자 공고 직접 등록 ──────────────────────────────────────────────────

class AdminJobCreate(BaseModel):
    """관리자가 직접 등록하는 공고 요청 바디"""
    title: str = Field(..., description="공고 제목")
    organization: str = Field(..., description="기관명")
    region: str = Field(..., description="근무지")
    workType: str = Field(..., description="업무 유형 (공공형, 사회서비스형 등)")
    salary: Optional[int] = Field(None, description="월 급여 (원)")
    workTime: Optional[str] = Field(None, description="근무 시간 (예: 주 3회 하루 3시간)")
    description: Optional[str] = Field(None, description="공고 상세 내용")
    requirement: Optional[str] = Field(None, description="지원 자격 요건")
    contact: Optional[str] = Field(None, description="문의 연락처")
    deadline: Optional[str] = Field(None, description="접수 마감일 (YYYY-MM-DD)")
