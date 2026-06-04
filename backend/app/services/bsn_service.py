"""
자립형일자리 사업모집공고 API 서비스 (JobBsnInfoService)
엔드포인트:
  - GET /getJobBsnRecruitList : 모집공고 목록 조회
  - GET /getJobBsnRecruitInfo : 모집공고 상세 조회
데이터 포맷: XML → dict 파싱
"""

import httpx
import xml.etree.ElementTree as ET
from app.config import SENURI_API_KEY, SENURI_BSN_API_URL


def _xml_to_dict(element: ET.Element) -> dict:
    """XML Element를 dict로 변환하는 내부 헬퍼"""
    result = {}
    for child in element:
        result[child.tag] = child.text
    return result


async def fetch_bsn_recruit_list(
    pageNo: int = 1,
    numOfRows: int = 10,
    **kwargs,
) -> dict:
    """
    자립형일자리 사업모집공고 목록 조회
    
    Args:
        pageNo    : 페이지 번호 (기본 1)
        numOfRows : 페이지당 결과 수 (기본 10)
        **kwargs  : API에서 지원하는 추가 검색 조건 (지역코드 등)
    
    Returns:
        {
          "totalCount": int,
          "pageNo": int,
          "numOfRows": int,
          "items": [ { 모집공고 필드들 } ]
        }
    """
    params = {
        "serviceKey": SENURI_API_KEY,
        "pageNo": pageNo,
        "numOfRows": numOfRows,
        **kwargs,
    }

    url = f"{SENURI_BSN_API_URL}/getJobBsnRecruitList"

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url, params=params)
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


async def fetch_bsn_recruit_info(bsnId: str) -> dict:
    """
    자립형일자리 사업모집공고 상세 조회
    
    Args:
        bsnId : 사업모집공고 ID
    
    Returns:
        모집공고 상세 정보 dict
    """
    params = {
        "serviceKey": SENURI_API_KEY,
        "bsnId": bsnId,
    }

    url = f"{SENURI_BSN_API_URL}/getJobBsnRecruitInfo"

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
