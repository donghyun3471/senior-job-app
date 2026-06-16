"""
공통 XML 파싱 유틸리티
"""
import xml.etree.ElementTree as ET


def xml_to_dict(element: ET.Element) -> dict:
    """XML Element를 단일 depth dict로 변환"""
    return {child.tag: child.text for child in element}
