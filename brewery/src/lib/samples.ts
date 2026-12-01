// 연습용 가상 데이터입니다. 공공데이터포털에 "제주 양조장 · 전통주" 목록이 없어서 직접 만들었습니다.
// 양조장 이름 · 도수 · 가격은 모두 지어낸 값이므로, 실제 제품처럼 소개하면 안 됩니다.
// 나중에 서버(DB)로 옮길 때도 이 모양 그대로 표를 만들면 됩니다.
import data from "@/data/sample-liquors.json";

export type LiquorType = "탁주" | "약주" | "증류주" | "과실주";

export type SampleLiquor = {
  id: string;
  name: string;
  brewery: string;
  type: LiquorType;
  abv: number; // 도수(%)
  volumeMl: number;
  ingredients: string[];
  area: string; // 양조장이 있는 읍 · 면
  price: number; // 원
  tastingNote: string;
  pairing: string; // 어울리는 음식
  image: string; // public/samples/ 의 그림
};

export const SAMPLE_LIQUORS = data as SampleLiquor[];

export const LIQUOR_TYPES: LiquorType[] = ["탁주", "약주", "증류주", "과실주"];

// 종류 탭을 만들 때 씁니다. "전체" 면 모두 돌려줍니다.
export function filterByType(items: SampleLiquor[], type: LiquorType | "전체"): SampleLiquor[] {
  return type === "전체" ? items : items.filter((item) => item.type === type);
}

// 18000 → "18,000원"
export function formatPrice(won: number): string {
  return `${won.toLocaleString("ko-KR")}원`;
}
