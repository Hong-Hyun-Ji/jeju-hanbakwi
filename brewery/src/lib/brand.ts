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
  { id: "history", label: "역사" },
  { id: "overview", label: "회사" },
  { id: "flowers", label: "꽃술" },
  { id: "business", label: "사업" },
  { id: "lineup", label: "제품" },
  { id: "liquors", label: "도감" },
  { id: "craft", label: "기술" },
  { id: "experience", label: "체험" },
  { id: "milestones", label: "연혁" },
  { id: "partner", label: "문의" },
] as const;

// 전통주 도감 구역의 문구. 데이터는 서버(/liquors)에서 받아 옵니다.
export const LIQUOR_COPY = {
  eyebrow: "Collection",
  title: "제주 전통주 도감",
  sampleBadge: "샘플(가상) 데이터",
  lead: "공공데이터에 제주 양조장 목록이 없어 연습용으로 만든 가상의 술 40가지입니다. 양조장 이름 · 도수 · 가격은 실제와 관계없습니다.",
  all: "전체",
  loading: "전통주를 불러오는 중입니다…",
  empty: "이 종류의 술이 아직 없습니다.",
  errorTitle: "전통주를 불러오지 못했습니다.",
  errorHelp: "서버(api)가 켜져 있는지 확인한 뒤 다시 시도해 주세요.",
  retry: "다시 시도",
  pairing: "어울리는 음식",
};
