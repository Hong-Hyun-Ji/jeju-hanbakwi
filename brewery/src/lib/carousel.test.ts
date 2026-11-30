import { describe, expect, it } from "vitest";
import { NAV } from "./brand";
import { FLOWERS, LINEUP, MILESTONES } from "./content";
import { TONE_CLASS, twoDigits, wrapIndex } from "./carousel";

describe("wrapIndex", () => {
  it("앞으로 한 칸 움직입니다", () => {
    expect(wrapIndex(0, 1, 3)).toBe(1);
  });
  it("마지막에서 앞으로 가면 처음으로 돌아갑니다", () => {
    expect(wrapIndex(2, 1, 3)).toBe(0);
  });
  it("처음에서 뒤로 가면 마지막으로 갑니다", () => {
    expect(wrapIndex(0, -1, 3)).toBe(2);
  });
  it("항목이 없으면 0 을 돌려줍니다", () => {
    expect(wrapIndex(1, 1, 0)).toBe(0);
  });
});

describe("twoDigits", () => {
  it("한 자리 수 앞에 0 을 붙입니다", () => {
    expect(twoDigits(3)).toBe("03");
    expect(twoDigits(12)).toBe("12");
  });
});

describe("회사 자료", () => {
  it("꽃술은 분홍 · 노랑 · 초록 세 가지입니다", () => {
    expect(FLOWERS.map((f) => f.tone)).toEqual(["pink", "yellow", "green"]);
    for (const f of FLOWERS) expect(TONE_CLASS[f.tone]).toBeDefined();
  });
  it("사진 경로는 모두 /products/ 아래를 가리킵니다", () => {
    for (const item of [...FLOWERS, ...LINEUP]) expect(item.image).toMatch(/^\/products\/.+\.jpg$/);
  });
  it("메뉴 id 는 겹치지 않습니다", () => {
    expect(new Set(NAV.map((n) => n.id)).size).toBe(NAV.length);
  });
  it("연혁은 완료가 계획보다 먼저 나옵니다", () => {
    const firstPlan = MILESTONES.findIndex((m) => !m.done);
    expect(MILESTONES.slice(firstPlan).every((m) => !m.done)).toBe(true);
  });
});
