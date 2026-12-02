import { describe, expect, it } from "vitest";
import { getDict } from "./index";
import { DOT, glueDeep, glueDots, NBSP } from "./glue";

describe("glueDots", () => {
  it("점 앞 띄어쓰기를 줄바꿈 없는 공백으로 바꿉니다", () => {
    expect(glueDots("이름 · 양조장 · 도수")).toBe(`이름${NBSP}· 양조장${NBSP}· 도수`);
  });
  it("점 뒤 띄어쓰기는 그대로 두어 점 뒤에서는 줄이 바뀔 수 있습니다", () => {
    expect(glueDots("a · b")).toBe(`a${DOT}b`);
    expect(DOT.endsWith(" ")).toBe(true);
  });
  it("점이 없으면 그대로", () => {
    expect(glueDots("제주 술")).toBe("제주 술");
  });
});

describe("glueDeep", () => {
  it("목록 · 묶음 안의 글, 글을 만드는 함수의 결과까지 바꿉니다", () => {
    const d = glueDeep({ a: "x · y", list: ["p · q"], n: 3, f: (n: number) => `${n} · 개` });
    expect(d.a).toBe(`x${DOT}y`);
    expect(d.list[0]).toBe(`p${DOT}q`);
    expect(d.n).toBe(3);
    expect(d.f(2)).toBe(`2${DOT}개`);
  });
  it("원본은 바꾸지 않습니다", () => {
    const src = { a: "x · y" };
    glueDeep(src);
    expect(src.a).toBe("x · y");
  });
});

it("getDict 로 받은 사전에는 점 앞 일반 띄어쓰기가 남지 않습니다", () => {
  expect(JSON.stringify(getDict("ko"))).not.toContain(" · ");
});
