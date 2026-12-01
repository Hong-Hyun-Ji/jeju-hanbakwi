import { describe, expect, it } from "vitest";
import { brewPath, formatPrice, isLang, langPath } from "./i18n";

describe("langPath", () => {
  it("한국어는 첫 주소(/)를 그대로 씁니다", () => {
    expect(langPath("ko")).toBe("/");
  });
  it("영어 · 중국어는 /en · /zh 입니다", () => {
    expect(langPath("en")).toBe("/en");
    expect(langPath("zh")).toBe("/zh");
  });
  it("보던 구역(#id)을 이어 붙입니다", () => {
    expect(langPath("en", "liquors")).toBe("/en#liquors");
    expect(langPath("ko", "story")).toBe("/#story");
  });
});

describe("isLang", () => {
  it("아는 언어 코드만 참입니다", () => {
    expect(isLang("zh")).toBe(true);
    expect(isLang("ja")).toBe(false);
  });
});

describe("formatPrice", () => {
  it("한국어는 '원', 세 자리마다 쉼표", () => {
    expect(formatPrice(18000)).toBe("18,000원");
  });
  it("영어는 ₩ 기호를 앞에", () => {
    expect(formatPrice(18000, "en")).toBe("₩18,000");
  });
  it("중국어는 '韩元'", () => {
    expect(formatPrice(18000, "zh")).toBe("18,000韩元");
  });
});

describe("brewPath", () => {
  it("체험 페이지 주소도 언어를 따릅니다", () => {
    expect(brewPath("ko")).toBe("/brew");
    expect(brewPath("en")).toBe("/en/brew");
    expect(brewPath("zh")).toBe("/zh/brew");
  });
});
