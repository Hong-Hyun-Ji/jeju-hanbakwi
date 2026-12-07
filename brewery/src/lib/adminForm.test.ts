import { describe, expect, it } from "vitest";
import type { Liquor } from "./api";
import { adminErrorMessage, emptyForm, passwordProblem, toForm, toInput } from "./adminForm";

const filled = () => ({ ...emptyForm(), name: " 한라 술 ", brewery: "양조장", abv: "6.5", volume_ml: "500" });

const liquor: Liquor = {
  id: 7, code: "j07", name: "고소리술", brewery: "제주 양조장", type: "증류주", abv: 40, volume_ml: 375,
  ingredients: ["좁쌀", "누룩"], area: "구좌읍", price: null, tasting_note: "맑음", pairing: "빙떡", image: null,
  is_sample: false, source: "출처", source_url: "https://example.com/x",
  i18n: { en: { name: "Gosori", brewery: "B", area: "A", tasting_note: "T", pairing: "P" }, zh: { name: "高", brewery: "B", area: "A", tasting_note: "T", pairing: "P" } },
};

describe("toInput", () => {
  it("글자로 된 칸을 서버가 받는 모양으로 바꾸고 공백을 정리합니다", () => {
    const result = toInput({ ...filled(), ingredients: " 쌀, ,누룩 ", price: "18000", source_url: " https://x.kr " });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.input).toMatchObject({
      code: null, name: "한라 술", brewery: "양조장", type: "탁주", abv: 6.5, volume_ml: 500,
      ingredients: ["쌀", "누룩"], price: 18000, source_url: "https://x.kr", image: null, i18n: null,
    });
  });

  it("가격을 비우면 null(가격 모름)입니다", () => {
    const result = toInput(filled());
    expect(result.ok && result.input.price).toBeNull();
  });

  it("틀린 칸마다 안내를 줍니다", () => {
    const result = toInput({ ...emptyForm(), abv: "61", volume_ml: "0", price: "-1", source_url: "ftp://x" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["abv", "brewery", "name", "price", "source_url", "volume_ml"]);
  });

  it("도수 · 용량의 경계값", () => {
    expect(toInput({ ...filled(), abv: "60" }).ok).toBe(true);
    expect(toInput({ ...filled(), abv: "0" }).ok).toBe(false);
    expect(toInput({ ...filled(), abv: "abc" }).ok).toBe(false);
    expect(toInput({ ...filled(), volume_ml: "1" }).ok).toBe(true);
    expect(toInput({ ...filled(), volume_ml: "7.5" }).ok).toBe(false);
  });

  it("번역은 한 칸이라도 있으면 두 언어를 통째로 보내고, 모두 비면 null 입니다", () => {
    const form = filled();
    form.en.name = " Hallasan ";
    const result = toInput(form);
    expect(result.ok && result.input.i18n).toEqual({
      en: { name: "Hallasan", brewery: "", area: "", tasting_note: "", pairing: "" },
      zh: { name: "", brewery: "", area: "", tasting_note: "", pairing: "" },
    });
  });
});

describe("toForm", () => {
  it("서버에서 받은 술을 입력 칸에 채우고, 다시 바꿔도 같은 값입니다", () => {
    const form = toForm(liquor);
    expect(form).toMatchObject({ code: "j07", abv: "40", volume_ml: "375", ingredients: "좁쌀, 누룩", price: "", image: "", source_url: "https://example.com/x" });
    const back = toInput(form);
    expect(back.ok && back.input).toMatchObject({ code: "j07", name: "고소리술", abv: 40, price: null, image: null, i18n: liquor.i18n });
  });

  it("번역이 없는 술은 번역 칸이 비어 있습니다", () => {
    const form = toForm({ ...liquor, i18n: null });
    expect(form.en.name).toBe("");
    expect(toInput(form).ok && (toInput(form) as { input: { i18n: unknown } }).input.i18n).toBeNull();
  });
});

describe("passwordProblem", () => {
  it("영문 · 숫자 · 기호는 통과, 한글 · 줄바꿈 · 보이지 않는 글자는 안내", () => {
    expect(passwordProblem("Abc123!@#-_ x")).toBe("");
    expect(passwordProblem("한글비번")).not.toBe("");
    expect(passwordProblem("abc" + String.fromCharCode(10))).not.toBe("");
    expect(passwordProblem("abc" + String.fromCharCode(0x200b))).not.toBe("");
  });
});

describe("adminErrorMessage", () => {
  it("오류 번호마다 다른 안내를 줍니다", () => {
    const messages = [null, 401, 404, 409, 422, 429, 503, 500].map(adminErrorMessage);
    expect(new Set(messages).size).toBe(messages.length);
    expect(adminErrorMessage(503)).toContain("ADMIN_TOKEN");
  });
});
