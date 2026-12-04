"""전통주 도감 데이터 만들기: supabase/jeju_liquors.json 하나에서 두 가지를 만듭니다.

  1) supabase/seed_liquors.sql   — DB 에 넣는 SQL (로컬 Docker · Supabase SQL Editor 에서 실행)
  2) brewery/public/bottles/*.svg — 카드에 쓰는 술병 그림

제품 사진은 저작권이 있어 쓰지 않습니다. 종류별 병 모양에 이름 · 도수만 적은 그림을 직접 그립니다.
술을 더하거나 고칠 때는 JSON 만 고친 뒤 이 파일을 실행하세요:  python supabase/build_liquors.py
"""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "supabase" / "jeju_liquors.json"
SEED = ROOT / "supabase" / "seed_liquors.sql"
BOTTLES = ROOT / "brewery" / "public" / "bottles"

# 종류별 병 모양과 색. 실제 제품 병을 따라 그리지 않고, 종류를 알아보는 정도로만 단순하게.
SHAPES = {
    # 막걸리: 통통한 페트병
    "탁주": dict(
        body="M146 432 Q146 444 158 444 L242 444 Q254 444 254 432 L254 250 Q254 214 226 206 L222 150 L178 150 L174 206 Q146 214 146 250 Z",
        cap=(176, 128, 48, 24), liquid=("#efe9dc", 0.95), fill_top=230, bg="#f4f1ea", accent="#cdbb94", label_y=300,
    ),
    # 약주: 가늘고 긴 병
    "약주": dict(
        body="M160 432 Q160 444 172 444 L228 444 Q240 444 240 432 L240 262 Q240 228 214 220 L212 118 L188 118 L186 220 Q160 228 160 262 Z",
        cap=(185, 98, 30, 22), liquid=("#e8d79a", 0.7), fill_top=280, bg="#f5f2e8", accent="#c9b26a", label_y=310,
    ),
    # 증류주: 어깨가 각진 투명한 병
    "증류주": dict(
        body="M150 432 Q150 444 162 444 L238 444 Q250 444 250 432 L250 230 L226 206 L222 128 L178 128 L174 206 L150 230 Z",
        cap=(174, 104, 52, 26), liquid=("#dfe7ea", 0.55), fill_top=250, bg="#eef1f1", accent="#8fa3a8", label_y=300,
    ),
    # 과실주: 와인병
    "과실주": dict(
        body="M156 432 Q156 444 168 444 L232 444 Q244 444 244 432 L244 270 Q244 214 214 196 L212 112 L188 112 L186 196 Q156 214 156 270 Z",
        cap=(185, 92, 30, 24), liquid=("#e8a33d", 0.7), fill_top=268, bg="#f8f0e4", accent="#e0a24a", label_y=320,
    ),
}

NOTE = "그림 · 실제 병과 다릅니다"


