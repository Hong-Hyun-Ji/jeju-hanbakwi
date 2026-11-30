// 탭이 쓰는 순수 함수. 화면 없이 테스트할 수 있게 따로 뺐습니다.

/** 현재 번호에서 step 만큼 움직인 번호. 끝에서 넘어가면 처음으로 돌아갑니다. */
export function wrapIndex(current: number, step: number, length: number): number {
  if (length <= 0) return 0;
  return (((current + step) % length) + length) % length;
}

/** 꽃술 색 이름 → Tailwind 클래스. 클래스 이름을 통째로 적어야 Tailwind 가 찾아 만듭니다. */
export const TONE_CLASS = {
  pink: { text: "text-pink", soft: "bg-pink-soft", border: "border-pink" },
  yellow: { text: "text-yellow", soft: "bg-yellow-soft", border: "border-yellow" },
  green: { text: "text-green", soft: "bg-green-soft", border: "border-green" },
} as const;

/** 01, 02 처럼 두 자리 번호. 카드 머리글에 씁니다. */
export function twoDigits(n: number): string {
  return String(n).padStart(2, "0");
}
