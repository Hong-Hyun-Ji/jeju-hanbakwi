// 언어 코드로 글 사전을 고릅니다. 화면 코드는 getDict(lang) 만 부르면 됩니다.
import type { Lang } from "@/lib/i18n";
import { en } from "./en";
import { ko, type Dict } from "./ko";
import { zh } from "./zh";

const DICTS: Record<Lang, Dict> = { ko, en, zh };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}

export type { Dict };
