// 관리자 AI 화면의 계산. 화면 없이 테스트할 수 있게 순수 함수로 따로 둡니다.
// AI 는 "제안"만 하고, 관리자가 체크한 것만 서버에 보내 반영합니다. (지우기는 기본 체크 안 함)
import type { AiAction, AiApplyItem, AiOp } from "./api";

export const OP_LABEL: Record<AiOp, string> = { create: "추가", update: "수정", delete: "삭제" };

export const FIELD_LABEL: Record<string, string> = {
  name: "이름", brewery: "양조장", type: "종류", abv: "도수(%)", volume_ml: "용량(ml)", ingredients: "원료", area: "지역",
  price: "가격(원)", tasting_note: "맛 설명", pairing: "어울리는 음식", source: "출처 이름", source_url: "출처 주소",
  is_sample: "샘플(가짜) 데이터", i18n: "영어 · 중국어 번역", image: "사진",
};

/** 바뀐 값을 사람이 읽을 글로. */
export function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "(비어 있음)";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "(비어 있음)";
  if (typeof value === "boolean") return value ? "예" : "아니오";
  if (typeof value === "object") return "번역 있음";
  return String(value);
}

/** 처음에 체크해 둘 항목: 문제 없는 추가 · 수정만. 지우기는 관리자가 직접 체크해야 합니다. */
export function initialChecked(actions: AiAction[]): boolean[] {
  return actions.map((a) => !a.problem && a.op !== "delete");
}

/** 체크한 항목만, 문제 없는 것만 서버가 받는 모양으로. (서버가 다시 검사합니다) */
export function toApplyItems(actions: AiAction[], checked: boolean[]): AiApplyItem[] {
  const items: AiApplyItem[] = [];
  actions.forEach((a, i) => {
    if (!checked[i] || a.problem) return;
    if (a.op === "delete") items.push({ op: "delete", id: a.id });
    else if (a.data) items.push({ op: a.op, id: a.op === "update" ? a.id : null, data: a.data });
  });
  return items;
}

/** AI 호출이 실패했을 때 보여 줄 말. (관리자 비밀번호 쪽 안내는 adminErrorMessage) */
export function aiErrorMessage(status: number | null): string {
  switch (status) {
    case null:
      return "서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.";
    case 401:
      return "관리자 로그인이 풀렸어요. 다시 들어와 주세요.";
    case 429:
      return "너무 많이 틀렸어요. 1분 뒤에 다시 해 주세요.";
    case 503:
      return "서버에 AI(Gemini) 키가 없어서 AI 를 쓸 수 없어요.";
    case 502:
      return "AI 가 지금은 답하지 못했어요. 잠시 뒤에 다시 해 주세요.";
    case 422:
      return "말이 너무 길거나 모양이 맞지 않아요. 1000자 이내로 줄여 주세요.";
    default:
      return `서버가 ${status} 로 답했어요. 잠시 뒤에 다시 해 주세요.`;
  }
}
