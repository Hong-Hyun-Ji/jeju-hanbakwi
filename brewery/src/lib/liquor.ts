// 전통주 도감이 함께 쓰는 종류 목록과 작은 순수 함수. 화면 없이 테스트할 수 있게 따로 둡니다.

export type LiquorType = "탁주" | "약주" | "증류주" | "과실주";

// 탭 순서. 서버(/liquors?type=)에 보내는 값이기도 해서 한국어 그대로 둡니다. 보이는 글은 dict 에서 바꿉니다.
export const LIQUOR_TYPES: LiquorType[] = ["탁주", "약주", "증류주", "과실주"];

// "https://www.thesool.com/front/..." → "thesool.com". 출처 링크 옆에 짧게 보여 줄 때 씁니다.
export function sourceHost(url: string | null | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
