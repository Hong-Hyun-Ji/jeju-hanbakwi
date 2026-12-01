// 언어와 상관없는 그림 경로와 색. 글은 lib/dict/ 에 있고, 같은 순서(번째)끼리 짝을 짓습니다.
// 사진은 public/products/ 에 있고, 회사소개서에서 잘라 낸 것입니다.

export type FlowerTone = "pink" | "yellow" | "green";

// 꽃술 3종 (dict.flowers.items 와 같은 순서 · 같은 id)
export const FLOWER_ASSETS: { id: string; tone: FlowerTone; image: string }[] = [
  { id: "camellia", tone: "pink", image: "/products/camellia.jpg" },
  { id: "canola", tone: "yellow", image: "/products/canola.jpg" },
  { id: "buckwheat", tone: "green", image: "/products/buckwheat.jpg" },
];

// 제품 라인업 (dict.lineup.items 와 같은 순서). soon 이면 "출시 예정" 모양으로 그립니다.
export const LINEUP_ASSETS = [
  { soon: false, image: "/products/lineup-flower.jpg" },
  { soon: false, image: "/products/lineup-pairing.jpg" },
  { soon: true, image: "/products/lineup-starnight.jpg" },
  { soon: true, image: "/products/lineup-yeongju.jpg" },
];

// 양조 기술 (dict.craft.items 와 같은 순서)
export const CRAFT_IMAGES = ["/products/craft-nuruk.jpg", "/products/craft-barley.jpg", "/products/craft-onggi.jpg"];

// "찾아가는 양조장" 표의 줄(dict.experience.rows 와 같은 순서) → 체험 프로그램 탭 번호. null 이면 연결할 클래스가 없음.
// 클래스 → 1일 양조 클래스, 스토리지 → 오크통 스토리지, 딜리버리 → 술 도슨트 딜리버리
export const EXPERIENCE_TO_PROGRAM: (number | null)[] = [0, 2, 3, null, null];
