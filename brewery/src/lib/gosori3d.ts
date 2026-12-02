// 3D 고소리(제주의 옹기 증류기) 모양과 움직임을 계산하는 순수 함수들.
// 화면(three.js) 없이 테스트할 수 있게 숫자만 다룹니다. 단위 1 은 실제로 약 10cm 입니다.
//
// 구조 (아래에서 위로)
//   불 → 솥(오메기술을 끓임) → 고소리 몸통(허리가 잘록한 옹기, 김이 오름)
//   → 찬물 그릇(바닥에 김이 닿아 이슬이 맺힘) → 안쪽 홈 → 귀때(옆 주둥이) → 술병

/** [반지름, 높이] 점들. 아래에서 위로 이어 돌리면(lathe) 그릇 모양이 됩니다. */
export type Profile = readonly (readonly [number, number])[];

/** 솥: 넓고 얕은 무쇠솥. 바닥은 높이 0.15, 입은 0.8 */
export const POT: Profile = [
  [0, 0.15],
  [1.0, 0.15],
  [1.35, 0.45],
  [1.45, 0.72],
  [1.5, 0.8],
];

/** 고소리 몸통: 솥 위에 얹은 옹기. 아래가 불룩하고 허리(높이 1.95)가 잘록하며 위가 다시 불룩합니다. */
export const BODY: Profile = [
  [1.25, 0.75],
  [1.3, 1.05],
  [1.2, 1.45],
  [0.62, 1.95],
  [0.75, 2.2],
  [1.15, 2.6],
  [1.2, 2.95],
  [1.05, 3.2],
];

/** 찬물 그릇: 몸통 위에 얹어 찬물을 담습니다. 바닥(높이 2.75)이 몸통 안으로 내려가 김을 식힙니다. */
export const BOWL: Profile = [
  [0, 2.75],
  [0.5, 2.75],
  [0.95, 3.05],
  [1.18, 3.45],
];

/** 술병: 귀때 아래에 받쳐 둡니다. */
export const BOTTLE: Profile = [
  [0, 0],
  [0.35, 0],
  [0.42, 0.35],
  [0.38, 0.7],
  [0.14, 0.95],
  [0.12, 1.15],
  [0.16, 1.2],
];

export const BOTTLE_X = 2.38;
/** 귀때(주둥이)가 지나는 점: 몸통 옆(홈 높이) → 바깥 아래로 */
export const SPOUT: readonly (readonly [number, number])[] = [
  [1.15, 2.85],
  [1.8, 2.55],
  [BOTTLE_X, 2.1],
];
export const SPOUT_END = SPOUT[SPOUT.length - 1];
export const BOTTLE_MOUTH_Y = BOTTLE[BOTTLE.length - 1][1];
/** 솥 안 술의 높이 · 찬물 높이 */
export const SOOL_Y = 0.6;
export const WATER_Y = 3.35;

/** 모양(profile)에서 높이 y 의 반지름. 범위 밖이면 가장 가까운 끝 값. */
export function radiusAt(profile: Profile, y: number): number {
  if (y <= profile[0][1]) return profile[0][0];
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1];
    const [r1, y1] = profile[i];
    if (y <= y1) return y1 === y0 ? r1 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return profile[profile.length - 1][0];
}

/** 0~1 사이를 되풀이합니다. (음수도 0~1 로) */
export function cycle(t: number): number {
  return ((t % 1) + 1) % 1;
}

/**
 * 귀때에서 떨어지는 이슬 방울의 높이. phase 는 0~1.
 * 앞 70% 는 떨어지고(점점 빨라짐), 뒤 30% 는 병에 들어가 보이지 않습니다(null).
 */
export function dropY(phase: number): number | null {
  const fall = 0.7;
  const p = cycle(phase);
  if (p >= fall) return null;
  const k = p / fall;
  return SPOUT_END[1] - (SPOUT_END[1] - BOTTLE_MOUTH_Y) * k * k;
}

/**
 * 김 알갱이 하나의 자리와 진하기. 솥의 술 위에서 생겨 찬물 그릇 바닥까지 오르며,
 * 몸통 안쪽을 벗어나지 않도록 그 높이 반지름의 60% 안에서 맴돕니다.
 * i 번째 알갱이는 n 개 중 자기 순서만큼 늦게 출발해 고르게 퍼집니다.
 */
export function steamAt(i: number, n: number, seconds: number, speed = 0.25) {
  const phase = cycle(seconds * speed + i / n);
  const y = SOOL_Y + 0.05 + (BOWL[0][1] - 0.1 - SOOL_Y) * phase;
  const r = radiusAt(BODY, y) * 0.6 * (0.35 + 0.65 * Math.abs(Math.sin(i * 12.9898)));
  const angle = i * 2.399 + seconds * 0.6; // 황금각으로 흩어 두고 천천히 돕니다
  return { x: Math.cos(angle) * r, y, z: Math.sin(angle) * r, opacity: Math.sin(Math.PI * phase) * 0.85 };
}

/**
 * 어떻게 보여 줄지: 3D 를 못 그리면 글 안내, 움직임 줄이기를 켰으면 멈춘 3D(끌어서 돌리기만), 아니면 움직이는 3D.
 */
export function gosoriMode({ webgl, reducedMotion }: { webgl: boolean; reducedMotion: boolean }) {
  if (!webgl) return "fallback" as const;
  return reducedMotion ? ("still" as const) : ("animate" as const);
}
