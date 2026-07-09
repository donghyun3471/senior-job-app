import type { Job } from "../data/jobs";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

// 백엔드가 주는 공고 하나의 형식 (100세누리 필드)
type ServerJob = {
  jobId: string;
  recrtTitle: string; // 공고 제목
  oranNm: string; // 기관명
  workPlc: string; // 근무지 (지역 코드, 예: "030340")
  workPlcNm?: string;
  emplymShpNm: string; // 고용형태
  deadline: string; // 접수상태 (예: "접수중")
  frDd: string; // 시작일
  toDd: string; // 마감일
  acptMthd: string; // 접수방법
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
  if (!region) return { sido: "", sigungu: "전체" };
  const parts = region.trim().split(" ");
  return { sido: parts[0] ?? "", sigungu: parts[1] ?? "전체" };
}

// 고용형태 코드 및 제목 기반 한글 변환 헬퍼
function determineEmpType(code: string, title: string): string {
  const cleanTitle = title ? title.toLowerCase() : "";

  // 1. 제목 키워드 매칭 우선 적용
  if (cleanTitle.includes("정규직") || cleanTitle.includes("상용직")) {
    return "정규직";
  }
  if (
    cleanTitle.includes("계약직") ||
    cleanTitle.includes("기간제") ||
    cleanTitle.includes("대체")
  ) {
    return "계약직";
  }
  if (
    cleanTitle.includes("시간제") ||
    cleanTitle.includes("파트타임") ||
    cleanTitle.includes("단시간") ||
    cleanTitle.includes("알바") ||
    cleanTitle.includes("아르바이트") ||
    cleanTitle.includes("시간제일자리")
  ) {
    return "시간제일자리";
  }
  if (cleanTitle.includes("일용") || cleanTitle.includes("일당")) {
    return "일당직";
  }

  // 2. 코드 매핑 맵 백업
  const cleanCode = code ? code.trim().toUpperCase() : "";
  const mapping: Record<string, string> = {
    CM0101: "정규직",
    CM0102: "계약직",
    CM0103: "시간제일자리",
    CM0104: "일당직",
    CM0105: "계약직", // CM0105(기타)의 기본값은 계약직으로 변경
    CM101: "정규직",
    CM102: "계약직",
    CM103: "시간제일자리",
    CM104: "일당직",
    CM105: "계약직", // CM105(기타)의 기본값은 계약직으로 변경
  };

  return mapping[cleanCode] ?? "계약직"; // 최종 기본값도 계약직으로 처리
}

// 백엔드 형식 → 프론트 Job 형식
function toJob(s: ServerJob): Job {
  const { sido, sigungu } = splitRegion(s.workPlcNm || s.workPlc);
  const empTypeKo = determineEmpType(s.emplymShpNm, s.recrtTitle);
  return {
    id: s.jobId,
    title: s.recrtTitle ?? "제목 없음",
    location: `${s.workPlc ?? ""} ${s.oranNm ?? ""}`.trim(),
    sido,
    sigungu,
    pay: s.deadline ?? "", // 접수상태 (예: "접수중", "접수마감")
    workDays: s.acptMthd ?? "", // 접수방법
    ageLimit: "무관",
    empType: empTypeKo,
    description: [
      s.oranNm ? `기관: ${s.oranNm}` : "",
      empTypeKo ? `고용형태: ${empTypeKo}` : "",
      s.frDd && s.toDd ? `접수기간: ${s.frDd} ~ ${s.toDd}` : "",
      s.deadline ? `접수상태: ${s.deadline}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
    sourceUrl: `https://m.work24.go.kr/wk/a/b/1500/empDetailAuthView.do?infoTypeGroup=tb_workinfoworknet&wantedAuthNo=${s.jobId}&infoTypeCd=WORKNET`,
  };
}

let authToken: string | null = null;
let loggedInUser: {
  username: string;
  name: string;
  age?: number;
  region?: string;
} | null = null;

export function setStoredToken(token: string, user: any) {
  authToken = token;
  loggedInUser = user;
}

export function clearStoredToken() {
  authToken = null;
  loggedInUser = null;
}

export function getAuthToken() {
  return authToken;
}

export function getLoggedInUser() {
  return loggedInUser;
}

export function isUserLoggedIn() {
  return authToken !== null;
}

export function getUserId() {
  return loggedInUser?.username ?? "user_default_senior";
}

function getHeaders(extraHeaders: Record<string, string> = {}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };
  if (authToken) {
    headers["Authorization"] = `Bearer ${authToken}`;
  }
  return headers;
}

async function fetchWithTimeoutAndRetry(
  url: string,
  options: RequestInit = {},
  retries = 3,
  timeoutMs = 15000,
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(id);

    if (!res.ok && res.status >= 500 && retries > 0) {
      console.warn(
        `[Network] API failed with status ${res.status}. Retrying... (${retries} left)`,
      );
      return fetchWithTimeoutAndRetry(url, options, retries - 1, timeoutMs);
    }
    return res;
  } catch (err: any) {
    clearTimeout(id);
    if (retries > 0) {
      console.warn(
        `[Network] API error: ${err.message ?? err}. Retrying... (${retries} left)`,
      );
      return fetchWithTimeoutAndRetry(url, options, retries - 1, timeoutMs);
    }
    throw err;
  }
}

export type FetchJobsParams = {
  pageNo?: number;
  numOfRows?: number;
  keyword?: string;
  sido?: string;
  sigungu?: string;
};

