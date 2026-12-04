import { describe, expect, it } from "vitest";
import { CONSENT_VERSION, isConsentValid, makeConsent } from "./consent";

describe("챗봇 동의 기록", () => {
  it("방금 만든 기록은 유효합니다", () => {
    expect(isConsentValid(makeConsent(Date.now()))).toBe(true);
  });

  it("기록에 버전과 시각이 들어갑니다", () => {
    expect(JSON.parse(makeConsent(123))).toEqual({ version: CONSENT_VERSION, at: 123 });
  });

  it("없거나 비었으면 동의하지 않은 것입니다", () => {
    expect(isConsentValid(null)).toBe(false);
    expect(isConsentValid("")).toBe(false);
  });

  it("깨진 글 · 모양이 다른 값은 동의로 치지 않습니다", () => {
    for (const bad of ["abc", "{", "null", "123", "[]", "{}", '{"version":1}']) {
      expect(isConsentValid(bad)).toBe(false);
    }
  });

  it("옛 방침 버전에 대한 동의는 무효입니다(다시 동의 받기)", () => {
    expect(isConsentValid(JSON.stringify({ version: "2000-01-01", at: 1 }))).toBe(false);
  });
});
