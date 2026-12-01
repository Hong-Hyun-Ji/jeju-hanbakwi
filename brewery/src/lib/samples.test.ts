import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LIQUOR_TYPES, SAMPLE_LIQUORS, filterByType, formatPrice } from "./samples";

describe("샘플 전통주 데이터", () => {
  it("40개가 있습니다", () => {
    expect(SAMPLE_LIQUORS).toHaveLength(40);
  });
  it("id 가 겹치지 않습니다", () => {
    expect(new Set(SAMPLE_LIQUORS.map((item) => item.id)).size).toBe(SAMPLE_LIQUORS.length);
  });
  it("종류는 정해 둔 네 가지 중 하나입니다", () => {
    for (const item of SAMPLE_LIQUORS) expect(LIQUOR_TYPES).toContain(item.type);
  });
  it("도수와 가격이 말이 되는 범위입니다", () => {
    for (const item of SAMPLE_LIQUORS) {
      expect(item.abv).toBeGreaterThan(0);
      expect(item.abv).toBeLessThanOrEqual(60);
      expect(item.price).toBeGreaterThan(0);
    }
  });
  it("그림 파일이 모두 있습니다", () => {
    for (const item of SAMPLE_LIQUORS) {
      expect(existsSync(path.join(process.cwd(), "public", item.image))).toBe(true);
    }
  });
});

describe("filterByType", () => {
  it("전체면 모두 돌려줍니다", () => {
    expect(filterByType(SAMPLE_LIQUORS, "전체")).toHaveLength(40);
  });
  it("증류주만 고릅니다", () => {
    const result = filterByType(SAMPLE_LIQUORS, "증류주");
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((item) => item.type === "증류주")).toBe(true);
  });
});

describe("formatPrice", () => {
  it("세 자리마다 쉼표를 찍습니다", () => {
    expect(formatPrice(18000)).toBe("18,000원");
  });
});
