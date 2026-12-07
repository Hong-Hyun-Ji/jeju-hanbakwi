import { describe, expect, it } from "vitest";
import type { AiAction, LiquorInput } from "./api";
import { aiErrorMessage, formatValue, initialChecked, toApplyItems } from "./adminAi";

const data = { name: "새 술", brewery: "b", type: "탁주", abv: 6, volume_ml: 750 } as LiquorInput;
const actions: AiAction[] = [
  { op: "create", id: null, name: "새 술", data, changes: [], problem: null },
  { op: "update", id: 4, name: "오메기술", data, changes: [{ field: "area", before: "a", after: "b" }], problem: null },
  { op: "delete", id: 5, name: "옛 술", data: null, changes: [], problem: null },
  { op: "update", id: 99, name: "", data: null, changes: [], problem: "도감에 없는 번호예요." },
];

describe("initialChecked", () => {
  it("문제 없는 추가 · 수정만 미리 체크하고, 지우기와 문제 항목은 체크하지 않습니다", () => {
    expect(initialChecked(actions)).toEqual([true, true, false, false]);
  });
});

describe("toApplyItems", () => {
  it("체크한 항목만 서버 모양으로 바꿉니다 (추가는 id 없음, 지우기는 data 없음)", () => {
    expect(toApplyItems(actions, [true, true, true, false])).toEqual([
      { op: "create", id: null, data },
      { op: "update", id: 4, data },
      { op: "delete", id: 5 },
    ]);
  });
  it("체크하지 않은 것과 문제 있는 것은 보내지 않습니다", () => {
    expect(toApplyItems(actions, [false, false, false, true])).toEqual([]);
    expect(toApplyItems(actions, initialChecked(actions))).toHaveLength(2);
  });
});

describe("formatValue", () => {
  it("값을 읽을 글로 바꿉니다", () => {
    expect(formatValue(null)).toBe("(비어 있음)");
    expect(formatValue("")).toBe("(비어 있음)");
    expect(formatValue([])).toBe("(비어 있음)");
    expect(formatValue(["쌀", "누룩"])).toBe("쌀, 누룩");
    expect(formatValue(true)).toBe("예");
    expect(formatValue(15)).toBe("15");
    expect(formatValue({ en: {}, zh: {} })).toBe("번역 있음");
  });
});

describe("aiErrorMessage", () => {
  it("오류 번호마다 다른 안내를 주고, 503 은 AI 키 이야기입니다", () => {
    const messages = [null, 401, 422, 429, 502, 503, 500].map(aiErrorMessage);
    expect(new Set(messages).size).toBe(messages.length);
    expect(aiErrorMessage(503)).toContain("Gemini");
  });
});
