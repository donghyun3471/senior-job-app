export type Job = {
  id: number;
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

// 17개 시/도
export const SIDO_LIST = [
  '전체', '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종',
  '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주',
];

// 시/도별 세부 지역 (가짜 데이터엔 필요한 곳만, 실제론 백엔드가 채워줌)
export const SIGUNGU_MAP: Record<string, string[]> = {
  경북: ['전체', '경산시', '포항시', '구미시', '안동시'],
  대구: ['전체', '중구', '동구', '수성구', '달서구'],
  서울: ['전체', '강남구', '노원구', '관악구', '송파구'],
};

export const JOBS: Job[] = [
  {
    id: 1,
    title: '아파트 경비원',
    location: '경북 경산시 중앙동 그린아파트',
    sido: '경북',
    sigungu: '경산시',
    pay: '월 220만원',
    workDays: '주 5일',
    ageLimit: '무관',
    description: '아파트 출입 관리 및 순찰 업무입니다. 경비 경험이 없어도 교육 후 근무 가능합니다.',
    sourceUrl: 'https://www.work24.go.kr',
  },
  {
    id: 2,
    title: '학교 급식 도우미',
    location: '경북 경산시 정평동 정평초등학교',
    sido: '경북',
    sigungu: '경산시',
    pay: '시급 12,000원',
    workDays: '주 5일 (오전)',
    ageLimit: '만 65세 이하',
    description: '학교 급식실에서 배식과 정리를 돕는 일입니다. 오전 시간대 근무입니다.',
    sourceUrl: 'https://www.work24.go.kr',
  },
  {
    id: 3,
    title: '주차 관리원',
    location: '대구 수성구 공영주차장',
    sido: '대구',
    sigungu: '수성구',
    pay: '월 200만원',
    workDays: '주 6일',
    ageLimit: '무관',
    description: '공영주차장 차량 안내 및 요금 정산 업무입니다.',
    sourceUrl: 'https://www.work24.go.kr',
  },
];