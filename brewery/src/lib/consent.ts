// 챗봇 이용 동의 기록. 화면 없이 테스트하려고 계산만 따로 뺐습니다.
// 챗봇에 쓴 글은 외부 AI(Google Gemini)로 전달되므로, 처음 쓸 때 동의를 받고 브라우저에 기록합니다.
// 처리방침 내용을 바꾸면 CONSENT_VERSION 을 올립니다 → 예전 동의는 무효가 되어 다시 묻습니다.

export const CONSENT_KEY = "tamna-chat-consent";
export const CONSENT_VERSION = "2026-12-04"; // 개인정보 처리방침 시행일과 같게 둡니다

/** 저장할 글: 어느 버전에 언제 동의했는지 */
export function makeConsent(now: number): string {
  return JSON.stringify({ version: CONSENT_VERSION, at: now });
}

/** 적어 둔 값이 지금 방침 버전에 대한 동의인지. 없거나 깨졌거나 옛 버전이면 false. */
export function isConsentValid(stored: string | null): boolean {
  if (!stored) return false;
  try {
    const data: unknown = JSON.parse(stored);
    return typeof data === "object" && data !== null && (data as { version?: unknown }).version === CONSENT_VERSION;
  } catch {
    return false;
  }
}
