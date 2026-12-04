// 화면 언어: 한국어(/) · 영어(/en) · 중국어 간체(/zh).
// 언어마다 주소를 나눠 두어, 링크를 보내면 받는 사람도 같은 언어로 보게 합니다.

export const LANGS = ["ko", "en", "zh"] as const;
export type Lang = (typeof LANGS)[number];

// 언어 버튼에 쓰는 이름. 그 나라 사람이 알아보도록 각 언어로 적습니다.
export const LANG_LABEL: Record<Lang, string> = {
  ko: "한국어",
  en: "EN",
  zh: "中文",
};

// <html lang="..."> 값. 중국어는 간체임을 밝혀 글꼴과 읽기 프로그램이 맞게 고르게 합니다.
export const HTML_LANG: Record<Lang, string> = {
  ko: "ko",
  en: "en",
  zh: "zh-Hans",
};

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

// "ko" → "/", "en" → "/en". 지금 보던 구역(#id)이 있으면 이어 붙여 같은 자리로 갑니다.
export function langPath(lang: Lang, hash?: string): string {
  const base = lang === "ko" ? "/" : `/${lang}`;
  return hash ? `${base}#${hash}` : base;
}

// 술 빚기 체험 페이지: "/brew", "/en/brew", "/zh/brew"
export function brewPath(lang: Lang): string {
  return lang === "ko" ? "/brew" : `/${lang}/brew`;
}

// 나의 도감 페이지: "/my", "/en/my", "/zh/my"
export function myPath(lang: Lang): string {
  return lang === "ko" ? "/my" : `/${lang}/my`;
}

// 개인정보 처리방침 페이지: "/privacy", "/en/privacy", "/zh/privacy"
export function privacyPath(lang: Lang): string {
  return lang === "ko" ? "/privacy" : `/${lang}/privacy`;
}

// 18000 → "18,000원" / "₩18,000" / "18,000韩元"
export function formatPrice(won: number, lang: Lang = "ko"): string {
  const n = won.toLocaleString("ko-KR");
  if (lang === "en") return `₩${n}`;
  if (lang === "zh") return `${n}韩元`;
  return `${n}원`;
}
