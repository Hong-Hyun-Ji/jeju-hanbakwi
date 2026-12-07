// 서버(api/, FastAPI)를 부르는 곳은 이 파일 하나뿐입니다. 화면 파일에서 fetch 를 직접 쓰지 않습니다.
// 주소와 응답 모양은 docs/api.md 의 "/liquors" 를 따릅니다.
import type { ChatMessage } from "./chat";
import { CONSENT_VERSION } from "./consent";
import type { Lang } from "./i18n";
import type { LiquorI18n, LiquorType } from "./liquor";

// 서버 주소. 비밀 값이 아니라서 NEXT_PUBLIC_ 으로 둡니다. 없으면 로컬 서버를 씁니다.
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Liquor = {
  id: number;
  code: string;
  name: string;
  brewery: string;
  type: LiquorType;
  abv: number;
  volume_ml: number;
  ingredients: string[];
  area: string;
  price: number | null; // 확인한 출처가 없으면 null
  tasting_note: string;
  pairing: string;
  image: string | null;
  is_sample: boolean;
  source: string; // 사실 정보를 확인한 출처
  source_url: string | null;
  i18n?: LiquorI18n | null; // 영어 · 중국어 번역. 없으면 null(또는 칸 없음) — 한국어로 대신 보여 줌
};

// next_cursor: 더 있으면 마지막 술의 id(다음에 cursor 로 보냄), 끝이면 null
export type LiquorList = { items: Liquor[]; total: number; size: number; next_cursor: number | null };

export type LiquorFilter = LiquorType | "전체";

// 고른 종류 · 검색어 · 커서에 맞는 주소를 만듭니다. "전체" 면 type 을, 빈 검색어면 q 를, 처음 받을 때(cursor 없음)는 cursor 를 붙이지 않습니다.
// (화면 없이 테스트하려고 따로 뺌)
export function liquorsUrl(type: LiquorFilter, base = API_BASE, q = "", cursor: number | null = null, size = 50): string {
  const params = new URLSearchParams({ size: String(size) });
  if (type !== "전체") params.set("type", type);
  if (q.trim()) params.set("q", q.trim().slice(0, 50)); // 서버 한도 50자
  if (cursor !== null) params.set("cursor", String(cursor));
  return `${base}/liquors?${params}`;
}

export async function fetchLiquors(type: LiquorFilter, signal?: AbortSignal, q = "", cursor: number | null = null, size = 50): Promise<LiquorList> {
  const res = await fetch(liquorsUrl(type, API_BASE, q, cursor, size), { signal });
  if (!res.ok) throw new Error(`서버가 ${res.status} 로 답했습니다.`);
  return res.json();
}

// ---------- 관리자 (docs/api.md 의 "관리자 주소") ----------
/** 관리자 주소가 오류로 답했을 때. status 가 null 이면 서버에 닿지도 못한 것. */
export class AdminError extends Error {
  constructor(public status: number | null) {
    super(status ? `서버가 ${status} 로 답했습니다.` : "서버에 연결하지 못했습니다.");
  }
}

/** 술을 추가 · 고칠 때 보내는 값 (서버 LiquorInput). code 를 비우면 서버가 만듭니다. */
export type LiquorInput = Omit<Liquor, "id" | "code" | "i18n"> & { code?: string | null; i18n?: LiquorI18n | null };

async function adminCall(token: string, path: string, init: RequestInit = {}): Promise<Response> {
  let res: Response;
  try {
    // 비밀번호는 요청 머리글로만 보냅니다. 주소나 글에 넣지 않습니다.
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
    });
  } catch {
    throw new AdminError(null);
  }
  if (!res.ok) throw new AdminError(res.status);
  return res;
}

export async function adminCheck(token: string): Promise<void> {
  await adminCall(token, "/admin/check");
}

/** id 가 없으면 추가(POST), 있으면 고치기(PUT). 저장된 술을 돌려줍니다. */
export async function adminSaveLiquor(token: string, input: LiquorInput, id?: number): Promise<Liquor> {
  const res = await adminCall(token, id ? `/admin/liquors/${id}` : "/admin/liquors", {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(input),
  });
  return res.json();
}

export async function adminDeleteLiquor(token: string, id: number): Promise<void> {
  await adminCall(token, `/admin/liquors/${id}`, { method: "DELETE" });
}

// ---------- 관리자 AI 로 시키기 (docs/api.md 의 "AI 로 시키기") ----------
export type AiChange = { field: string; before: unknown; after: unknown };
export type AiOp = "create" | "update" | "delete";
/** AI 가 제안한 일 하나. problem 이 있으면 data 가 null 이라 승인할 수 없습니다. */
export type AiAction = { op: AiOp; id: number | null; name: string; data: LiquorInput | null; changes: AiChange[]; problem: string | null };
export type AiPlan = { reply: string; actions: AiAction[] };
export type AiApplyItem = { op: AiOp; id?: number | null; data?: LiquorInput | null };
export type AiResult = { op: AiOp; id: number | null; ok: boolean; problem: string | null; liquor: Liquor | null };
export type AiMessage = { role: "user" | "assistant"; content: string };

/** 말을 AI 에 보내 제안을 받습니다. DB 는 바뀌지 않습니다. */
export async function adminAiPlan(token: string, messages: AiMessage[]): Promise<AiPlan> {
  const res = await adminCall(token, "/admin/ai/plan", { method: "POST", body: JSON.stringify({ messages }) });
  return res.json();
}

/** 관리자가 승인한 제안만 반영합니다. */
export async function adminAiApply(token: string, actions: AiApplyItem[]): Promise<AiResult[]> {
  const res = await adminCall(token, "/admin/ai/apply", { method: "POST", body: JSON.stringify({ actions }) });
  return (await res.json()).results;
}

// ---------- 챗봇 (docs/api.md 의 POST /chat) ----------
/** 서버가 오류 번호로 답했을 때. status 가 null 이면 서버에 닿지도 못한 것(꺼져 있음 · 인터넷 끊김). */
export class ChatError extends Error {
  constructor(public status: number | null) {
    super(status ? `서버가 ${status} 로 답했습니다.` : "서버에 연결하지 못했습니다.");
  }
}

export async function postChat(messages: ChatMessage[], lang: Lang, signal?: AbortSignal): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // consent: 사용자가 동의한 처리방침 버전. 서버가 같은지 확인합니다(다르면 403).
      body: JSON.stringify({ lang, consent: CONSENT_VERSION, messages }),
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error; // 닫기 · 새 대화로 취소한 것은 오류가 아님
    throw new ChatError(null);
  }
  if (!res.ok) throw new ChatError(res.status);
  const body = (await res.json()) as { reply?: string };
  if (!body.reply) throw new ChatError(502);
  return body.reply;
}
