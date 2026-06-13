// 공고 하나의 형식 (프론트 화면이 쓰는 모양)
export type Job = {
  id: string;
  title: string;
  location: string;
  sido: string;
  sigungu: string;
  pay: string;
  workDays: string;
  ageLimit: string;
  description: string;
  sourceUrl: string;
};

// 17개 시/도 (지역 필터용)
export const SIDO_LIST = [
  '전체', '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종',
  '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주',
];

// 시/도별 세부 지역
export const SIGUNGU_MAP: Record<string, string[]> = {
  서울: ['전체', '강북구', '강남구', '노원구', '관악구', '송파구'],
  대구: ['전체', '중구', '동구', '수성구', '달서구'],
  경북: ['전체', '경산시', '포항시', '구미시', '안동시'],
};