import { describe, expect, it } from "vitest";
import { AGE_GATE_DAYS, isAgeConfirmed } from "./ageGate";

const NOW = Date.UTC(2026, 11, 1);
const DAY = 24 * 60 * 60 * 1000;

describe("isAgeConfirmed", () => {
  it("한 번도 누르지 않았으면 다시 묻습니다", () => {
    expect(isAgeConfirmed(null, NOW)).toBe(false);
  });
  it("어제 '예' 를 눌렀으면 묻지 않습니다", () => {
    expect(isAgeConfirmed(String(NOW - DAY), NOW)).toBe(true);
  });
  it(`${AGE_GATE_DAYS}일이 지나면 다시 묻습니다`, () => {
    expect(isAgeConfirmed(String(NOW - AGE_GATE_DAYS * DAY), NOW)).toBe(false);
  });
  it("이상한 값 · 미래 시각은 믿지 않습니다", () => {
    expect(isAgeConfirmed("yes", NOW)).toBe(false);
    expect(isAgeConfirmed(String(NOW + DAY), NOW)).toBe(false);
  });
});