// 목록 조회 (서버 사이드 필터 및 페이지네이션 연동)
export async function fetchJobs(
  params: FetchJobsParams = {},
): Promise<{ items: Job[]; totalCount: number }> {
  const { pageNo = 1, numOfRows = 10, keyword, sido, sigungu } = params;
  let url = `${API_BASE_URL}/api/jobs/?pageNo=${pageNo}&numOfRows=${numOfRows}`;
  console.log("[DEBUG] Requesting URL:", url);

  if (keyword) {
    url += `&title=${encodeURIComponent(keyword)}`;
  }

  let workPlace = "";
  if (sido && sido !== "전체") {
    workPlace = sido;
    if (sigungu && sigungu !== "전체") {
      workPlace += ` ${sigungu}`;
    }
  }

  if (workPlace) {
    url += `&region=${encodeURIComponent(workPlace)}`;
  }

  const res = await fetchWithTimeoutAndRetry(url);
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data: ServerResponse = await res.json();

  // 즐겨찾기 목록을 비동기로 가져와서 저장 여부 표시
  let savedIds: string[] = [];
  const userId = getUserId();
  try {
    const savedRes = await fetchWithTimeoutAndRetry(
      `${API_BASE_URL}/api/users/${userId}/saved-jobs`,
      {
        headers: getHeaders(),
      },
    );
    if (savedRes.ok) {
      const savedData = await savedRes.json();
      savedIds = savedData.items.map((item: any) => item.job_id);
    }
  } catch (e) {
    // 오프라인이거나 에러 발생 시 로그 생략하고 무시
  }

  const items = data.items.map((s) => {
    const job = toJob(s);
    job.isSaved = savedIds.includes(job.id);
    return job;
  });

  return {
    items,
    totalCount: data.totalCount,
  };
}

// 상세 조회
export async function fetchJobById(id: string): Promise<Job> {
  const res = await fetchWithTimeoutAndRetry(`${API_BASE_URL}/api/jobs/${id}/`);
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data: ServerJob = await res.json();

  const job = toJob(data);

  // 즐겨찾기 상태 조회 연동
  const userId = getUserId();
  try {
    const savedRes = await fetchWithTimeoutAndRetry(
      `${API_BASE_URL}/api/users/${userId}/saved-jobs`,
      {
        headers: getHeaders(),
      },
    );
    if (savedRes.ok) {
      const savedData = await savedRes.json();
      job.isSaved = savedData.items.some((item: any) => item.job_id === job.id);
    }
  } catch (e) {
    // 무시
  }

  return job;
}

// 즐겨찾기 목록 조회 (인증 토큰 헤더 적용 및 오프라인 캐시 폴백)
export async function fetchSavedJobs(): Promise<Job[]> {
  const userId = getUserId();
  try {
    const res = await fetchWithTimeoutAndRetry(
      `${API_BASE_URL}/api/users/${userId}/saved-jobs`,
      {
        headers: getHeaders(),
      },
    );
    if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
    const data = await res.json();

    // 로컬 스토리지 캐시 동기화
    try {
      const AsyncStorage =
        require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.setItem(
        `cached_saved_jobs_${userId}`,
        JSON.stringify(data.items),
      );
    } catch (e) {
      // 무시
    }

    return mapServerSavedJobs(data.items);
  } catch (err) {
    // 오프라인 폴백 검사
    try {
      const AsyncStorage =
        require("@react-native-async-storage/async-storage").default;
      const cached = await AsyncStorage.getItem(`cached_saved_jobs_${userId}`);
      if (cached) {
        const items = JSON.parse(cached);
        const jobList = mapServerSavedJobs(items);
        (jobList as any).isOfflineData = true;
        return jobList;
      }
    } catch (e) {
      // 무시
    }
    throw err;
  }
}

function mapServerSavedJobs(items: any[]): Job[] {
  return items.map((item: any) => {
    if (item.job_data && item.job_data.title) {
      return {
        ...item.job_data,
        isSaved: true,
      };
    }
    return {
      id: item.job_id,
      title: "불러올 수 없는 공고",
      location: "",
      sido: "",
      sigungu: "",
      pay: "",
      workDays: "",
      ageLimit: "무관",
      description: "",
      sourceUrl: "",
      isSaved: true,
    };
  });
}

// 즐겨찾기 저장 (인증 토큰 헤더 적용)
export async function saveJob(
  job: Job,
  source: "senuri" | "bsn" = "senuri",
): Promise<boolean> {
  const userId = getUserId();
  const res = await fetchWithTimeoutAndRetry(
    `${API_BASE_URL}/api/users/${userId}/saved-jobs`,
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        job_id: job.id,
        source,
        job_data: job,
      }),
    },
  );
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data = await res.json();
  return data.saved || data.already_exists;
}

// 즐겨찾기 삭제 (인증 토큰 헤더 적용)
export async function deleteSavedJob(jobId: string): Promise<boolean> {
  const userId = getUserId();
  const res = await fetchWithTimeoutAndRetry(
    `${API_BASE_URL}/api/users/${userId}/saved-jobs/${jobId}`,
    {
      method: "DELETE",
      headers: getHeaders(),
    },
  );
  if (!res.ok) throw new Error(`서버 오류: ${res.status}`);
  const data = await res.json();
  return data.deleted;
}

// ==============================================================================
// 회원 로그인 및 가입 연동 API
// ==============================================================================

// 회원가입
export async function register(params: {
  username: string;
  password: string;
  name: string;
  age?: number;
  region?: string;
}): Promise<boolean> {
  const res = await fetchWithTimeoutAndRetry(
    `${API_BASE_URL}/api/auth/register`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    },
  );
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail ?? "회원가입에 실패했습니다.");
  }
  return true;
}

// 로그인
export async function login(username: string, password: string): Promise<any> {
  const res = await fetchWithTimeoutAndRetry(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail ?? "로그인에 실패했습니다.");
  }
  const data = await res.json();
  return data;
}

// 로그아웃
export function logout() {
  clearStoredToken();
}
