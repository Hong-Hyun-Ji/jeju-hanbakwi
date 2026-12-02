import { describe, expect, it } from "vitest";
import { addBrew, countByPath, formatDate, makeBrew, MAX_BREWS, type MyBrew, NAME_MAX, parseMyBrews, removeBrew } from "./myBrews";

const base = { grain: "millet", temp: "mild", days: 7, path: "distill", vessel: "onggi", abv: 38, ml: 300, sour: false } as const;
const brew = (id: string, extra: Partial<MyBrew> = {}): MyBrew => ({ ...base, id, name: "술", createdAt: 1, ...extra });

describe("parseMyBrews", () => {
  it("비었거나 깨진 글이면 빈 목록 (화면이 죽지 않게)", () => {
    expect(parseMyBrews(null)).toEqual([]);
    expect(parseMyBrews("")).toEqual([]);
    expect(parseMyBrews("{망가짐")).toEqual([]);
    expect(parseMyBrews('{"a":1}')).toEqual([]);
  });
  it("모양이 틀린 항목은 버리고 맞는 것만 남깁니다", () => {
    const raw = JSON.stringify([brew("a"), { id: "b" }, { ...brew("c"), grain: "옥수수" }, brew("d", { ml: null })]);
    expect(parseMyBrews(raw).map((b) => b.id)).toEqual(["a", "d"]);
  });
});

describe("makeBrew", () => {
  it("이름이 비었으면 기본 이름, 앞뒤 띄어쓰기는 지우고 길면 자릅니다", () => {
    expect(makeBrew({ ...base, name: "   " }, "나의 제주 술", 5, "x").name).toBe("나의 제주 술");
    expect(makeBrew({ ...base, name: " 동백 " }, "d", 5, "x").name).toBe("동백");
    expect(makeBrew({ ...base, name: "가".repeat(20) }, "d", 5, "x").name).toHaveLength(NAME_MAX);
  });
  it("만든 시각과 id 를 붙입니다", () => {
    const b = makeBrew({ ...base, name: "a" }, "d", 123, "id1");
    expect(b.createdAt).toBe(123);
    expect(b.id).toBe("id1");
  });
});

describe("목록 다루기", () => {
  it("새 술은 맨 앞에, 최대 개수를 넘으면 오래된 것부터 버립니다", () => {
    let list: MyBrew[] = [];
    for (let i = 0; i < MAX_BREWS + 3; i++) list = addBrew(list, brew(String(i)));
    expect(list).toHaveLength(MAX_BREWS);
    expect(list[0].id).toBe(String(MAX_BREWS + 2));
  });
  it("같은 id 를 다시 넣으면 겹치지 않습니다", () => {
    expect(addBrew([brew("a")], brew("a"))).toHaveLength(1);
  });
  it("지우기", () => {
    expect(removeBrew([brew("a"), brew("b")], "a").map((b) => b.id)).toEqual(["b"]);
  });
  it("종류별 개수", () => {
    expect(countByPath([brew("a"), brew("b", { path: "takju" }), brew("c")])).toEqual({ takju: 1, yakju: 0, distill: 2 });
  });
});

it("formatDate: 2026.12.02", () => {
  expect(formatDate(new Date(2026, 11, 2).getTime())).toBe("2026.12.02");
});
