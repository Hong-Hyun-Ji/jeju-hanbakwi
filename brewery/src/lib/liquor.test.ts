import { describe, expect, it } from "vitest";
import { LIQUOR_TYPES, sourceHost } from "./liquor";

describe("LIQUOR_TYPES", () => {
  it("네 종류가 겹치지 않습니다", () => {
    expect(new Set(LIQUOR_TYPES).size).toBe(4);
  });
});

describe("sourceHost", () => {
  it("주소에서 사이트 이름만 꺼냅니다 (www. 는 뺌)", () => {
    expect(sourceHost("https://www.thesool.com/front/find/M000000082/view.do?productId=PR00000001")).toBe("thesool.com");
  });
  it("주소가 없거나 잘못되면 빈 글자", () => {
    expect(sourceHost(null)).toBe("");
    expect(sourceHost("주소 아님")).toBe("");
  });
});
