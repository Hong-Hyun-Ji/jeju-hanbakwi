// 관리자 화면의 "술 입력 칸" 계산. 화면 없이 테스트할 수 있게 순수 함수로 따로 둡니다.
// 화면의 입력 칸은 모두 글자라서, 여기서 서버가 받는 모양(LiquorInput)으로 바꾸고 틀린 칸을 알려 줍니다.
// 서버도 같은 규칙으로 다시 검사합니다(docs/api.md). 여기는 "미리 알려 주기" 입니다.
import type { Liquor, LiquorInput } from "./api";
import type { LiquorText, LiquorType } from "./liquor";

export const TEXT_FIELDS = ["name", "brewery", "area", "tasting_note", "pairing"] as const;
export type TextField = (typeof TEXT_FIELDS)[number];

export type LiquorForm = {
  code: string;
  name: string;
  brewery: string;
  type: LiquorType;
  abv: string;
  volume_ml: string;
  ingredients: string; // 쉼표로 구분
  area: string;
  price: string; // 비우면 가격 모름
  tasting_note: string;
  pairing: string;
  image: string;
  is_sample: boolean;
  source: string;
  source_url: string;
  en: Record<TextField, string>;
  zh: Record<TextField, string>;
};

export type FormErrors = Partial<Record<"name" | "brewery" | "abv" | "volume_ml" | "price" | "source_url" | "code", string>>;

const blankText = (): Record<TextField, string> => ({ name: "", brewery: "", area: "", tasting_note: "", pairing: "" });

export function emptyForm(): LiquorForm {
  return {
    code: "", name: "", brewery: "", type: "탁주", abv: "", volume_ml: "750", ingredients: "", area: "", price: "",
    tasting_note: "", pairing: "", image: "", is_sample: false, source: "", source_url: "", en: blankText(), zh: blankText(),
  };
}

function textOf(t: LiquorText | undefined): Record<TextField, string> {
  return t ? { name: t.name, brewery: t.brewery, area: t.area, tasting_note: t.tasting_note, pairing: t.pairing } : blankText();
}

/** 서버에서 받은 술을 입력 칸에 채웁니다. */
export function toForm(liquor: Liquor): LiquorForm {
  return {
    code: liquor.code,
    name: liquor.name,
    brewery: liquor.brewery,
    type: liquor.type,
    abv: String(liquor.abv),
    volume_ml: String(liquor.volume_ml),
    ingredients: liquor.ingredients.join(", "),
    area: liquor.area,
    price: liquor.price === null ? "" : String(liquor.price),
    tasting_note: liquor.tasting_note,
    pairing: liquor.pairing,
    image: liquor.image ?? "",
    is_sample: liquor.is_sample,
    source: liquor.source,
    source_url: liquor.source_url ?? "",
    en: textOf(liquor.i18n?.en),
    zh: textOf(liquor.i18n?.zh),
  };
}

export type FormResult = { ok: true; input: LiquorInput } | { ok: false; errors: FormErrors };

const isWhole = (s: string) => /^\d+$/.test(s.trim());

/** 입력 칸을 서버가 받는 모양으로 바꿉니다. 틀린 칸이 있으면 칸별 안내를 돌려줍니다. */
export function toInput(form: LiquorForm): FormResult {
  const errors: FormErrors = {};
  const name = form.name.trim();
  const brewery = form.brewery.trim();
  if (!name) errors.name = "이름을 적어 주세요.";
  if (!brewery) errors.brewery = "양조장을 적어 주세요.";

  const abv = Number(form.abv.trim());
  if (!form.abv.trim() || Number.isNaN(abv) || abv <= 0 || abv > 60) errors.abv = "도수는 0 보다 크고 60 이하인 숫자예요.";

  if (!isWhole(form.volume_ml) || Number(form.volume_ml) < 1 || Number(form.volume_ml) > 20000) errors.volume_ml = "용량은 1 이상의 정수(ml)예요.";

  let price: number | null = null;
  if (form.price.trim()) {
    if (!isWhole(form.price)) errors.price = "가격은 0 이상의 정수(원)이거나 비워 두세요.";
    else price = Number(form.price);
  }

  const url = form.source_url.trim();
  if (url && !/^https?:\/\//i.test(url)) errors.source_url = "출처 주소는 http:// 또는 https:// 로 시작해야 해요.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  // 번역은 한 칸이라도 적었으면 두 언어를 통째로 보내고, 모두 비었으면 번역 없음(null)으로 보냅니다.
  const clean = (t: Record<TextField, string>) => Object.fromEntries(TEXT_FIELDS.map((f) => [f, t[f].trim()])) as Record<TextField, string>;
  const en = clean(form.en);
  const zh = clean(form.zh);
  const hasTranslation = [...Object.values(en), ...Object.values(zh)].some(Boolean);

  return {
    ok: true,
    input: {
      code: form.code.trim() || null,
      name,
      brewery,
      type: form.type,
      abv,
      volume_ml: Number(form.volume_ml),
      ingredients: form.ingredients.split(",").map((x) => x.trim()).filter(Boolean),
      area: form.area.trim(),
      price,
      tasting_note: form.tasting_note.trim(),
      pairing: form.pairing.trim(),
      image: form.image.trim() || null,
      is_sample: form.is_sample,
      source: form.source.trim(),
      source_url: url || null,
      i18n: hasTranslation ? { en, zh } : null,
    },
  };
}

/** 비밀번호는 요청 머리글로 보내서 영문 · 숫자 · 기호만 됩니다. 한글 입력 상태로 치면 브라우저가 보내기 전에 막아 "연결 실패"처럼 보이므로, 보내기 전에 알려 줍니다. */
export function passwordProblem(password: string): string {
  return /[^ -~]/.test(password) ? "비밀번호에 한글이나 눈에 안 보이는 글자가 들어 있어요. 한/영 키를 영문으로 바꾸고 다시 입력해 주세요." : "";
}

/** 서버가 돌려준 오류 번호를 관리자에게 보여 줄 말로 바꿉니다. */
export function adminErrorMessage(status: number | null): string {
  switch (status) {
    case null:
      return "서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.";
    case 401:
      return "비밀번호가 맞지 않아요.";
    case 429:
      return "너무 많이 틀렸어요. 1분 뒤에 다시 해 주세요.";
    case 503:
      return "서버에 관리자 비밀번호(ADMIN_TOKEN)가 설정되지 않아 관리자 기능이 꺼져 있어요.";
    case 404:
      return "이미 지워졌거나 없는 술이에요. 목록을 새로 불러와 주세요.";
    case 409:
      return "이미 있는 code 예요. 다른 code 를 쓰거나 비워 주세요.";
    case 422:
      return "서버가 입력값을 받아들이지 않았어요. 칸마다 글자 수와 값을 확인해 주세요.";
    default:
      return `서버가 ${status} 로 답했어요. 잠시 뒤에 다시 해 주세요.`;
  }
}
