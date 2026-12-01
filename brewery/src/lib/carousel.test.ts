import { describe, expect, it } from "vitest";
import { scrollEdges, scrollProgress, twoDigits, wrapIndex } from "./carousel";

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

describe("scrollEdges", () => {
  it("처음에는 맨 앞, 끝이 남아 있음", () => {
    expect(scrollEdges(0, 300, 1000)).toEqual({ atStart: true, atEnd: false });
  });
  it("끝까지 넘기면 맨 끝 (몇 픽셀 오차는 봐줌)", () => {
    expect(scrollEdges(698, 300, 1000)).toEqual({ atStart: false, atEnd: true });
  });
  it("넘길 것이 없으면 앞이자 끝", () => {
    expect(scrollEdges(0, 1000, 1000)).toEqual({ atStart: true, atEnd: true });
  });
});

describe("scrollProgress", () => {
  it("넘긴 만큼 0~1 사이 값", () => {
    expect(scrollProgress(0, 300, 1000)).toBe(0);
    expect(scrollProgress(350, 300, 1000)).toBe(0.5);
    expect(scrollProgress(700, 300, 1000)).toBe(1);
  });
  it("넘길 것이 없으면 1", () => {
    expect(scrollProgress(0, 1000, 800)).toBe(1);
  });
});
