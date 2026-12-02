// 술 빚기 체험(/brew)의 계산. 화면 없이 테스트하려고 따로 뺐습니다.
// 숫자는 "제주 술 이야기" 에서 조사한 값에 맞춘 대략적인 학습용 값입니다(실제 양조와 다름).
//  - 발효 원주: 13~16도 안팎 (오메기술 13 · 15도, 오메기 맑은술 16도)
//  - 고소리 증류: 처음 술(초바디) 45~50도 → 나중 술(후바디) 35도쯤, 모으면 40도 안팎

export type Grain = "rice" | "millet" | "barley";
export type Temp = "cool" | "mild" | "hot";
export type BrewPath = "takju" | "yakju" | "distill";
export type Vessel = "onggi" | "oak" | "none";
export type FermentState = "start" | "bubbling" | "calm" | "sour";

const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

// 온도마다 오를 수 있는 도수(max)와 빠르기(k, 클수록 느림). 더우면 빨리 오르지만 덜 오르고 쉬어 버립니다.
const FERMENT: Record<Temp, { max: number; k: number; sourAfter: number }> = {
  cool: { max: 16, k: 9, sourAfter: 99 },
  mild: { max: 15, k: 5, sourAfter: 24 },
  hot: { max: 12, k: 3, sourAfter: 8 },
};

/** 발효 며칠 뒤의 원주 도수(%). 처음엔 빨리 오르다 점점 느려집니다. */
export function fermentAbv(days: number, temp: Temp): number {
  const { max, k } = FERMENT[temp];
  const d = clamp(days, 0, 60);
  return round1(max * (1 - Math.exp(-d / k)));
}

/** 너무 덥거나 너무 오래 두면 시큼해집니다(초산 발효를 단순하게 흉내 냄). */
export function isSour(days: number, temp: Temp): boolean {
  return days > FERMENT[temp].sourAfter;
}

/** 술독 모습: 막 담금 → 보글보글 → 차분 (또는 시큼). 화면의 거품 양을 정할 때 씁니다. */
export function fermentState(days: number, temp: Temp): FermentState {
  if (isSour(days, temp)) return "sour";
  if (days < 3) return "start";
  if (days < 15) return "bubbling";
  return "calm";
}

/** 탁주: 원주를 체에 거르고 물을 타 마시기 좋게 낮춘 도수. */
export function takjuAbv(baseAbv: number): number {
  return round1(baseAbv * 0.45);
}

/**
 * 고소리 증류: 받은 양의 비율(0~1)에 따른 평균 도수.
 * 처음 방울은 50도에서 끝 방울 20도까지 고르게 내려간다고 보고, 받은 만큼의 평균을 냅니다.
 * 1/3 쯤 받으면 45도, 2/3 쯤이면 40도, 끝까지 받으면 35도.
 */
export function distillAbv(fraction: number): number {
  const f = clamp(fraction, 0.05, 1);
  return round1(50 - 15 * f);
}

/** 지금 떨어지는 방울의 도수 (화면의 "지금 방울" 숫자). */
export function dropAbv(fraction: number): number {
  return round1(50 - 30 * clamp(fraction, 0, 1));
}

/** 받은 양(ml). 술독 하나에서 증류주는 많이 나오지 않습니다. */
export function distillMl(fraction: number): number {
  return Math.round(clamp(fraction, 0, 1) * 500);
}

/** 길을 고른 뒤 최종 도수. 시큼해졌으면 도수가 조금 떨어집니다(알코올이 식초로 바뀜). */
export function finalAbv(path: BrewPath, baseAbv: number, fraction: number, sour: boolean): number {
  const base = sour ? round1(baseAbv * 0.8) : baseAbv;
  if (path === "takju") return takjuAbv(base);
  if (path === "yakju") return base;
  return distillAbv(fraction);
}

/** 도감의 종류 이름(서버 값과 같음). */
export function finalType(path: BrewPath): "탁주" | "약주" | "증류주" {
  return path === "takju" ? "탁주" : path === "yakju" ? "약주" : "증류주";
}

/** 결과와 비슷한 실제 제주 술(도감에 있는 이름). */
export function similarLiquors(grain: Grain, path: BrewPath): string[] {
  if (path === "takju") return grain === "rice" ? ["제주우도땅콩생막걸리", "패치배치 만다린"] : ["제주우도땅콩생막걸리"];
  if (path === "yakju") return grain === "millet" ? ["오메기술", "오메기 맑은술"] : ["맑은바당", "오메기술"];
  if (grain === "millet") return ["고소리술", "제주술익는집 고소리술"];
  if (grain === "rice") return ["성산포소주", "제주낭만"];
  return ["성산포소주", "고소리술"];
}

// 완성한 술의 병 속 색 (그림용). 체험 결과와 나의 도감이 같은 색을 씁니다.
const PATH_COLOR: Record<BrewPath, string> = { takju: "#efe8da", yakju: "#e3c66d", distill: "#dfeef3" };
const AGED_COLOR: Record<Vessel, string | null> = { onggi: null, oak: "#d6a04f", none: null };

/** 오크통에 숙성하면 호박색, 아니면 술 종류의 색 */
export function bottleColor(path: BrewPath, vessel: Vessel | null): string {
  return (vessel && AGED_COLOR[vessel]) || PATH_COLOR[path];
}

/** 체험 중 그림에서 쓰는 술 종류 색 */
export function pathColor(path: BrewPath): string {
  return PATH_COLOR[path];
}
