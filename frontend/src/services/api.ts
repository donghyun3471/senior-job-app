import type { Job } from '../data/jobs';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';

// 백엔드가 주는 공고 하나의 형식 (100세누리 필드)
type ServerJob = {
  jobId: string;
  recrtTitle: string;      // 공고 제목
  oranNm: string;          // 기관명
  workPlcNm: string;       // 근무지 (예: "경기 성남시 분당구")
  emplymShpNm: string;     // 고용형태
  deadline: string;        // 접수상태 (예: "접수중")
  frDd: string;            // 시작일
  toDd: string;            // 마감일
  acptMthd: string;        // 접수방법
};

// 백엔드 전체 응답 형식
type ServerResponse = {
  totalCount: number;
  pageNo: number;
  numOfRows: number;
  items: ServerJob[];
};

// "경기 성남시 분당구" → sido: "경기", sigungu: "성남시"
function splitRegion(region: string): { sido: string; sigungu: string } {
  if (!region) return { sido: '', sigungu: '전체' };
  const parts = region.trim().split(' ');
  return { sido: parts[0] ?? '', sigungu: parts[1] ?? '전체' };
}

// 백엔드 형식 → 프론트 Job 형식
function toJob(s: ServerJob): Job {
  const { sido, sigungu } = splitRegion(s.workPlcNm);
  return {
    id: s.jobId,
    title: s.recrtTitle ?? '제목 없음',
    location: `${s.workPlcNm ?? ''} ${s.oranNm ?? ''}`.trim(),
    sido,
    sigungu,
    pay: s.deadline ?? '',          // 고용형태 (목록엔 급여 정보가 없어 임시로 표시)
    workDays: s.acptMthd ?? '',        // 접수방법
    ageLimit: '무관',
    description: `${s.oranNm ?? ''}에서 모집하는 공고입니다. (접수상태: ${s.deadline ?? ''})`,
    sourceUrl: `https://m.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?infoTypeGroup=tb_workinfoworknet&wantedAuthNo=${s.jobId}&infoTypeCd=WORKNET`,
  };
}

// 목록
export async function fetchJobs(region?: string): Promise<Job[]> {
  const base = `${API_BASE_URL}/api/jobs/?numOfRows=100`;
  const url = region ? `${base}&region=${encodeURIComponent(region)}` : base;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data: ServerResponse = await res.json();
  return data.items.map(toJob);
}

// 상세
export async function fetchJobById(id: string): Promise<Job> {
  const res = await fetch(`${API_BASE_URL}/api/jobs/${id}/`);
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data: ServerJob = await res.json();
  return toJob(data);
}