import { describe, expect, it } from "vitest";
import { LIQUOR_TYPES, localizedText, safeHttpUrl, sourceHost, type LiquorText } from "./liquor";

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

describe("localizedText — 언어에 맞는 이름 · 설명", () => {
  const ko: LiquorText = { name: "고소리술", brewery: "제주샘영농조합법인", area: "제주시 애월읍", tasting_note: "오메기술을 내린 증류주입니다.", pairing: "돔베고기" };
  const en: LiquorText = { name: "Gosori-sul", brewery: "Jeju Saem", area: "Aewol-eup, Jeju City", tasting_note: "A distilled spirit.", pairing: "Dombe-gogi" };
  const zh: LiquorText = { name: "古所里酒", brewery: "济州 Saem", area: "济州市 涯月邑", tasting_note: "蒸馏酒。", pairing: "水煮猪肉" };
  const liquor = { ...ko, i18n: { en, zh } };

  it("한국어면 번역이 있어도 원래 값 그대로", () => {
    expect(localizedText(liquor, "ko")).toEqual(ko);
  });
  it("영어 · 중국어는 번역된 다섯 칸", () => {
    expect(localizedText(liquor, "en")).toEqual(en);
    expect(localizedText(liquor, "zh")).toEqual(zh);
  });
  it("번역이 없으면(null · 칸 없음) 한국어로 대신", () => {
    expect(localizedText({ ...ko, i18n: null }, "en")).toEqual(ko);
    expect(localizedText({ ...ko }, "zh")).toEqual(ko);
  });
  it("번역의 한 칸이 비어 있으면 그 칸만 한국어로 대신", () => {
    const partial = { ...ko, i18n: { en: { ...en, pairing: "  " }, zh } };
    const text = localizedText(partial, "en");
    expect(text.name).toBe("Gosori-sul");
    expect(text.pairing).toBe("돔베고기");
  });
});

describe("safeHttpUrl", () => {
  it("http · https 만 링크로 쓰게 돌려주고, 나머지는 빈 글로 바꿉니다", () => {
    expect(safeHttpUrl(" https://thesool.com/a ")).toBe("https://thesool.com/a");
    expect(safeHttpUrl("HTTP://x.kr")).toBe("HTTP://x.kr");
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "//evil.kr", "", null, undefined]) expect(safeHttpUrl(bad)).toBe("");
  });
});
