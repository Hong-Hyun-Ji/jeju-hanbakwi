import { describe, expect, it } from "vitest";
import { BODY, BOTTLE_MOUTH_Y, BOWL, cycle, dropY, gosoriMode, POT, radiusAt, SOOL_Y, SPOUT_END, steamAt } from "./gosori3d";

describe("모양", () => {
  it("모든 모양은 아래에서 위로 이어집니다 (돌려 만들 수 있게)", () => {
    for (const p of [POT, BODY, BOWL]) {
      for (let i = 1; i < p.length; i++) expect(p[i][1]).toBeGreaterThanOrEqual(p[i - 1][1]);
    }
  });
  it("몸통은 솥 입 안에 앉고, 허리가 위아래보다 잘록합니다", () => {
    expect(BODY[0][1]).toBeLessThan(POT[POT.length - 1][1]);
    expect(radiusAt(BODY, 1.95)).toBeLessThan(radiusAt(BODY, 1.2));
    expect(radiusAt(BODY, 1.95)).toBeLessThan(radiusAt(BODY, 2.8));
  });
  it("찬물 그릇 바닥은 몸통 안으로 내려가 있습니다 (김이 닿아 식는 자리)", () => {
    expect(BOWL[0][1]).toBeLessThan(BODY[BODY.length - 1][1]);
  });
});

describe("radiusAt", () => {
  const p = [
    [1, 0],
    [3, 2],
  ] as const;
  it("두 점 사이는 곧게 잇습니다", () => expect(radiusAt(p, 1)).toBe(2));
  it("범위 밖은 끝 값", () => {
    expect(radiusAt(p, -5)).toBe(1);
    expect(radiusAt(p, 9)).toBe(3);
  });
});

describe("움직임", () => {
  it("cycle: 0~1 을 되풀이합니다", () => {
    expect(cycle(1.25)).toBeCloseTo(0.25);
    expect(cycle(-0.25)).toBeCloseTo(0.75);
  });
  it("이슬 방울은 귀때 끝에서 병 입까지 점점 빨리 떨어지고, 그다음엔 보이지 않습니다", () => {
    expect(dropY(0)).toBeCloseTo(SPOUT_END[1]);
    const a = SPOUT_END[1] - dropY(0.2)!;
    const b = dropY(0.2)! - dropY(0.4)!;
    expect(b).toBeGreaterThan(a);
    expect(dropY(0.69)!).toBeGreaterThan(BOTTLE_MOUTH_Y - 0.01);
    expect(dropY(0.8)).toBeNull();
  });
  it("김은 술 위에서 찬물 그릇 아래 사이를 오르고, 몸통 벽을 뚫지 않습니다", () => {
    for (let s = 0; s < 8; s += 0.37) {
      for (let i = 0; i < 24; i++) {
        const p = steamAt(i, 24, s);
        expect(p.y).toBeGreaterThan(SOOL_Y);
        expect(p.y).toBeLessThan(BOWL[0][1]);
        expect(Math.hypot(p.x, p.z)).toBeLessThan(radiusAt(BODY, p.y));
        expect(p.opacity).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

it("gosoriMode: 3D 를 못 그리면 글 안내, 움직임 줄이기면 멈춘 3D", () => {
  expect(gosoriMode({ webgl: false, reducedMotion: false })).toBe("fallback");
  expect(gosoriMode({ webgl: true, reducedMotion: true })).toBe("still");
  expect(gosoriMode({ webgl: true, reducedMotion: false })).toBe("animate");
});
