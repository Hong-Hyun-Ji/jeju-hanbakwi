import { describe, expect, it } from "vitest";
import {
  distillAbv,
  distillMl,
  dropAbv,
  fermentAbv,
  fermentState,
  finalAbv,
  finalType,
  isSour,
  similarLiquors,
  takjuAbv,
  bottleColor,
  pathColor,
} from "./brewSim";

it("bottleColor: 오크통 숙성이면 호박색, 아니면 술 종류 색", () => {
  expect(bottleColor("distill", "oak")).not.toBe(pathColor("distill"));
  expect(bottleColor("distill", "onggi")).toBe(pathColor("distill"));
  expect(bottleColor("takju", null)).toBe(pathColor("takju"));
});

describe("발효", () => {
  it("담근 날은 0도, 날이 갈수록 오릅니다", () => {
    expect(fermentAbv(0, "mild")).toBe(0);
    expect(fermentAbv(7, "mild")).toBeGreaterThan(fermentAbv(3, "mild"));
  });
  it("적당한 온도로 3주 두면 약주 도수(13~16도)쯤 됩니다", () => {
    const abv = fermentAbv(21, "mild");
    expect(abv).toBeGreaterThanOrEqual(13);
    expect(abv).toBeLessThanOrEqual(16);
  });
  it("더우면 빨리 오르지만 덜 오르고, 오래 두면 시큼해집니다", () => {
    expect(fermentAbv(3, "hot")).toBeGreaterThan(fermentAbv(3, "cool"));
    expect(fermentAbv(30, "hot")).toBeLessThan(fermentAbv(30, "cool"));
    expect(isSour(10, "hot")).toBe(true);
    expect(isSour(30, "cool")).toBe(false);
  });
  it("술독 모습이 날짜에 따라 바뀝니다", () => {
    expect(fermentState(1, "mild")).toBe("start");
    expect(fermentState(7, "mild")).toBe("bubbling");
    expect(fermentState(20, "mild")).toBe("calm");
    expect(fermentState(12, "hot")).toBe("sour");
  });
});

describe("거르기 · 증류", () => {
  it("탁주는 물을 타 원주보다 낮습니다 (15도 → 6~7도)", () => {
    expect(takjuAbv(15)).toBeCloseTo(6.8, 1);
  });
  it("고소리 증류: 1/3 받으면 45도, 2/3 이면 40도, 끝까지 받으면 35도", () => {
    expect(distillAbv(1 / 3)).toBe(45);
    expect(distillAbv(2 / 3)).toBe(40);
    expect(distillAbv(1)).toBe(35);
  });
  it("지금 떨어지는 방울은 50도에서 20도로 내려갑니다", () => {
    expect(dropAbv(0)).toBe(50);
    expect(dropAbv(1)).toBe(20);
  });
  it("받은 양은 0~500ml", () => {
    expect(distillMl(0.5)).toBe(250);
    expect(distillMl(2)).toBe(500);
  });
});

describe("결과", () => {
  it("길에 따라 최종 도수와 종류가 정해집니다", () => {
    expect(finalAbv("yakju", 15, 0, false)).toBe(15);
    expect(finalAbv("takju", 15, 0, false)).toBe(takjuAbv(15));
    expect(finalAbv("distill", 15, 2 / 3, false)).toBe(40);
    expect(finalType("distill")).toBe("증류주");
  });
  it("시큼해지면 원주 도수가 떨어집니다", () => {
    expect(finalAbv("yakju", 15, 0, true)).toBe(12);
  });
  it("차조로 내린 증류주는 고소리술과 비슷합니다", () => {
    expect(similarLiquors("millet", "distill")).toContain("고소리술");
    expect(similarLiquors("rice", "takju").length).toBeGreaterThan(0);
  });
});
