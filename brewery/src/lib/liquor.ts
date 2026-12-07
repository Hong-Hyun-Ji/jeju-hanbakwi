// 전통주 도감이 함께 쓰는 종류 목록과 작은 순수 함수. 화면 없이 테스트할 수 있게 따로 둡니다.

import type { Lang } from "./i18n";

export type LiquorType = "탁주" | "약주" | "증류주" | "과실주";

// 서버가 내려주는 영어 · 중국어 번역(docs/api.md 의 Liquor.i18n). 도수 · 용량 · 가격 · 출처는 번역하지 않습니다.
export type LiquorText = { name: string; brewery: string; area: string; tasting_note: string; pairing: string };
export type LiquorI18n = { en: LiquorText; zh: LiquorText };

// 탭 순서. 서버(/liquors?type=)에 보내는 값이기도 해서 한국어 그대로 둡니다. 보이는 글은 dict 에서 바꿉니다.
export const LIQUOR_TYPES: LiquorType[] = ["탁주", "약주", "증류주", "과실주"];

// 링크로 쓸 주소가 http · https 일 때만 돌려줍니다. javascript: 같은 주소는 빈 글로 바꿔 링크가 실행되지 않게 합니다.
export function safeHttpUrl(url: string | null | undefined): string {
  return url && /^https?:\/\//i.test(url.trim()) ? url.trim() : "";
}

// "https://www.thesool.com/front/..." → "thesool.com". 출처 링크 옆에 짧게 보여 줄 때 씁니다.
export function sourceHost(url: string | null | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * 고른 언어에 맞는 이름 · 설명을 돌려줍니다. 한국어면 원래 값 그대로.
 * 번역이 없거나(i18n 이 null) 그 칸이 비어 있으면 한국어로 대신 보여 줍니다 — 서버가 일부만 채워 줘도 화면이 비지 않게.
 */
export function localizedText(liquor: LiquorText & { i18n?: LiquorI18n | null }, lang: Lang): LiquorText {
  const translated = lang === "ko" ? undefined : liquor.i18n?.[lang];
  const pick = (field: keyof LiquorText) => (translated?.[field]?.trim() ? translated[field] : liquor[field]);
  return { name: pick("name"), brewery: pick("brewery"), area: pick("area"), tasting_note: pick("tasting_note"), pairing: pick("pairing") };
}
