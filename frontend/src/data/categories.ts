// 직종 카테고리 정의
export type Category = {
  id: string;
  label: string; // 화면에 보일 이름
  icon: string; // 이모지 아이콘
  keywords: string[]; // 제목에 이 단어가 있으면 이 카테고리
};

export const JOB_CATEGORIES: Category[] = [
  {
    id: "security",
    label: "경비·보안",
    icon: "🛡️",
    keywords: ["경비", "보안", "안전", "순찰", "방호", "경비원"],
  },
  {
    id: "cleaning",
    label: "미화·청소",
    icon: "🧹",
    keywords: ["미화", "청소", "환경", "방역", "위생", "소독"],
  },
  {
    id: "care",
    label: "돌봄·복지",
    icon: "🤝",
    keywords: [
      "돌봄",
      "요양",
      "복지",
      "간병",
      "보육",
      "급식",
      "도우미",
      "조리",
      "조리사",
      "영양사",
      "간호",
      "병리",
      "의료",
      "보건",
    ],
  },
  {
    id: "office",
    label: "사무·관리",
    icon: "📋",
    keywords: [
      "사무",
      "관리",
      "행정",
      "안내",
      "접수",
      "사서",
      "재무",
      "회계",
      "경리",
      "총무",
      "계약직",
      "운영직",
    ],
  },
  {
    id: "driving",
    label: "운전·배송",
    icon: "🚗",
    keywords: ["운전", "배송", "운반", "택배", "운송", "셔틀", "운전원"],
  },
  { id: "etc", label: "기타", icon: "📌", keywords: [] },
];

// 공고 제목이 어떤 카테고리에 속하는지 판단
export function matchCategory(title: string, categoryId: string): boolean {
  if (categoryId === "etc") {
    // 다른 어떤 카테고리에도 안 걸리면 기타
    return !JOB_CATEGORIES.some(
      (c) => c.id !== "etc" && c.keywords.some((k) => title.includes(k)),
    );
  }
  const cat = JOB_CATEGORIES.find((c) => c.id === categoryId);
  return cat ? cat.keywords.some((k) => title.includes(k)) : true;
}
