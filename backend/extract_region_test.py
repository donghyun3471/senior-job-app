import xml.etree.ElementTree as ET
import re

# 1. 지역코드 API 데이터에서 시도/시군구 텍스트 사전 구축
tree = ET.parse(r"C:\Users\User\senior-job-app-git\data\raw\area_codes.xml")
root = tree.getroot()
items = root.find("body").find("items").findall("item")

# 시군구명 -> 시도명 매핑 사전
sigungu_to_sido = {}
for item in items:
    sido = item.findtext("contRegnStr1Name")
    sigungu = item.findtext("contRegnStr2Name")
    if sido and sigungu and sigungu not in ("직속",):
        # 이미 있는 시군구명은 덮어쓰지 않음 (중복 방지, 첫 매칭 유지)
        if sigungu not in sigungu_to_sido:
            sigungu_to_sido[sigungu] = sido

print(f"시군구 사전 크기: {len(sigungu_to_sido)}")

# 2. 시군구명 길이 긴 순으로 정렬 (긴 이름부터 매칭해야 오매칭 방지, 예: '성남시' vs '남시')
sigungu_names_sorted = sorted(sigungu_to_sido.keys(), key=len, reverse=True)

def extract_region_from_text(text: str):
    """기관명 등 텍스트에서 지역명을 추출"""
    if not text:
        return None
    for sigungu in sigungu_names_sorted:
        if sigungu in text:
            sido = sigungu_to_sido[sigungu]
            return f"{sido} {sigungu}"
    return None

# 3. 테스트: 아까 workPlcNm이 None이었던 기관명들로 검증
test_names = [
    "전남광주 무안군",  # oranNm 아님, workPlcNm 예시였음 (참고용)
    "남원시장애인종합복지관",
    "태백장애인종합복지관",
    "에스오케이열린서비스 주식회사",
    "주식회사에코그린티엠",
    "미진기업(주)",
]

print("\n=== 추출 테스트 ===")
for name in test_names:
    result = extract_region_from_text(name)
    print(f"{name} → {result}")