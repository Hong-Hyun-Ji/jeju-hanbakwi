// 가운뎃점(·) 앞에서 줄이 바뀌어 다음 줄이 "· 원료는…" 처럼 점으로 시작하는 것을 막습니다.
// 점 앞 띄어쓰기를 "줄바꿈 없는 공백"(U+00A0)으로 바꿔, 점이 앞 낱말에 붙어 다니게 합니다.
// 글 사전을 고칠 때 신경 쓰지 않아도 되도록 getDict 에서 한 번에 바꿉니다. (앱 lib/dict.dart 도 같은 규칙)

/** 줄바꿈 없는 공백 */
export const NBSP = " ";

/** 화면 코드에서 낱말 사이에 점을 넣을 때 쓰는 구분자 ("양조장 · 지역 · 용량") */
export const DOT = `${NBSP}· `;

/** 글 하나에서 " · " 의 앞 띄어쓰기를 줄바꿈 없는 공백으로 바꿉니다. */
export function glueDots(text: string): string {
  return text.replaceAll(" · ", DOT);
}

/** 사전 전체(글 · 목록 · 묶음 · 글을 만드는 함수)에 glueDots 를 적용한 새 사전을 돌려줍니다. 원본은 바꾸지 않습니다. */
export function glueDeep<T>(value: T): T {
  if (typeof value === "string") return glueDots(value) as T;
  if (typeof value === "function") {
    const fn = value as (...args: unknown[]) => unknown;
    return ((...args: unknown[]) => glueDeep(fn(...args))) as T;
  }
  if (Array.isArray(value)) return value.map(glueDeep) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, glueDeep(v)])) as T;
  }
  return value;
}
