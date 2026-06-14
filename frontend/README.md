# Frontend

React Native + TypeScript 기반 모바일 앱입니다.
100세누리 공공 API의 노인 일자리 공고를 받아 고령자 친화적으로 보여줍니다.

## 실행 방법

npm install
npx expo start

`.env` 파일에 백엔드 주소 설정이 필요합니다.

EXPO_PUBLIC_API_BASE_URL=http://(백엔드주소):8000

## 주요 기능

- **공고 목록 조회**: 백엔드(`/api/jobs`)에서 채용공고를 받아 카드 형태로 표시
- **키워드 검색**: 직종·지역명으로 공고 검색
- **지역 필터**: 17개 시/도 → 시/군/구 2단계 선택. 평소엔 접혀 있고, 선택하면 "지역: 경기 성남시" 요약으로 표시
- **공고 상세 / 지원 연결**: 공고를 누르면 상세 화면으로 이동, 워크넷 모바일 페이지로 지원 연결
- **당겨서 새로고침**: 목록을 아래로 당기면 최신 공고 갱신
- **고령자 친화 UI**: 큰 글씨, 큰 버튼, 단순한 화면 구성

## 화면 구성

- **HomeScreen**: 공고 목록, 키워드 검색, 지역 필터, 새로고침
- **JobDetailScreen**: 공고 상세 정보, 워크넷 지원 페이지 연결

## 폴더 구조

- `src/screens/` — 화면 컴포넌트 (HomeScreen, JobDetailScreen)
- `src/navigation/` — 화면 전환 구조 (AppNavigator)
- `src/services/api.ts` — 백엔드 API 연동 및 데이터 변환
- `src/data/jobs.ts` — 지역 데이터(17개 시/도 시군구), 타입 정의
