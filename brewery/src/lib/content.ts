// 각 구역에 들어가는 글과 사진. 화면 코드와 나눠 두어 글만 고칠 때 이 파일만 보면 됩니다.
// 사진은 public/products/ 에 있고, 회사소개서에서 잘라 낸 것입니다.

export const OVERVIEW: [string, string][] = [
  ["회사명", "탐라아라길 농업회사법인(주)"],
  ["브랜드", "탐라아라길 양조장"],
  ["설립", "2026년 4월 28일"],
  ["대표", "장미현"],
  ["소재지", "제주특별자치도 제주시 구좌읍 김녕로8길 16"],
  ["사업 분야", "전통주 제조 · 판매, 양조 체험 · 교육, 협업 · OEM"],
  ["인허가", "주류 제조면허 취득 진행 중"],
  ["주요 제품", "꽃술 3종, 푸드페어링 4종 (제주본초에서 계승)"],
  ["사업자번호", "844-86-03565"],
  ["문의", "1588-9910 · j92cap@naver.com"],
];

export const NAME_PARTS = [
  { word: "탐라", body: "제주의 옛 이름. 섬의 역사와 자연, 문화를 이름에 담았습니다." },
  { word: "아락", body: "전통 증류소주. 고려시대 몽골이 알람빅 증류기를 개성 · 안동 · 제주에 전하며 시작됐습니다." },
  { word: "길", body: "증류주가 처음 뿌리내린 땅 제주에서, 제주 술의 부활로 가는 길을 엽니다." },
];

export const MISSION = {
  title: "증류소주의 원조, 제주 술의 부활을 선도합니다",
  lead: "제주본초에서 쌓은 술과 경험을 이어받아, 역사 · 문화 · 자연이 어우러진 제주의 랜드마크 양조장을 만듭니다.",
  cards: [
    { label: "EYES", title: "눈이 즐거운 술", body: "화사한 색과 제주를 닮은 병 디자인으로 한눈에 반하게 합니다." },
    { label: "NOSE", title: "코가 즐거운 술", body: "제주의 꽃과 약초, 누룩이 만드는 향을 담습니다." },
    { label: "PALATE", title: "입이 즐거운 술", body: "좋은 물과 좋은 재료로 부드러운 목넘김을 만듭니다." },
  ],
};

export type FlowerTone = "pink" | "yellow" | "green";

export const FLOWERS: { id: string; name: string; tone: FlowerTone; image: string; season: string; story: string }[] = [
  {
    id: "camellia",
    name: "동백꽃, 제주",
    tone: "pink",
    image: "/products/camellia.jpg",
    season: "겨울에 피는 꽃",
    story: "찬 바람 속에 피어 꽃송이째 떨어지는 동백. 마을 돌담과 숲길의 분홍빛을 병에 담았습니다.",
  },
  {
    id: "canola",
    name: "유채꽃, 제주",
    tone: "yellow",
    image: "/products/canola.jpg",
    season: "봄에 피는 꽃",
    story: "봄이면 오름 아래 밭과 해안 길을 노랗게 덮는 유채. 밝고 화사한 제주의 봄을 담았습니다.",
  },
  {
    id: "buckwheat",
    name: "메밀꽃, 제주",
    tone: "green",
    image: "/products/buckwheat.jpg",
    season: "한 해 두 번 피는 꽃",
    story: "제주는 메밀을 한 해에 두 번 가꿉니다. 초록 잎 사이 하얀 메밀꽃처럼 맑고 깨끗한 술입니다.",
  },
];

export const BUSINESS = [
  { title: "전통주 브랜드", body: "꽃술 · 푸드페어링 발효주에서 보리 증류주, 미니어처까지 제주를 담은 술을 만듭니다." },
  { title: "체험 · 교육", body: "찾아가는 양조장, 1일 양조 클래스, 오크통 보관, 양조 아카데미를 운영합니다." },
  { title: "협업 · OEM", body: "콘텐츠 · 예술 콜라보와 전국 관광지 기념주를 기획하고 생산합니다." },
  { title: "특판 · 선물", body: "기관 · 기업 선물세트, 국가 행사 만찬주 등 의미 있는 선물을 제안합니다." },
];

export const LINEUP = [
  { badge: "제주본초 계승", soon: false, title: "꽃술 3종", body: "동백꽃 · 유채꽃 · 메밀꽃 제주. 한 잔에 세 번의 감동.", image: "/products/lineup-flower.jpg" },
  { badge: "제주본초 계승", soon: false, title: "푸드페어링 4종", body: "흑돈주 · 어우야 · 주작 · 바다유. 제주 음식과 짝을 이룹니다.", image: "/products/lineup-pairing.jpg" },
  { badge: "출시 예정", soon: true, title: "제주별밤", body: "35도 보리 증류소주. 병 속에 제주의 별밤을 담았습니다.", image: "/products/lineup-starnight.jpg" },
  { badge: "출시 예정", soon: true, title: "영주10경", body: "제주 절경 10곳과 10대 약초를 담은 미니어처.", image: "/products/lineup-yeongju.jpg" },
];

export const CRAFT = [
  { step: "발효", title: "붉은누룩 발효", body: "누룩과 포도당으로 발효해 독특한 맛과 향을 내고 공정을 줄입니다.", image: "/products/craft-nuruk.jpg" },
  { step: "증류", title: "제주 5색 보리 증류", body: "청 · 황 · 적 · 흑 · 백 다섯 보리를 상압 · 감압으로 증류해 블렌딩합니다.", image: "/products/craft-barley.jpg" },
  { step: "숙성", title: "옹기 × 오크스틱 숙성", body: "전통 옹기에 국내산 오크스틱을 더해 한국형 위스키를 숙성합니다.", image: "/products/craft-onggi.jpg" },
];

export const EXPERIENCE: [string, string][] = [
  ["클래스", "진 · 소주 · 숙성위스키 1일 양조 체험"],
  ["스토리지", "나만의 술을 오크통에 숙성 · 보관"],
  ["딜리버리", "원하는 날짜 · 장소로, 술 도슨트 동행"],
  ["아카데미", "전통주 양조 인력 양성 과정"],
  ["공간", "바틀샵 · 기념품샵 · 캐주얼바"],
];

export const MILESTONES = [
  { year: "2017", done: true, title: "제주본초 첫 출시", body: "이전 사업자 제주본초에서 푸드페어링 전통주 판매 시작" },
  { year: "2019", done: true, title: "꽃술 출시", body: "제주본초에서 동백꽃 · 유채꽃 · 메밀꽃 제주 출시" },
  { year: "2026", done: true, title: "탐라아라길 출범", body: "4월, 제주본초의 유산을 이어 법인 설립. 주류 제조면허 진행 중" },
  { year: "NEXT", done: false, title: "증류주 라인", body: "제주별밤 · 위국헌신, 신규 양조장" },
  { year: "NEXT", done: false, title: "찾아가는 양조장", body: "체험 · 아카데미, 지역 랜드마크" },
];

export const PARTNER_FIELDS = ["유통", "콜라보", "OEM", "기관 선물", "체험 관광"];