def wrap(name: str, width: int = 7) -> list[str]:
    """라벨 안에 들어가도록 이름을 두 줄 이내로 나눕니다. 띄어쓰기가 없는 긴 이름은 글자 수로 자릅니다."""
    words = []
    for w in name.split():
        words += [w[i : i + width] for i in range(0, len(w), width)]
    lines, cur = [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > width:
            lines.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    if cur:
        lines.append(cur)
    if len(lines) > 2:
        lines = [lines[0], " ".join(lines[1:])]
    return lines


def bottle_svg(item: dict) -> str:
    s = SHAPES[item["type"]]
    name = item["name"]
    # 라벨 줄바꿈을 직접 정하고 싶으면 JSON 에 "label": ["첫 줄", "둘째 줄"] 을 적습니다.
    lines = item.get("label") or wrap(name)
    lx, lw = 152, 96
    ly = s["label_y"]
    lh = 44 + 20 * len(lines)
    size = 15 if max(len(l) for l in lines) <= 5 else 13
    texts = "".join(
        f'<text x="200" y="{ly + 26 + i * 20}" text-anchor="middle" font-family="Noto Serif KR, serif" font-size="{size}" fill="#23201c">{html.escape(l)}</text>'
        for i, l in enumerate(lines)
    )
    abv = item["abv"]
    abv_text = f"{abv:g}%"
    cx, cy, cw, ch = s["cap"]
    color, op = s["liquid"]
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500" role="img" aria-label="{html.escape(name)} 병 그림">
  <defs>
    <clipPath id="b"><path d="{s['body']}"/></clipPath>
    <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.35" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="400" height="500" fill="{s['bg']}"/>
  <path d="M0 452 Q100 420 200 438 T400 444 L400 500 L0 500 Z" fill="{s['accent']}" opacity="0.18"/>
  <ellipse cx="200" cy="448" rx="76" ry="9" fill="#23201c" opacity="0.12"/>
  <path d="{s['body']}" fill="#ffffff" fill-opacity="0.6" stroke="#23201c" stroke-opacity="0.35" stroke-width="2"/>
  <g clip-path="url(#b)">
    <rect x="130" y="{s['fill_top']}" width="140" height="200" fill="{color}" opacity="{op}"/>
    <rect x="130" y="90" width="140" height="360" fill="url(#g)"/>
  </g>
  <rect x="{cx}" y="{cy}" width="{cw}" height="{ch}" rx="4" fill="#1e2321"/>
  <rect x="{lx}" y="{ly}" width="{lw}" height="{lh}" rx="6" fill="#fbf8f3" stroke="#a3313a" stroke-width="1.5"/>
  {texts}
  <text x="200" y="{ly + lh - 12}" text-anchor="middle" font-family="Noto Sans KR, sans-serif" font-size="12" fill="#6b655c">{abv_text}</text>
  <text x="20" y="485" font-family="Noto Sans KR, sans-serif" font-size="11" fill="#6b655c">{NOTE}</text>
</svg>
"""




def sql_text(value) -> str:
    """SQL 글자 값. 작은따옴표는 두 번 적어 깨지지 않게 합니다. None 은 null."""
    if value is None:
        return "null"
    return "'" + str(value).replace("'", "''") + "'"


def sql_json(value) -> str:
    """jsonb 값. 번역(i18n)이 없으면 null. 작은따옴표는 sql_text 와 같은 방식으로 막습니다."""
    if value is None:
        return "null"
    return sql_text(json.dumps(value, ensure_ascii=False)) + "::jsonb"


def sql_row(item: dict) -> str:
    ingredients = "array[" + ",".join(sql_text(x) for x in item["ingredients"]) + "]::text[]"
    price = "null" if item["price"] is None else str(int(item["price"]))
    values = [
        sql_text(item["code"]), sql_text(item["name"]), sql_text(item["brewery"]), sql_text(item["type"]),
        f"{item['abv']:g}", str(item["volume_ml"]), ingredients, sql_text(item["area"]), price,
        sql_text(item["tasting_note"]), sql_text(item["pairing"]), sql_text(f"/bottles/{item['code']}.svg"),
        "false", sql_text(item["source"]), sql_text(item["source_url"]), sql_json(item.get("i18n")),
    ]
    return "  (" + ", ".join(values) + ")"


def build_seed(items: list[dict]) -> str:
    rows = ",\n".join(sql_row(x) for x in items)
    return f"""-- seed_liquors.sql — 제주 전통주 {len(items)}건 (실제로 제주에서 빚는 술)
-- 이 파일은 supabase/build_liquors.py 가 supabase/jeju_liquors.json 에서 만듭니다. 직접 고치지 말고 JSON 을 고치세요.
-- 이름 · 양조장 · 도수 · 용량 · 원료는 공개 자료(source_url)에서 확인했고, 설명 글은 직접 썼습니다. 영어 · 중국어는 i18n 칸(AI 번역 초안).
-- 003 · 004 · 005 다음에 실행합니다. 같은 code 는 덮어쓰므로 여러 번 실행해도 안전합니다.

-- 예전 가상 샘플(s01~s40)은 지웁니다.
delete from public.liquors where is_sample;

insert into public.liquors
  (code, name, brewery, type, abv, volume_ml, ingredients, area, price, tasting_note, pairing, image, is_sample, source, source_url, i18n)
values
{rows}
on conflict (code) do update set
  name = excluded.name, brewery = excluded.brewery, type = excluded.type, abv = excluded.abv,
  volume_ml = excluded.volume_ml, ingredients = excluded.ingredients, area = excluded.area,
  price = excluded.price, tasting_note = excluded.tasting_note, pairing = excluded.pairing,
  image = excluded.image, is_sample = excluded.is_sample, source = excluded.source,
  source_url = excluded.source_url, i18n = excluded.i18n, updated_at = now();
"""


if __name__ == "__main__":
    items = json.loads(DATA.read_text(encoding="utf8"))
    SEED.write_text(build_seed(items), encoding="utf8", newline="\n")
    BOTTLES.mkdir(parents=True, exist_ok=True)
    for item in items:
        (BOTTLES / f"{item['code']}.svg").write_text(bottle_svg(item), encoding="utf8", newline="\n")
    print(f"{len(items)}건: {SEED.relative_to(ROOT)}, {BOTTLES.relative_to(ROOT)}/")
