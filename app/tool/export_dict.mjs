// 양조장 웹(brewery)의 글 사전(ko · en · zh)을 앱이 읽는 JSON 파일로 옮깁니다.
// 글의 원본은 brewery/src/lib/dict/*.ts 한 곳뿐입니다. 웹 글을 고쳤으면 이 스크립트를 다시 돌리세요.
//
//   cd app
//   node tool/export_dict.mjs
//
// Node 22.18 이상은 .ts 파일의 타입 표기를 지우고 바로 읽을 수 있습니다.
// 사전 안의 함수(예: count: (n) => `${n}가지`)는 JSON 에 담을 수 없어서
// "{0}" 을 넣어 부른 결과("{0}가지")로 바꿔 적습니다. 앱은 lib/dict.dart 의 fill() 로 {0} 을 채웁니다.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { en } from "../../brewery/src/lib/dict/en.ts";
import { ko } from "../../brewery/src/lib/dict/ko.ts";
import { zh } from "../../brewery/src/lib/dict/zh.ts";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, "..", "assets", "dict");

/** 함수는 "{0}", "{1}" … 을 넣어 부른 글로 바꾸고, 나머지는 그대로 둡니다. */
function toJson(value) {
  if (typeof value === "function") {
    const args = Array.from({ length: value.length }, (_, i) => `{${i}}`);
    return value(...args);
  }
  if (Array.isArray(value)) return value.map(toJson);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toJson(v)]));
  }
  return value;
}

mkdirSync(outDir, { recursive: true });
for (const [lang, dict] of Object.entries({ ko, en, zh })) {
  const file = join(outDir, `${lang}.json`);
  writeFileSync(file, JSON.stringify(toJson(dict), null, 2) + "\n", "utf8");
  console.log(`${lang} → ${file}`);
}
