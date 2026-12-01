// 나이 확인(19세 이상) 기억하기. 화면 없이 테스트하려고 계산만 따로 뺐습니다.
// "예" 를 누른 때를 브라우저에 적어 두고, 30일 동안은 다시 묻지 않습니다.

export const AGE_GATE_KEY = "tamna-age-ok";
export const AGE_GATE_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

/** 적어 둔 값(누른 때의 밀리초 숫자 글자)이 아직 유효한지. 없거나 이상한 값이면 false. */
export function isAgeConfirmed(stored: string | null, now: number): boolean {
  if (!stored) return false;
  const at = Number(stored);
  if (!Number.isFinite(at) || at > now) return false;
  return now - at < AGE_GATE_DAYS * DAY_MS;
}
