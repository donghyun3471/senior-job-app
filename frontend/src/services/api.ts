import type { Job } from '../data/jobs';

export const API_BASE_URL = 'http://백엔드주소:8000';

// 백엔드가 주는 형식
type ServerJob = {
  id: string;
  title: string;
  organization: string;
  region: string;
  workType: string;
  salary: number;
  workTime: string;
};

// "서울특별시 강북구" → sido: "서울", sigungu: "강북구"
function splitRegion(region: string): { sido: string; sigungu: string } {
  const parts = region.trim().split(' ');
  const rawSido = parts[0] ?? '';
  const sigungu = parts[1] ?? '전체';
  const sidoMap: Record<string, string> = {
    서울특별시: '서울', 부산광역시: '부산', 대구광역시: '대구', 인천광역시: '인천',
    광주광역시: '광주', 대전광역시: '대전', 울산광역시: '울산', 세종특별자치시: '세종',
    경기도: '경기', 강원특별자치도: '강원', 충청북도: '충북', 충청남도: '충남',
    전북특별자치도: '전북', 전라남도: '전남', 경상북도: '경북', 경상남도: '경남',
    제주특별자치도: '제주',
  };
  return { sido: sidoMap[rawSido] ?? rawSido, sigungu };
}

// 숫자 급여 → "월 30만원"
function formatSalary(salary: number): string {
  if (salary >= 10000) {
    return `월 ${Math.floor(salary / 10000)}만원`;
  }
  return `월 ${salary.toLocaleString()}원`;
}

// 백엔드 형식 → 프론트 Job 형식
function toJob(s: ServerJob): Job {
  const { sido, sigungu } = splitRegion(s.region);
  return {
    id: Number(s.id),
    title: s.title,
    location: `${s.region} ${s.organization}`,
    sido,
    sigungu,
    pay: formatSalary(s.salary),
    workDays: s.workTime,
    ageLimit: '무관',
    description: `${s.organization}에서 모집하는 ${s.workType} 일자리입니다.`,
    sourceUrl: 'https://www.work24.go.kr',
  };
}

// 목록
export async function fetchJobs(region?: string): Promise<Job[]> {
  const url = region
    ? `${API_BASE_URL}/api/jobs?region=${encodeURIComponent(region)}`
    : `${API_BASE_URL}/api/jobs`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data: ServerJob[] = await res.json();
  return data.map(toJob);
}

// 상세
export async function fetchJobById(id: number): Promise<Job> {
  const res = await fetch(`${API_BASE_URL}/api/jobs/${id}`);
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data: ServerJob = await res.json();
  return toJob(data);
}