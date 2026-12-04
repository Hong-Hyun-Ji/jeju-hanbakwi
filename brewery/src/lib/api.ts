// 서버(api/, FastAPI)를 부르는 곳은 이 파일 하나뿐입니다. 화면 파일에서 fetch 를 직접 쓰지 않습니다.
// 주소와 응답 모양은 docs/api.md 의 "/liquors" 를 따릅니다.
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

export type LiquorList = { items: Liquor[]; total: number; page: number; size: number };

export type LiquorFilter = LiquorType | "전체";

// 고른 종류에 맞는 주소를 만듭니다. "전체" 면 type 을 붙이지 않습니다. (화면 없이 테스트하려고 따로 뺌)
export function liquorsUrl(type: LiquorFilter, base = API_BASE): string {
  const params = new URLSearchParams({ size: "50" });
  if (type !== "전체") params.set("type", type);
  return `${base}/liquors?${params}`;
}

export async function fetchLiquors(type: LiquorFilter, signal?: AbortSignal): Promise<LiquorList> {
  const res = await fetch(liquorsUrl(type), { signal });
  if (!res.ok) throw new Error(`서버가 ${res.status} 로 답했습니다.`);
  return res.json();
}
