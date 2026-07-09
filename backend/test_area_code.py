import xml.etree.ElementTree as ET

tree = ET.parse(r"C:\Users\User\senior-job-app-git\data\raw\area_codes.xml")
root = tree.getroot()

items = root.find("body").find("items").findall("item")
print(f"총 {len(items)}개 항목")

for item in items[:10]:
    code1 = item.findtext("contRegnStr1Code")
    name1 = item.findtext("contRegnStr1Name")
    code2 = item.findtext("contRegnStr2Code")
    name2 = item.findtext("contRegnStr2Name")
    print(f"{code1} ({name1}) / {code2} ({name2})")

# 실제 workPlc 코드값과 비교
test_code = "030340"
print(f"\n'{test_code}' 코드 매칭 여부 확인:")
found = False
for item in items:
    code2 = item.findtext("contRegnStr2Code")
    if code2 == test_code:
        found = True
        print(f"매칭됨: {item.findtext('contRegnStr2Name')}")
if not found:
    print("매칭되는 코드 없음 - 자릿수/체계가 다름")

# 다양한 매칭 방식 시도
test_code = "030340"
print(f"\n=== '{test_code}' 다른 매칭 방식 시도 ===")

# 1. 앞 4자리로 시/도 코드 매칭 시도 (10자리 코드의 앞부분과 비교)
prefix4 = test_code[:2] + "00000000"
print(f"앞 2자리 + 0 패딩: {prefix4}")
for item in items:
    if item.findtext("contRegnStr1Code") == prefix4:
        print(f"  → 매칭: {item.findtext('contRegnStr1Name')}")

# 2. 실제 workPlc 값들 몇 개 더 확인 (백엔드 캐시에서 직접 조회 필요)