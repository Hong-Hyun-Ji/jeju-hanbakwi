import { describe, expect, it } from "vitest";
import { twoDigits, wrapIndex } from "./carousel";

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
