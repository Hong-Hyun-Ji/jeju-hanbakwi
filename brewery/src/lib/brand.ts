// 회사 이름 · 연락처 · 메뉴를 한 곳에 모았습니다. 글을 바꾸려면 여기만 고치세요.
// 내용은 "탐라아라길 양조장 회사소개서(2026)" 를 따랐습니다.

export const BRAND = {
  name: "탐라아라길",
  full: "탐라아라길 양조장",
  company: "탐라아라길 농업회사법인(주)",
  latin: "TAMNA ARAGIL BREWERY",
  heroTitle: ["제주 술의 시작을", "다시 빚습니다"],
  heroSub: "증류소주가 처음 뿌리내린 땅 제주에서, 제주 술의 부활로 가는 길을 엽니다.",
  ceo: "장미현",
  address: "제주특별자치도 제주시 구좌읍 김녕로8길 16",
  phone: "1588-9910",
  email: "j92cap@naver.com",
  notice: "학습용 결과물입니다. 회사소개서를 바탕으로 만들었습니다.",
  drinkingWarning:
    "지나친 음주는 뇌졸중, 기억력 손상이나 치매를 유발합니다. 임신 중 음주는 기형아 출생 위험을 높입니다. 술은 만 19세부터 살 수 있습니다.",
};

// 위 메뉴. id 는 각 구역의 id 와 같아야 눌렀을 때 그 구역으로 갑니다.
export const NAV = [
  { id: "overview", label: "회사" },
  { id: "flowers", label: "꽃술" },
  { id: "business", label: "사업" },
  { id: "lineup", label: "제품" },
  { id: "craft", label: "기술" },
  { id: "experience", label: "체험" },
  { id: "milestones", label: "연혁" },
  { id: "partner", label: "문의" },
] as const;
