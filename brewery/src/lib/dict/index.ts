// 언어 코드로 글 사전을 고릅니다. 화면 코드는 getDict(lang) 만 부르면 됩니다.
import type { Lang } from "@/lib/i18n";
import { en } from "./en";
import { glueDeep } from "./glue";
import { ko, type Dict } from "./ko";
import { zh } from "./zh";

// 가운뎃점(·) 앞에서 줄이 바뀌지 않게 한 번 손질해 둡니다. (glue.ts)
const DICTS: Record<Lang, Dict> = { ko: glueDeep(ko), en: glueDeep(en), zh: glueDeep(zh) };

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}

export type { Dict };
