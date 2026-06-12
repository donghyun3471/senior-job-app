"""
100세누리 구인정보 API 서비스 (SenuriService)
엔드포인트:
  - GET /getJobList   : 채용공고 목록 검색
  - GET /getJobInfo   : 채용공고 상세 조회
데이터 포맷: XML → dict 파싱
"""

import httpx
import xml.etree.ElementTree as ET
from app.config import SENURI_API_KEY, SENURI_JOB_API_URL


def _xml_to_dict(element: ET.Element) -> dict:
    """XML Element를 dict로 변환하는 내부 헬퍼"""
    result = {}
    for child in element:
        result[child.tag] = child.text
    return result


async def fetch_job_list(
    pageNo: int = 1,
    numOfRows: int = 10,
    title: str = None,
    empType: str = None,
    workPlace: str = None,
) -> dict:
    """
    100세누리 채용공고 목록 조회
    
    Args:
        pageNo     : 페이지 번호 (기본 1)
        numOfRows  : 페이지당 결과 수 (기본 10)
        title      : 채용공고 제목 검색어
        empType    : 고용형태 코드
        workPlace  : 근무지 (지역명)
    
    Returns:
        {
          "totalCount": int,
          "pageNo": int,
          "numOfRows": int,
          "items": [ { 채용공고 필드들 } ]
        }
    """
    params = {
        "serviceKey": SENURI_API_KEY,
        "pageNo": pageNo,
        "numOfRows": numOfRows,
    }
    if title:
        params["title"] = title
    if empType:
        params["empType"] = empType
    if workPlace:
        params["workPlace"] = workPlace

    url = f"{SENURI_JOB_API_URL}/getJobList"

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = client.get(url, params=params)
        response.raise_for_status()

    root = ET.fromstring(response.text)
    body = root.find("body")

    total_count = int(body.findtext("totalCount") or 0)
    items_el = body.find("items")
    items = []
    if items_el is not None:
        for item in items_el.findall("item"):
            items.append(_xml_to_dict(item))

    return {
        "totalCount": total_count,
        "pageNo": pageNo,
        "numOfRows": numOfRows,
        "items": items,
    }


async def fetch_job_info(recrtPblntSn: str) -> dict:
    """
    100세누리 채용공고 상세 조회
    
    Args:
        recrtPblntSn : 채용공고 ID
    
    Returns:
        채용공고 상세 정보 dict
    """
    params = {
        "serviceKey": SENURI_API_KEY,
        "recrtPblntSn": recrtPblntSn,
    }

    url = f"{SENURI_JOB_API_URL}/getJobInfo"

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url, params=params)
        response.raise_for_status()

    root = ET.fromstring(response.text)
    body = root.find("body")
    items_el = body.find("items")

    if items_el is None or len(list(items_el)) == 0:
        return {}

    item = items_el.find("item")
    return _xml_to_dict(item)
