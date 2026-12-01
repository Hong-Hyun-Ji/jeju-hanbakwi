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
