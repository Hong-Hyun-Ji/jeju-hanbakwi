// 챗봇의 순수 계산. 화면 없이 테스트합니다. 약속은 docs/api.md 의 POST /chat.

export type ChatRole = "user" | "assistant";
export type ChatMessage = { role: ChatRole; content: string };

/** 서버가 받는 한 글의 길이 한도와 대화 개수 한도(서버와 같게 맞춥니다). */
export const MAX_CHARS = 500;
export const MAX_MESSAGES = 20;

/** 서버가 돌려준 상태 번호를 화면의 오류 종류로 바꿉니다. 문구는 글 사전의 chat.errors 에 있습니다. */
export type ChatErrorKind = "busy" | "notReady" | "failed" | "consent";

export function errorKind(status: number | null): ChatErrorKind {
  if (status === 403) return "consent"; // 서버가 요구하는 처리방침 버전과 다름 → 동의를 다시 받음
  if (status === 429) return "busy";
  if (status === 503) return "notReady";
  return "failed"; // 502 · 네트워크 끊김(status 없음) · 그 밖의 값
}

/** 보내기 전 검사. 통과하면 앞뒤 공백을 뗀 글을, 아니면 이유를 돌려줍니다. */
export function checkInput(raw: string): { ok: true; text: string } | { ok: false; reason: "empty" | "tooLong" } {
  const text = raw.trim();
  if (!text) return { ok: false, reason: "empty" };
  if (text.length > MAX_CHARS) return { ok: false, reason: "tooLong" };
  return { ok: true, text };
}

/** 새 질문을 이어 붙이되, 서버 한도(20개)를 넘으면 오래된 것부터 버립니다. 마지막은 항상 새 질문(user). */
export function withQuestion(history: ChatMessage[], text: string): ChatMessage[] {
  return [...history, { role: "user" as const, content: text }].slice(-MAX_MESSAGES);
}
