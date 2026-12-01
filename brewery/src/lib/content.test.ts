import { describe, expect, it } from "vitest";
import { HISTORY, TYPE_STORIES } from "./content";
import { LIQUOR_TYPES } from "./samples";

describe("제주 술의 역사", () => {
  it("시대 이름이 겹치지 않습니다 (목록의 key 로 씀)", () => {
    expect(new Set(HISTORY.map((h) => h.era)).size).toBe(HISTORY.length);
  });
  it("모든 시대에 제목과 이야기가 있습니다", () => {
    for (const h of HISTORY) {
      expect(h.title.length).toBeGreaterThan(0);
      expect(h.body.length).toBeGreaterThan(20);
    }
  });
});

describe("종류별 내력", () => {
  it("전체와 네 종류 모두 이야기가 있습니다 (탭을 눌러도 빈칸이 없음)", () => {
    for (const key of ["전체", ...LIQUOR_TYPES] as const) {
      expect(TYPE_STORIES[key].body.length).toBeGreaterThan(20);
    }
  });
});
