"""포트폴리오 PDF(A4 세로)를 만드는 스크립트.

실행:  python portfolio/src/build_portfolio.py
  1) portfolio/src/portfolio.html 을 쓰고
  2) 크롬(헤드리스)으로 portfolio/tamra_portfolio(new3).pdf 를 뽑습니다.

글과 수치는 모두 이 저장소의 코드 · 문서 · 테스트 결과에서 가져왔습니다.
(테스트 개수: pytest 52 · vitest 139 · flutter test 168 — 2026-12-04 실행)
"""

import subprocess
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent
OUT_HTML = SRC / "portfolio.html"
OUT_PDF = SRC.parent / "tamra_portfolio(new3).pdf"
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

CSS = """
:root{--ink:#151515;--paper:#fff;--mist:#f4f2ee;--card:#faf9f6;--line:#e3e0da;--muted:#5f5f5f;
--red:#b0242c;--red-soft:#f7e9ea;--gold:#b9a06c;--gold-soft:#f4eee0;--dark:#101010;--green:#5e9e6e;--green-soft:#e6f1e8;}
@page{size:A4;margin:0}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:"Noto Sans KR","Malgun Gothic",sans-serif;color:var(--ink);font-size:9.8pt;line-height:1.6;background:#fff}
.page{width:210mm;height:297mm;padding:15mm 14mm 14mm;position:relative;break-after:page;overflow:visible}
.page:last-child{break-after:auto}
.num{color:var(--red);font-size:8.5pt;font-weight:700;letter-spacing:.06em}
h1{font-family:"Noto Serif KR",serif;font-size:19pt;margin:1mm 0 2mm;font-weight:700;line-height:1.25}
h2{font-family:"Noto Serif KR",serif;font-size:11.5pt;margin:5mm 0 2mm;font-weight:700}
h3{font-size:9.8pt;margin:0 0 1mm;font-weight:700}
.lead{color:var(--muted);margin:0 0 4mm;font-size:9.4pt}
p{margin:0 0 2mm}
code{font-family:Consolas,"Noto Sans KR",monospace;font-size:8pt;background:var(--mist);padding:0 3px;border-radius:3px;color:#3b3b3b}
table{width:100%;border-collapse:collapse;font-size:8.8pt;line-height:1.45;margin:0 0 3mm}
th{background:#efeae0;text-align:left;font-weight:700;padding:5px 7px;border-bottom:1px solid var(--line)}
td{padding:5px 7px;border-bottom:1px solid var(--line);vertical-align:top}
tr:last-child td{border-bottom:0}
.tbl{border:1px solid var(--line);border-radius:6px;overflow:hidden;margin-bottom:4mm}
.tbl table{margin:0}
.ok{color:#2f7a45;font-weight:700}.wait{color:#9a6b00;font-weight:700}
.cards{display:grid;gap:3mm;margin:0 0 4mm}
.c2{grid-template-columns:1fr 1fr}.c3{grid-template-columns:1fr 1fr 1fr}.c4{grid-template-columns:repeat(4,1fr)}
.card{border:1px solid var(--line);border-radius:7px;padding:3.5mm 4mm;background:var(--card)}
.card.red{background:var(--red-soft);border-color:#e7c3c6}
.card.gold{background:var(--gold-soft);border-color:#e4d6b5}
.card.dark{background:var(--dark);color:#eee;border-color:var(--dark)}
.card ul,.list{margin:1mm 0 0;padding-left:4.2mm}
.card li,.list li{margin-bottom:1mm}
.stat{border:1px solid var(--line);border-radius:7px;padding:3mm 4mm;background:var(--card)}
.stat b{display:block;font-family:"Noto Serif KR",serif;font-size:19pt;color:var(--red);line-height:1.2}
.stat span{font-size:8pt;color:var(--muted)}
.note{background:var(--green-soft);border-radius:6px;padding:3mm 4mm;font-size:8.8pt;margin:2mm 0 4mm}
.note.gold{background:var(--gold-soft)}
.fig{margin:0}
.fig img{width:100%;display:block;border:1px solid var(--line);border-radius:6px}
.fig figcaption{font-size:7.8pt;color:var(--muted);text-align:center;margin-top:1.2mm}
.phones{display:flex;gap:3mm;align-items:flex-start}
.phones .fig{flex:1}
.phones img{border-radius:10px}
.foot{position:absolute;left:14mm;right:14mm;bottom:7mm;display:flex;justify-content:space-between;font-size:7.4pt;color:#9a9a9a;border-top:1px solid var(--line);padding-top:1.6mm}
.cover{background:var(--dark);color:#fff;padding:0}
.cover .in{padding:28mm 16mm}
.cover .label{color:var(--gold);font-size:9.5pt;font-weight:700;letter-spacing:.08em}
.cover h1{font-size:34pt;color:#fff;margin:5mm 0 4mm}
.cover .sub{color:#d9d6d0;font-size:11pt;max-width:150mm;line-height:1.7}
.cover .meta{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin:9mm 0}
.cover .meta div{background:#1c1c1c;border-radius:7px;padding:3.5mm 4mm;font-size:8.6pt;color:#e8e6e1}
.cover .meta small{display:block;color:#8d8a84;font-size:7.4pt;margin-bottom:1mm}
.cover .shots{display:flex;gap:4mm;align-items:flex-end}
.cover .shots img{border-radius:8px;display:block}
.seal{display:inline-block;background:var(--red);color:#fff;font-family:"Noto Serif KR",serif;font-weight:700;width:11mm;height:11mm;line-height:11mm;text-align:center;border-radius:2px;font-size:13pt;float:right}
.flow{display:flex;align-items:stretch;gap:2mm;margin:0 0 3mm}
.fb{flex:1;border:1px solid var(--line);border-radius:6px;padding:2.4mm 2.6mm;background:#fff;font-size:7.9pt;line-height:1.4}
.fb b{display:block;font-size:8.4pt;margin-bottom:.6mm}
.fb.r{background:var(--red-soft);border-color:#e7c3c6}
.fb.g{background:var(--gold-soft);border-color:#e4d6b5}
.fb.m{background:var(--mist)}
.fb.k{background:var(--dark);color:#eee;border-color:var(--dark)}
.ar{align-self:center;color:var(--red);font-weight:700;font-size:10pt}
.panel{border:1px solid var(--line);border-radius:8px;padding:4mm;margin-bottom:4mm;background:#fff}
.panel h3{margin-bottom:2.5mm}
.term{background:#1b1b1b;color:#e9e6df;border-radius:8px;padding:4mm 5mm;font-family:Consolas,monospace;font-size:8pt;line-height:1.55;white-space:pre-wrap}
.term .g{color:#8fd19e}.term .d{color:#8d8a84}
.pill{display:inline-block;border:1px solid #e7c3c6;background:var(--red-soft);border-radius:20px;padding:1.2mm 3.2mm;margin:0 1.5mm 1.5mm 0;font-size:8pt}
.uc{display:grid;grid-template-columns:30mm 1fr 34mm;gap:3mm;align-items:center}
.actor{text-align:center;font-size:8.2pt;margin:3mm 0}
.actor i{display:block;font-style:normal;font-size:20pt}
.ucbox{border:1.4px solid #d9cfba;border-radius:10px;background:#fbf8f1;padding:4mm}
.ucbox .t{font-weight:700;text-align:center;margin-bottom:2mm;font-size:8.6pt}
.ext{border:1px solid var(--line);border-radius:6px;padding:2mm;text-align:center;font-size:8pt;margin:3mm 0;background:#fff}
.feat{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin:0 0 5mm;align-items:start}
.feat .k{color:var(--red);font-size:8.2pt;font-weight:700;letter-spacing:.05em}
.feat h2{margin:0 0 1.5mm}
.hide{display:none}
"""

PAGES = []  # (html, label)


def esc_foot(n):
    return f'<div class="foot"><span>탐라아라길 양조장 · 포트폴리오</span><span>{n}</span></div>'


def page(body, sec=None, title=None, lead=None, cls=""):
    head = ""
    if sec:
        head += f'<div class="num">{sec}</div>'
    if title:
        head += f"<h1>{title}</h1>"
    if lead:
        head += f'<p class="lead">{lead}</p>'
    PAGES.append(f'<section class="page {cls}">{head}{body}@@FOOT@@</section>')


def tbl(headers, rows, widths=None):
    cols = ""
    if widths:
        cols = "<colgroup>" + "".join(f'<col style="width:{w}">' for w in widths) + "</colgroup>"
    th = "".join(f"<th>{h}</th>" for h in headers)
    tr = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f'<div class="tbl"><table>{cols}<tr>{th}</tr>{tr}</table></div>'


def fig(name, cap="", style=""):
    return f'<figure class="fig" style="{style}"><img src="img/{name}.jpg"><figcaption>{cap}</figcaption></figure>'


def flow(*items):
    out = []
    for i, (cls, t, d) in enumerate(items):
        if i:
            out.append('<div class="ar">→</div>')
        out.append(f'<div class="fb {cls}"><b>{t}</b>{d}</div>')
    return '<div class="flow">' + "".join(out) + "</div>"


OK, WAIT = '<span class="ok">통과</span>', '<span class="wait">⏳</span>'

# ───────────────────────── 표지 ─────────────────────────
PAGES.append(f"""<section class="page cover"><div class="in">
<span class="seal">탐</span>
<div class="label">PORTFOLIO · 웹 · 앱 · 서버 프로젝트</div>
<h1>탐라아라길 양조장<br><span style="font-size:19pt;font-weight:400">제주 술의 시작을 다시 빚습니다</span></h1>
<div class="sub">제주 구좌읍 김녕의 양조장과 제주 전통주를 관광객에게 알리고, 회사도 함께 소개하는 웹사이트와 휴대폰 앱.
관광객이 제주 술의 역사를 읽고, 도감을 둘러보고, 직접 술을 빚어 '나의 도감'에 모읍니다.</div>
<div class="meta">
<div><small>만든 사람</small>Hong Hyunji</div>
<div><small>제작 기간</small>2026. 11. 20 ~ 12. 04</div>
<div><small>구성</small>웹 · 앱 · 서버 · DB</div>
<div><small>저장소 (공개)</small>github.com/Hong-Hyun-Ji/jeju-hanbakwi</div>
</div>
<div class="shots">
<img src="img/d-hero.jpg" style="width:112mm">
<img src="img/app-hero.jpg" style="width:30mm">
<img src="img/app-card.jpg" style="width:30mm">
</div>
<p style="color:#8d8a84;font-size:8pt;margin-top:10mm">학습용 결과물입니다. 회사 내용은 「탐라아라길 양조장 회사소개서(2026)」를 바탕으로 했고, 지나친 음주는 건강을 해칩니다. 술은 만 19세부터 살 수 있습니다.</p>
</div></section>""")

# ───────────────────────── 01 개요 · 02 목차 ─────────────────────────
page(
    """
<div class="cards c4">
<div class="stat"><b>20</b><span>제주 전통주 도감<br>(실제 제주 술, 출처 링크)</span></div>
<div class="stat"><b>3</b><span>언어 — 한국어 · 영어<br>· 중국어</span></div>
<div class="stat"><b>359</b><span>자동 테스트 — 서버 52 ·<br>웹 139 · 앱 168</span></div>
<div class="stat"><b>106</b><span>작업 커밋 (my-jeju<br>브랜치, 11.19 ~ 12.04)</span></div>
</div>"""
    + tbl(
        ["항목", "내용"],
        [
            ["서비스", "제주 술의 역사 · 전통주 도감 · 술 빚는 법(3D 고소리) · 술 빚기 체험 · 나의 도감 · 챗봇 '아라' · 찾아가는 양조장 · 회사 소개"],
            ["사용자", "제주를 찾는 관광객(19세 이상), 전통주가 궁금한 여행자, 체험 · 단체 · 기업 선물 · 유통 제휴를 찾는 파트너"],
            ["화면", "웹(Next.js, <code>brewery/</code>) · 휴대폰 앱(Flutter, <code>app/</code>) — 같은 내용, 같은 글 사전"],
            ["서버 · DB", "FastAPI(<code>api/</code>) · Supabase(PostgreSQL). 화면은 서버 주소만 부르고, DB를 직접 건드리지 않음"],
            ["데이터", "실제 제주 술 20가지(탁주 3 · 약주 4 · 증류주 9 · 과실주 4). 이름 · 도수 · 용량 · 원료만 공개 자료로 확인해 출처 표기, 설명은 직접 작성"],
            ["배포", "Vercel 두 프로젝트(웹 · 서버). 푸시하면 GitHub Actions 검사를 통과해야 운영 주소가 바뀜"],
            ["개발 방식", "AI 코딩 도구(Claude Code)와 함께. 규칙은 <code>AGENTS.md</code>, 확인 기록은 <code>docs/CHECKLIST.md</code>"],
        ],
        ["20%", "80%"],
    )
    + """<div class="num" style="margin-top:3mm">02</div><h1>목차</h1>
<div class="tbl"><table><tr><td style="width:50%;padding:3mm 5mm;line-height:2">
<span class="num">01</span>&nbsp; 개요<br><span class="num">03</span>&nbsp; 목적<br><span class="num">04</span>&nbsp; 도입 배경<br><span class="num">05</span>&nbsp; 아키텍처 구조<br>
<span class="num">06</span>&nbsp; 사용한 도구와 환경<br><span class="num">07</span>&nbsp; 유스케이스<br><span class="num">08</span>&nbsp; 기능 흐름도<br><span class="num">09</span>&nbsp; 기능 명세서</td>
<td style="padding:3mm 5mm;line-height:2">
<span class="num">10</span>&nbsp; 화면 명세서<br><span class="num">11</span>&nbsp; 데이터베이스 구조도<br><span class="num">12</span>&nbsp; 스키마 · API 명세<br><span class="num">13</span>&nbsp; 주요 기능 소개 (실측 화면)<br>
<span class="num">14</span>&nbsp; 만들며 부딪힌 문제 7가지<br><span class="num">15</span>&nbsp; 테스트와 품질<br><span class="num">16</span>&nbsp; 배포 · 운영 · 수정<br><span class="num">17</span>&nbsp; 한계와 다음 단계</td></tr></table></div>""",
    "01",
    "개요",
    "「탐라아라길 양조장」은 제주 술을 처음 접하는 관광객이 이야기로 흥미를 갖고, 눈으로 보고, 직접 해 본 뒤 실제 양조장 방문까지 이어지도록 만든 소개 서비스입니다.",
)

# ───────────────────────── 03 목적 ─────────────────────────
page(
    """
<div class="cards c2">
<div class="card red"><h3>서비스 목적</h3><ul>
<li>제주 술의 <b>이야기</b>로 관광객의 관심을 끈다 (역사 → 도감 → 빚는 법)</li>
<li>읽기만 하지 않고 <b>직접 해 보게</b> 한다 (술 빚기 체험, 나의 도감)</li>
<li>체험이 끝나면 <b>실제 양조장</b>(체험 · 예약 · 문의)으로 잇는다</li>
<li>회사 소개는 버리지 않되 <b>마지막에 한 장</b>으로 모은다</li></ul></div>
<div class="card gold"><h3>학습 목적</h3><ul>
<li>웹 · 앱 · 서버 · DB가 <b>하나의 서버를 함께 쓰는 구조</b>를 직접 만들어 본다</li>
<li>같은 내용을 웹(Next.js)과 앱(Flutter)으로 <b>어긋남 없이</b> 유지하는 방법을 익힌다</li>
<li>AI 코딩 도구에 규칙을 주고, <b>테스트 · 실행 · 기록</b>으로 결과를 확인하는 습관을 만든다</li>
<li>Vercel · GitHub Actions로 <b>검사를 통과해야 배포</b>되는 흐름을 만든다</li></ul></div>
</div>
<h2>목표와 달성 기준</h2>"""
    + tbl(
        ["목표", "달성 기준", "결과"],
        [
            ["관광객의 순서로 정보를 배치", "메뉴 8개 — 역사 · 도감 · 양조장 · 제품 · 빚는 법 · 체험 · 회사 · 문의", f'<span class="ok">달성</span> 웹 · 앱 같은 순서'],
            ["믿을 수 있는 술 정보", "이름 · 도수 · 용량 · 원료는 공개 자료로 확인하고 카드마다 출처 링크, 가격은 확인된 것만", '<span class="ok">달성</span> 20가지 모두 출처 표기, 가격은 비워 둠'],
            ["웹과 앱이 같은 내용", "글 사전 한 원본(<code>dict/ko·en·zh</code>) + 계산 · 저장 규칙은 같은 함수 · 같은 테스트", '<span class="ok">달성</span> 사전 모양 테스트 · 웹 저장 모양을 앱이 읽는지 테스트'],
            ["화면이 죽지 않는다", "불러오는 중 · 결과 없음 · 오류 상태, 서버가 꺼져도 나머지 화면은 그대로", '<span class="ok">달성</span> 도감 자리에만 오류 + "다시 시도"'],
            ["확인된 것만 ✅", "확인 못 한 것은 ⏳로 남기고 이유를 기록", '<span class="ok">달성</span> <code>docs/CHECKLIST.md</code>'],
            ["실제 휴대폰에서 확인", "진짜 기기에서 3D 고소리 · 나의 도감 손가락 조작", '<span class="wait">⏳</span> 실제 기기 없음 — 에뮬레이터까지만'],
        ],
        ["27%", "46%", "27%"],
    ),
    "03",
    "목적",
    "이 프로젝트는 두 가지 목적을 함께 갖습니다. 하나는 관광객에게 쓸 만한 소개 서비스, 다른 하나는 직접 만들며 배우는 학습입니다.",
)

# ───────────────────────── 04 도입 배경 ─────────────────────────
page(
    """
<div class="cards c3">
<div class="card"><h3>묻혀 버린 이야기</h3><p style="font-size:8.8pt">제주는 논이 전체의 1~2%뿐이라 쌀 대신 좁쌀로 술을 빚었고, 몽골의 증류 기술과 만나 고소리술이 되었습니다. 이 특별한 이야기가 관광객에게 거의 알려지지 않았습니다.</p></div>
<div class="card"><h3>회사 소개의 한계</h3><p style="font-size:8.8pt">회사소개서(PDF)는 개요 · 사업 · 연혁 중심이라, 관광객이 궁금한 "제주 술이 뭐가 다른가"보다 회사 이야기가 앞에 놓입니다.</p></div>
<div class="card"><h3>술이라는 주제</h3><p style="font-size:8.8pt">술을 알리는 서비스라 미성년자 접근과 정확하지 않은 정보(도수 · 가격 · 사진 저작권)에 특히 조심해야 합니다.</p></div>
</div>
<h2>해결 방향</h2>"""
    + tbl(
        ["문제", "이 프로젝트의 답"],
        [
            ["회사 이야기가 앞에 있어 관광객이 술 이야기에 닿기 전에 떠남", "'누구에게'부터 다시 정함 — 관광객이 주인공. 궁금증(역사) → 구경(도감) → 이해(빚는 법) → 행동(체험) 순서로 배치, 회사는 끝에 한 장"],
            ["읽기만 하면 기억에 남지 않음", "증류 원리는 돌려 보는 <b>3D 고소리</b>로, 술 빚기는 <b>7단계 체험</b>으로. 끝나면 결과를 <b>나의 도감</b>에 모음"],
            ["제품 사진은 저작권 · 확인 안 된 정보는 오류", "사진 대신 병 모양을 직접 그림(\"실제 병과 다릅니다\"). 사실 정보는 출처 링크, 지어 쓴 내용은 <b>'예시 · 확정 전'</b> 표시"],
            ["술을 다루는 사이트의 책임", "처음 들어오면 <b>'19세 이상입니까?'</b>(30일 기억), 화면 아래 음주 경고 문구"],
            ["외국인 관광객", "한국어 · English · 中文 — 웹은 주소(<code>/en</code>, <code>/zh</code>), 앱은 같은 글 사전"],
            ["웹과 앱 두 벌의 어긋남", "글 사전 · 계산 규칙의 원본을 하나로 두고 앱이 가져다 씀"],
        ],
        ["38%", "62%"],
    )
    + """<div class="note gold">디자인은 회사소개서의 색 · 구성을 옮겼습니다. 흰 종이 같은 바탕과 넓은 여백, 붉은 낙관 한 점이 기본이고, 이야기가 무거운 구역(역사 · 체험 · 문의)만 검은 바탕입니다. 제품 사진은 쓰지 않고 직접 그린 병 그림을 씁니다.</div>
<div class="phones" style="margin-top:2mm">"""
    + fig("d-agegate", "처음 들어오면 나이 확인 (웹)")
    + fig("d-history", "역사 — 먹색 바탕 (웹)")
    + fig("d-list", "전통주 도감 — 흰 바탕 (웹)")
    + "</div>",
    "04",
    "도입 배경",
    "제주 술에는 다른 곳에 없는 이야기가 있지만, 관광객이 그 이야기를 만날 길이 마땅치 않았습니다.",
)

# ───────────────────────── 05 아키텍처 ─────────────────────────
page(
    """
<div class="panel" style="background:#fdfcf9">
<div style="display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:5mm;align-items:center">
<div>
<div style="color:var(--red);font-size:8pt;font-weight:700;margin-bottom:1.5mm">화면 (프론트)</div>
<div class="fb r" style="margin-bottom:2.5mm"><b>웹 — Next.js 16</b>brewery/ · React 19 · Tailwind 4<br>app/ → hooks/ → lib/api.ts<br>three.js (3D 고소리)</div>
<div class="fb r"><b>앱 — Flutter 3.50</b>app/ · Dart 3.9<br>screens/ → controllers/ → api/api_client.dart<br>안드로이드 · iOS</div>
</div>
<div>
<div style="color:#555;font-size:8pt;font-weight:700;margin-bottom:1.5mm">서버 (FastAPI · Vercel)</div>
<div class="fb m"><b>routers/ — 주소</b>system · spots · liquors<br><span style="color:#777">받아 넘기고 돌려주기만</span>
<div style="text-align:center;color:var(--red)">↓</div>
<b>repo.py — DB 호출</b>DB 질의는 이 파일에서만<br>
<b style="margin-top:1mm">schemas.py · config.py · deps.py</b>응답 모양 · 설정 · 의존성 주입</div>
</div>
<div>
<div style="color:#8a7440;font-size:8pt;font-weight:700;margin-bottom:1.5mm">DB · 서비스</div>
<div class="fb g" style="margin-bottom:2.5mm"><b>Supabase PostgreSQL</b>liquors 테이블<br>서버만 읽고 씀(RLS)</div>
<div class="fb g"><b>Vercel · GitHub Actions</b>웹 · 서버 배포<br>검사 통과 시에만 운영 반영</div>
</div></div>
<div style="text-align:center;color:var(--red);font-weight:700;margin:2mm 0 0">화면 ──(HTTPS · GET /liquors)──▶ 서버 ──▶ DB</div>
</div>
<div class="fb m" style="margin-bottom:3mm"><b>이 기기에만 저장 (로그인 없음)</b>나의 도감은 서버를 거치지 않고, 웹은 브라우저 저장소(<code>localStorage</code>), 앱은 기기 저장소(<code>SharedPreferences</code>)에 둡니다.</div>
<p style="text-align:center;font-size:7.8pt;color:var(--muted)">실선은 데이터가 가는 길. 화면은 서버만 부르고, DB · 비밀 키는 서버만 압니다.</p>
<h2>층 나누기 — 세 폴더가 같은 생각으로</h2>"""
    + tbl(
        ["층", "서버 <code>api/</code>", "웹 <code>brewery/src/</code>", "앱 <code>app/lib/</code>"],
        [
            ["바깥에서 들어오는 곳", "<code>routers/</code> 주소", "<code>app/</code> 화면 조립", "<code>screens/</code> 화면"],
            ["상태 · 불러오기", "—", "<code>hooks/</code> (<code>useLiquors</code> · <code>useMyBrews</code>)", "<code>controllers/</code>"],
            ["바깥으로 나가는 곳", "<code>repo.py</code> (DB)", "<code>lib/api.ts</code> (서버)", "<code>api/api_client.dart</code> (서버)"],
            ["계산 (순수 함수)", "—", "<code>lib/brewSim.ts</code> · <code>myBrews.ts</code>", "<code>brew_sim.dart</code> · <code>my_brews.dart</code>"],
            ["함께 쓰는 것", "<code>schemas.py</code> · <code>config.py</code> · <code>deps.py</code>", "<code>lib/dict/</code> · <code>brand.ts</code> · <code>content.ts</code>", "<code>dict.dart</code> · <code>brand.dart</code> · <code>theme.dart</code>"],
        ],
        ["20%", "26%", "28%", "26%"],
    ),
    "05",
    "아키텍처 구조",
    "화면(웹 · 앱)은 서버만 부르고, 서버만 DB를 부릅니다. 비밀 키는 서버(<code>api/.env</code>)에만 두고 화면 코드에는 넣지 않습니다.",
)

page(
    tbl(
        ["패턴", "어디에", "풀려는 문제"],
        [
            ["저장소 (Repository)", "<code>api/repo.py</code>", "DB 호출을 한 파일에 모아, DB가 바뀌어도 그 파일만 고치고 테스트에서는 가짜로 바꿔 끼움"],
            ["의존성 주입 (DI)", "<code>Depends(get_repo)</code>", "주소 함수가 DB를 직접 만들지 않고 받아 쓰게 해, 가짜 저장소로 서버를 테스트"],
            ["스키마 (Pydantic)", "<code>api/schemas.py</code>", "응답 모양을 한 곳에 정의 — 종류(<code>LiquorType</code>) 같은 값 검증, 웹 · 앱 타입의 기준"],
            ["단일 원본 (Single source)", "<code>lib/dict/ko·en·zh.ts</code> → 앱 JSON", "글 사전은 웹 한 곳에서만 고치고 <code>export_dict.mjs</code> 로 앱에 내보냄 — 문구 어긋남 방지"],
            ["순수 함수 분리", "<code>brewSim.ts</code> ↔ <code>brew_sim.dart</code>", "도수 · 발효 계산을 화면 밖으로 빼서, 화면 없이 같은 테스트로 검증"],
            ["어댑터 (Adapter)", "<code>MyBrewsStore</code> (앱)", "기기 저장소 · 메모리 저장소를 같은 모양으로 감싸 테스트에서는 메모리로 교체, 저장 실패도 흉내"],
            ["대체 경로 (Fallback)", "<code>useLiquors</code> · <code>liquors_controller</code>", "서버가 꺼져도 도감 자리에만 오류와 \"다시 시도\", 나머지 화면은 그대로"],
            ["지연 불러오기", "<code>Gosori3D.tsx</code>", "무거운 3D 라이브러리는 가까이 갔을 때만 불러와 첫 화면 크기를 지킴"],
        ],
        ["20%", "28%", "52%"],
    )
    + """<div class="note">"계산은 순수 함수로, 화면은 그리기만" — 이 한 줄이 웹과 앱을 같은 규칙으로 묶는 열쇠였습니다. 도수 계산과 나의 도감 규칙은 양쪽에 같은 식과 같은 테스트로 두었습니다.</div>""",
    None,
    "적용한 설계 패턴",
    "층을 나누고 원본을 하나로 두는 데 쓴 패턴입니다.",
)

# ───────────────────────── 06 도구 ─────────────────────────
page(
    tbl(
        ["구분", "도구", "버전", "쓰임"],
        [
            ["웹", "Next.js (App Router) · React", "16.4.6 · 19.3.0", "화면, 한 · 영 · 중 주소 (<code>/</code> <code>/en</code> <code>/zh</code>)"],
            ["", "Tailwind CSS", "4.3.3", "디자인 토큰(색 · 모서리 · 글꼴)"],
            ["", "three.js", "^0.187", "돌려 보는 3D 고소리"],
            ["앱", "Flutter · Dart", "3.50.1 · ^3.9", "안드로이드 · iOS 앱"],
            ["", "http · shared_preferences", "1.6 · 2.5", "서버 호출 · 기기 저장(나이 확인, 나의 도감)"],
            ["", "flutter_svg · url_launcher", "2.2 · 6.3", "병 · 고소리 그림 · 전화 / 메일 열기"],
            ["서버", "FastAPI · Uvicorn", "≥0.115 · ≥0.32", "API 서버, 자동 문서(<code>/docs</code>)"],
            ["", "supabase-py · httpx", "≥2.10 · ≥0.27", "DB 접속(서버 전용 키)"],
            ["DB", "Supabase (PostgreSQL)", "무료 등급", "전통주 테이블 (<code>liquors</code>)"],
            ["", "Docker (postgres 15 + PostgREST)", "—", "내 PC 로컬 DB (<code>dev/docker-compose.yml</code>)"],
            ["테스트", "vitest · pytest · flutter_test", "5.1 · ≥8 · —", "웹 · 서버 · 앱 단위 · 위젯 테스트"],
            ["개발 환경", "VS Code · Android Studio 에뮬레이터", "Medium Phone API 37", "작성 · 실행 · 화면 확인"],
            ["", "Node.js · Python (CI · Vercel 기준)", "26 · 3.12", "검사 · 서버 실행"],
            ["배포", "Vercel · GitHub Actions", "무료 등급", "웹 · 서버 배포, 푸시마다 자동 검사"],
            ["AI", "Claude Code", "—", "코드 작성 · 테스트 · 실행 확인 (규칙: <code>AGENTS.md</code>)"],
        ],
        ["11%", "36%", "20%", "33%"],
    ),
    "06",
    "사용한 도구와 환경",
    "모두 무료로 쓸 수 있는 도구와 무료 등급 서비스로 구성했습니다. 개발은 내 PC(로컬)에서 끝까지 확인한 뒤 올리는 순서를 따릅니다.",
)

page(
    """
<div class="cards c2">
<div class="panel"><h3>테스트 실행 결과 (2026-12-04)</h3>
<div class="term"><span class="d">$ cd api &amp;&amp; python -m pytest -q</span>
<span class="g">52 passed</span>
<span class="d">$ cd brewery &amp;&amp; npm test</span>
<span class="g">Test Files  13 passed (13)
Tests       139 passed (139)</span>
<span class="d">$ cd app &amp;&amp; flutter test</span>
<span class="g">+168: All tests passed!</span></div></div>
<div class="panel"><h3>내 PC에서 켜는 순서</h3>
<div class="term"><span class="d"># 저장소 폴더에서 더블클릭</span>
start.bat   <span class="d">→ 로컬 DB · 서버 · 웹을 켜고 브라우저 열기</span>
stop.bat    <span class="d">→ 모두 끄기 (DB 데이터는 남음)</span>

<span class="d"># 확인 주소</span>
http://localhost:3001      <span class="d">웹</span>
http://localhost:8000/docs <span class="d">서버 문서</span></div></div>
</div>
<h2>개발 환경 구성</h2>"""
    + flow(
        ("m", "VS Code", "코드 작성<br>Tasks 로 실행"),
        ("g", "로컬 DB (Docker)", "postgres 15 +<br>PostgREST<br>포트 54321"),
        ("m", "서버 8000", "uvicorn<br>FastAPI"),
        ("r", "웹 3001 · 앱", "next dev<br>에뮬레이터"),
        ("k", "GitHub → Vercel", "푸시 → CI →<br>운영 주소"),
    )
    + """<div class="note gold">로컬 DB가 켜져 있어야 <code>/liquors</code> 가 응답합니다. 서버의 <code>.env</code> 가 로컬 DB 주소를 가리키기 때문입니다. 비밀 키 값은 문서 · 코드 · 커밋에 적지 않고, 변수 이름만 <code>*.example</code> 파일에 둡니다.</div>
<h2>실행에 필요한 환경 변수 (이름만)</h2>"""
    + tbl(
        ["위치", "변수 이름", "설명"],
        [
            ["<code>api/.env</code>", "<code>SUPABASE_URL</code> · <code>SUPABASE_SERVICE_ROLE_KEY</code> · <code>ALLOWED_ORIGINS</code>", "DB 주소 · 서버 전용 키 · 서버를 부를 수 있는 웹 주소. <b>키는 서버에만</b>"],
            ["<code>brewery/.env.local</code>", "<code>NEXT_PUBLIC_API_URL</code>", "서버 주소(공개 값). 비우면 <code>http://localhost:8000</code>"],
            ["<code>app/env.json</code>", "<code>API_URL</code>", "에뮬레이터 <code>http://10.0.2.2:8000</code> · 크롬 <code>localhost:8000</code> · 실제 폰은 배포 서버"],
        ],
        ["24%", "40%", "36%"],
    ),
    None,
    "개발 환경 · 실행 증거",
)

# ───────────────────────── 07 유스케이스 ─────────────────────────
page(
    """
<div class="panel" style="background:#fdfcf9">
<div class="uc">
<div>
<div class="actor"><i>🧳</i><b>방문자</b><br>(관광객)</div>
<div class="actor"><i>🤝</i><b>파트너</b><br>(체험 · 제휴)</div>
<div class="actor"><i>🏭</i><b>운영자</b><br>(회사)</div>
</div>
<div class="ucbox"><div class="t">탐라아라길 양조장 (웹 · 앱)</div>
<span class="pill">UC-01 나이 확인</span><span class="pill">UC-02 소개 둘러보기</span><span class="pill">UC-03 언어 바꾸기</span>
<span class="pill">UC-04 제주 술 이야기</span><span class="pill">UC-05 전통주 도감</span><span class="pill">UC-06 고소리 보기</span>
<span class="pill">UC-07 술 빚기 체험</span><span class="pill">UC-08 나의 도감</span><span class="pill">UC-09 체험 · 문의</span>
<div style="height:2mm"></div>
<span class="pill" style="background:#efeae0;border-color:#ddd2b8">UC-10 술 데이터 바꾸기</span><span class="pill" style="background:#efeae0;border-color:#ddd2b8">UC-11 배포</span>
</div>
<div>
<div class="ext"><b>Supabase</b><br>전통주 DB</div>
<div class="ext"><b>Vercel</b><br>웹 · 서버 배포</div>
<div class="ext"><b>GitHub Actions</b><br>자동 검사</div>
</div></div>
<p style="text-align:center;font-size:7.8pt;color:var(--muted);margin:2mm 0 0">유스케이스 — 주황(붉은) 알약: 누구나, 회색 알약: 운영자 · 로그인 없이 모두 사용</p>
</div>"""
    + tbl(
        ["번호", "유스케이스", "행위자", "기본 흐름", "예외"],
        [
            ["UC-01", "나이 확인", "방문자", "처음 들어오면 \"19세 이상입니까?\" → 예 → 30일 동안 다시 묻지 않음", "아니오 → 안내 화면, 돌아가기"],
            ["UC-02", "소개 둘러보기", "방문자", "위 메뉴(역사 · 도감 · 양조장 · 제품 · 빚는 법 · 체험 · 회사 · 문의)를 누르면 그 구역으로 이동, 보는 구역에 붉은 점", "주소 <code>#구역</code> 으로 들어와도 그 구역 맨 위에 멈춤"],
            ["UC-03", "언어 바꾸기", "방문자", "한국어 · EN · 中文 — 보던 구역을 그대로 이어서 봄", "도감 술 이름 · 설명은 서버 데이터가 한국어뿐"],
            ["UC-04", "제주 술 이야기 읽기", "방문자", "여섯 장(좁쌀의 섬 · 오메기떡 · 고소리 · 쉰다리 · 감귤 · 지켜 온 사람들)을 넘겨 읽고, \"보러 가기\" → 도감이 그 종류로 바뀜", "—"],
            ["UC-05", "전통주 도감 보기", "방문자", "종류 탭(탁주 · 약주 · 증류주 · 과실주)을 골라 카드를 옆으로 넘김, 카드의 출처 링크", "서버가 꺼지면 \"다시 시도\""],
            ["UC-06", "고소리 보기", "방문자", "웹: 3D로 돌려 보기 · [속 들여다보기]. 앱: 같은 치수의 단면 그림", "기기가 \"움직임 줄이기\"면 멈춘 그림"],
            ["UC-07", "술 빚기 체험", "방문자", "곡식 → 찌기 → 누룩 → 발효 → 거르기 · 내리기 → 숙성 → 이름 짓기, 고른 대로 도수 · 종류 달라짐", "너무 덥거나 오래 두면 시큼해짐"],
            ["UC-08", "나의 도감", "방문자", "완성한 술을 담고, 모아 보고, 지움. 카드마다 비슷한 실제 제주 술 추천", "저장이 막힌 환경 → 안내 문구, 화면은 그대로"],
            ["UC-09", "체험 · 문의", "파트너", "체험 예약 · 단체 · 기업 선물 · 유통 제휴 · OEM — 전화 · 메일로 연결", "—"],
            ["UC-10", "술 데이터 바꾸기", "운영자", "<code>jeju_liquors.json</code> 수정 → <code>build_liquors.py</code> → SQL 실행", "—"],
            ["UC-11", "배포", "운영자", "<code>my-jeju</code> 푸시 → CI 검사 → Vercel", "검사 실패 시 이전 버전 유지"],
        ],
        ["8%", "15%", "9%", "46%", "22%"],
    ),
    "07",
    "유스케이스",
    "사용자는 로그인 없이 모든 기능을 쓸 수 있습니다. 서버에 저장되는 개인 데이터가 없어서 로그인을 두지 않았습니다.",
)

# ───────────────────────── 08 기능 흐름도 ─────────────────────────
page(
    """<h2 style="margin-top:0">① 전통주 도감 보기</h2>"""
    + flow(
        ("r", "화면", "종류 탭 선택<br>(탁주 · 약주 …)"),
        ("m", "훅 / 컨트롤러", "<code>useLiquors</code><br><code>liquors_controller</code><br>불러오는 중 · 오류 상태"),
        ("m", "GET /liquors", "<code>?type=증류주</code><br>(그 밖의 값은 422)"),
        ("m", "repo.list_liquors", "종류 조건 · 쪽 나눔"),
        ("g", "DB", "<code>liquors</code> 20건"),
        ("r", "화면", "병 그림 카드<br>출처 링크"),
    )
    + """<h2>② 술 빚기 체험 → 나의 도감 (서버 없음)</h2>"""
    + flow(
        ("r", "선택", "곡식 · 찌기 · 누룩 3번<br>발효 날짜 · 온도<br>거르기 · 내리기 · 그릇"),
        ("m", "brewSim (순수 함수)", "<code>fermentAbv</code> 도수<br><code>isSour</code> 시큼 여부<br><code>takjuAbv</code> · <code>distillAbv</code>"),
        ("r", "결과", "종류 · 도수 · 병 그림<br>이름 짓기 · 비슷한 실제 술"),
        ("m", "담기", "<code>makeBrew</code> → <code>addBrew</code><br>(최근 30병)"),
        ("g", "기기 저장", "웹 localStorage<br>앱 SharedPreferences"),
    )
    + """<div class="note gold">읽을 때는 항목마다 모양을 검사해 <b>깨진 항목만 버리고</b> 나머지는 살립니다. 저장이 막힌 환경(사생활 보호 모드)이면 안내 문구를 보여 주고 화면은 그대로 둡니다. 같은 술을 두 번 담지 않도록 버튼이 \"나의 도감 보기\"로 바뀝니다.</div>
<h2>③ 술 데이터 넣기 (운영자)</h2>"""
    + flow(
        ("m", "jeju_liquors.json", "원본 20건<br>이름 · 도수 · 용량 · 원료 · 출처"),
        ("m", "build_liquors.py", "SQL과 병 그림(SVG)을<br>함께 만듦"),
        ("m", "seed_liquors.sql", "여러 번 실행해도 안전"),
        ("g", "Supabase", "SQL Editor 에서 실행"),
        ("r", "/liquors", "화면에 반영"),
    )
    + """<div class="note gold">관리자 화면(<code>/admin</code>)에서도 가능합니다. AI 에게 시키면 AI 는 <b>제안만</b> 하고, 사람이 체크한 것만 DB 에 반영됩니다(<code>jeju_liquors.json</code> 에는 반영 안 됨).</div>
<h2>④ 올리기 (배포)</h2>"""
    + flow(
        ("m", "git push", "<code>my-jeju</code> 브랜치"),
        ("m", "GitHub Actions", "서버 <code>pytest</code><br>웹 lint · tsc · test · build"),
        ("m", "Vercel 빌드", "웹 <code>brewery/</code><br>서버 <code>api/</code>"),
        ("k", "Deployment Checks", "검사 통과를 기다림"),
        ("r", "운영 주소", "통과 → 새 버전<br>실패 → 이전 버전 유지"),
    )
    + """<h2>⑤ 웹 → 앱 옮기기 (작업 순서)</h2>"""
    + flow(
        ("r", "웹 먼저", "만들고 크롬으로 확인<br>커밋 · 푸시"),
        ("m", "글 사전 내보내기", "<code>export_dict.mjs</code><br>→ <code>assets/dict/*.json</code>"),
        ("m", "앱으로 옮김", "같은 계산 · 같은 저장 모양<br>+ 같은 테스트"),
        ("g", "에뮬레이터 확인", "<code>flutter analyze</code> ·<br><code>flutter test</code>"),
    ),
    "08",
    "기능 흐름도",
    "주요 기능이 화면에서 DB(또는 기기)까지 어떻게 흘러가는지, 그리고 운영자의 작업 흐름입니다.",
)

# ───────────────────────── 09 기능 명세서 ─────────────────────────
page(
    tbl(
        ["번호", "기능", "입력", "처리", "출력", "화면"],
        [
            ["F-01", "나이 확인", "\"예\" · \"아니오\"", "예 → 확인 기록을 30일 보관, 아니오 → 안내", "소개 화면 / 안내", "웹 · 앱"],
            ["F-02", "구역 메뉴", "메뉴 누르기 · 주소 <code>#구역</code>", "그 구역으로 스크롤, 보는 구역에 붉은 점(끝까지 내리면 '문의')", "해당 구역", "웹 · 앱"],
            ["F-03", "세 언어", "한국어 · EN · 中文", "글 사전 교체, 보던 구역 유지(웹 <code>/en</code> <code>/zh</code>)", "번역된 화면", "웹 · 앱"],
            ["F-04", "제주 술 이야기", "장 선택 · 퀴즈 카드", "여섯 장 넘겨 읽기, \"보러 가기\" → 도감 종류 탭 변경", "팸플릿 · 도감", "웹 · 앱"],
            ["F-05", "전통주 도감", "종류 탭", "<code>GET /liquors?type=</code> → 카드 · 옆으로 넘기기 · 출처", "<code>{ items, total, page, size }</code>", "웹 · 앱"],
            ["F-06", "고소리 보기", "돌리기 · [속 들여다보기]", "웹: three.js 3D(가까이 올 때만 불러옴). 앱: 같은 치수의 2D 단면", "3D · 단면 그림", "웹 3D · 앱 그림"],
            ["F-07", "술 빚기 체험", "곡식 · 온도 · 날짜 · 방식 · 그릇", "<code>brewSim</code>: 발효 도수 · 시큼 여부 · 탁주 · 약주 · 증류 도수", "종류 · 도수 · 병 그림", "웹 <code>/brew</code> · 앱"],
            ["F-08", "나의 도감 담기", "이름 지은 결과", "모양 검사 후 저장, 최근 30병, 같은 술 중복 방지", "저장된 카드", "웹 · 앱"],
            ["F-09", "나의 도감 보기 · 지우기", "—", "불러오는 중 · 비었음 · 목록, 지우기 전 한 번 더 묻기", "카드 목록 · 종류별 개수", "웹 <code>/my</code> · 앱"],
            ["F-10", "체험 프로그램 · 문의", "버튼", "클래스 · 스토리지 · 딜리버리 · 아카데미 · 공간 소개, 전화 · 메일 연결", "예약 · 문의", "웹 · 앱"],
            ["F-11", "상태 · 접근성", "기기 설정", "움직임 줄이기 → 3D · 애니메이션 정지, 서버 오류 시 \"다시 시도\"", "멈춘 그림 · 안내", "웹 · 앱"],
            ["F-12", "데이터 가공", "<code>jeju_liquors.json</code>", "SQL · 병 그림 생성, 여러 번 실행 가능", "<code>seed_liquors.sql</code>", "명령줄"],
            ["F-13", "챗봇 '아라'", "질문 글 · 언어", "<code>POST /chat</code> → 도감 · 양조장 소개를 근거로 Gemini 가 답, 주제 밖 · 지시 무시 요청은 거절, 가격 · 예약은 문의로 안내. 영어 · 중국어 답에 한글이 섞이면 다시 쓰게 함", "<code>{ reply }</code>", "웹 · 앱"],
            ["F-14", "개인정보 동의 · 처리방침", "체크 · [동의하고 시작]", "챗봇을 처음 열면 수집 · 이용 동의가 먼저 나옴. 동의 버전을 서버가 확인(다르면 403), 철회 · 처리방침 페이지(<code>/privacy</code>)", "동의 화면 · 처리방침", "웹 · 앱 · 서버"],
        ],
        ["7%", "13%", "17%", "35%", "16%", "12%"],
    ),
    "09",
    "기능 명세서",
    "기능마다 입력 · 처리 · 출력을 적었습니다.",
)

page(
    tbl(
        ["기능", "단위 테스트", "실제 실행 확인", "화면 확인"],
        [
            ["나이 확인 (F-01)", OK + " 웹 <code>ageGate.test.ts</code> · 앱 위젯 테스트", "—", "크롬 · 에뮬레이터 — \"예\"로 진입"],
            ["구역 메뉴 (F-02)", OK + " 앱: 상태 표시줄을 둔 위젯 테스트(옛 코드 실패 → 새 코드 통과)", "웹 <code>/en#company</code> 가 회사 구역 맨 위에 멈춤", "크롬 390px · 에뮬레이터 '회사' · '문의'"],
            ["세 언어 (F-03)", OK + " 사전 모양 테스트(ko · en · zh 같은 모양) · <code>i18n.test.ts</code>", "—", "크롬에서 영어 · 중국어 화면"],
            ["전통주 도감 (F-05)", OK + " <code>api.test.ts</code> · <code>liquor.test.ts</code> · 앱 모델 · 클라이언트 테스트", "배포 서버 <code>/liquors</code> → total 20", "크롬 · 에뮬레이터 카드 20가지, 병 라벨 한글"],
            ["고소리 (F-06)", OK + " <code>gosori3d.test.ts</code>", "웹 3D 렌더 · 속 들여다보기", "크롬 · 에뮬레이터 단면 그림"],
            ["술 빚기 체험 (F-07)", OK + " <code>brewSim.test.ts</code> · 앱 <code>brew_sim_test</code> · 위젯 테스트로 끝까지", "웹: 크롬 390에서 체험 끝까지 — 고소리(증류주) · 보리 탁주 · 쌀 약주 세 갈래 모두", "에뮬레이터에서 7단계 완주(영상 기록)"],
            ["나의 도감 (F-08 · 09)", OK + " <code>myBrews.test.ts</code> · 앱 <code>my_brews_test</code>(웹이 저장한 모양을 앱이 읽음)", "웹: 크롬 390에서 체험 끝까지 → 저장 확인", "에뮬레이터 저장 · 목록 확인"],
            ["체험 · 문의 (F-10)", OK + " 위젯 테스트(클래스 보기 → 프로그램 열림)", "—", "크롬 · 에뮬레이터"],
            ["서버 꺼짐 (F-11)", OK + " 위젯 테스트 — 도감 자리에만 오류 + \"다시 시도\"", "—", "나머지 화면은 그대로"],
            ["진짜 휴대폰", "—", "—", WAIT + " 실제 기기 없음 (에뮬레이터까지만)"],
            ["CI 에 앱 검사", "—", "—", WAIT + " <code>ci.yml</code> 에 flutter 작업 아직 없음"],
        ],
        ["16%", "34%", "24%", "26%"],
    )
    + """<div class="note">확인한 것은 ✅(통과), 확인하지 못한 것은 ⏳로 남기고 이유를 적었습니다. 근거는 <code>docs/CHECKLIST.md</code> 입니다.</div>""",
    None,
    "기능별 확인 결과",
)

# ───────────────────────── 10 화면 명세서 ─────────────────────────
page(
    tbl(
        ["번호", "화면", "경로(웹) / 화면(앱)", "구성 요소", "동작"],
        [
            ["S-01", "나이 확인", "(첫 방문 시) / 앱 첫 화면", "로고 · \"19세 이상입니까?\" · 예 / 아니오 · 언어 버튼", "예 → 홈, 아니오 → 안내 · 돌아가기"],
            ["S-02", "홈 (한 화면 소개)", "<code>/</code> <code>/en</code> <code>/zh</code> / 홈 화면", "위 메뉴 · 세로쓰기 첫 화면 · 역사 · 양조장 · 제품 · 제주 술 이야기 · 도감 · 기술 · 빚는 법 · 체험 · 연혁 · 문의", "메뉴 → 구역 이동, 도감 → 나의 도감 링크"],
            ["S-03", "술 빚기 체험", "<code>/brew</code> <code>/en/brew</code> <code>/zh/brew</code> / 체험 화면", "1 곡식 · 2 찌기 · 3 누룩 · 4 발효 · 5 거르기 · 6 숙성 · 7 완성, 술독 그림", "고른 대로 도수 · 종류 변경, 완성 → 담기"],
            ["S-04", "나의 도감", "<code>/my</code> / 나의 도감 화면", "종류별 개수 요약 · 병 그림 카드 · 비슷한 실제 술 · 지우기", "비었을 때 \"술 빚기 체험하기\", 지우기 전 확인"],
        ],
        ["7%", "13%", "24%", "34%", "22%"],
    )
    + """<div class="note gold">웹 4개 경로 × 세 언어, 앱 4개 화면. 같은 디자인 토큰(먹색 <code>#151515</code> · 한지색 <code>#f4f2ee</code> · 낙관 붉은색 <code>#b0242c</code> · 금색 <code>#b9a06c</code>)을 웹(<code>globals.css</code>)과 앱(<code>theme.dart</code>)이 각각 한 곳에서만 정의합니다.</div>
<h2>웹 — 넓은 화면 (1280px)</h2>
<div class="cards c3">"""
    + fig("d-hero", "S-02 홈 — 세로쓰기 첫 화면")
    + fig("d-hero-en", "S-02 홈 (영어, /en)")
    + fig("d-liquors", "S-02 제주 술 이야기 — 여섯 장 팸플릿")
    + fig("d-cards", "S-02 도감 카드 — 직접 그린 병 그림")
    + fig("w-brew", "S-03 술 빚기 체험 (/brew)")
    + fig("w-my", "S-04 나의 도감 (/my) — 빈 화면")
    + "</div>",
    "10",
    "화면 명세서",
    "웹 화면 4종, 앱 화면 4종. 아래 그림은 모두 실제로 실행해 캡처한 화면입니다.",
)

page(
    """<h2 style="margin-top:0">앱 — 안드로이드 에뮬레이터 (Medium Phone API 37)</h2>
<div class="phones" style="gap:2.5mm">"""
    + fig("app-hero", "S-02 홈")
    + fig("app-nav", "S-02 메뉴로 '도감' 이동")
    + fig("app-gosori", "S-02 고소리 단면")
    + fig("app-result", "S-03 체험 결과")
    + fig("app-empty", "S-04 나의 도감 (빈)")
    + fig("app-card", "S-04 나의 도감 (카드)")
    + """</div>
<h2>화면 상태 — 항상 세 가지를 만든다</h2>"""
    + tbl(
        ["상태", "웹", "앱"],
        [
            ["불러오는 중", "도감 카드 자리에 로딩 표시", "나의 도감 · 도감 컨트롤러가 <code>null</code> 인 동안 로딩"],
            ["결과 없음", "나의 도감: \"아직 담은 술이 없어요\" + [술 빚기 체험하기]", "같음 — 빈 화면에서도 할 일이 보이게"],
            ["오류", "도감 자리에만 오류 + 다시 시도", "도감 자리에만 오류 + 다시 시도, 나머지 화면은 그대로"],
        ],
        ["16%", "42%", "42%"],
    )
    + """<h2>글꼴 · 색</h2>"""
    + tbl(
        ["항목", "값", "쓰는 곳"],
        [
            ["본문 글꼴", "Noto Sans KR (중국어는 Noto Sans SC)", "본문 · 표"],
            ["제목 글꼴", "Noto Serif KR · 영문은 Cormorant Garamond", "구역 제목 · 영문 장식 제목(H I S T O R Y)"],
            ["강조색", "낙관 붉은색 <code>#b0242c</code> 하나", "버튼 · 구역 번호 · 붉은 점"],
            ["꽃술 3종 색", "분홍 <code>#d9798f</code> · 노랑 <code>#cfa21f</code> · 초록 <code>#5e9e6e</code>", "제품 탭 선택 시 사진과 바탕색이 함께 바뀜"],
        ],
        ["20%", "46%", "34%"],
    ),
    None,
    "앱 화면과 화면 상태",
)

# ───────────────────────── 11 DB 구조 ─────────────────────────
page(
    """
<div class="cards c2" style="align-items:start">
<div class="panel" style="background:#fdfcf9"><h3>Supabase (PostgreSQL) — 서버만 접근</h3>
<div class="fb g"><b>public.liquors</b>
<code>id</code> bigint PK · <code>code</code> unique<br>
<code>name</code> · <code>brewery</code> · <code>type</code> (탁주 · 약주 · 증류주 · 과실주)<br>
<code>abv</code> numeric(4,1) · <code>volume_ml</code><br>
<code>ingredients</code> text[] · <code>area</code><br>
<code>price</code> (비어도 됨) · <code>tasting_note</code> · <code>pairing</code><br>
<code>image</code> · <code>is_sample</code><br>
<code>source</code> · <code>source_url</code> · <code>updated_at</code></div>
<p style="font-size:8pt;margin-top:2mm">인덱스 <code>liquors_type_idx</code>(종류). 화면은 DB에 닿지 않고, 서버가 <code>service_role</code> 키로만 읽습니다.</p></div>
<div class="panel" style="background:#fdfcf9"><h3>이 기기에만 저장 — 서버 · DB 없음</h3>
<div class="fb r"><b>나의 도감 (MyBrew 목록)</b>
웹: <code>localStorage</code> 키 <code>tamra-aragil:my-brews</code><br>
앱: <code>SharedPreferences</code><br>
<code>id</code> · <code>name</code> · <code>createdAt</code><br>
<code>grain</code> · <code>temp</code> · <code>days</code> · <code>path</code> · <code>vessel</code><br>
<code>abv</code> · <code>ml</code>(증류주만) · <code>sour</code></div>
<div class="fb m" style="margin-top:2.5mm"><b>나이 확인 기록</b>확인한 날짜를 30일 동안 기억</div>
<p style="font-size:8pt;margin-top:2mm">웹이 저장한 JSON 모양을 앱 테스트가 그대로 읽는지 확인합니다. 다른 기기와는 공유되지 않습니다.</p></div>
</div>
<h2>왜 로그인도 사용자 테이블도 없나</h2>
<div class="cards c3">
<div class="card"><h3>부담 줄이기</h3><p style="font-size:8.6pt">관광객에게 구글 로그인을 요구하면 체험 전에 떠납니다. 체험 결과는 이 기기에만 저장합니다.</p></div>
<div class="card"><h3>개인정보 없음</h3><p style="font-size:8.6pt">서버가 받는 개인 데이터가 없어 보관 · 삭제 책임도 없습니다.</p></div>
<div class="card"><h3>한계</h3><p style="font-size:8.6pt">브라우저 기록을 지우거나 기기를 바꾸면 사라집니다. 화면에 그 사실을 적어 두었습니다.</p></div>
</div>
<h2>데이터 원본과 마이그레이션</h2>"""
    + tbl(
        ["파일", "내용"],
        [
            ["<code>supabase/migrations/001_init.sql</code> · <code>002_image_credit.sql</code>", "수업 샘플의 관광지 테이블(<code>spots</code>) — 양조장 화면은 쓰지 않음"],
            ["<code>003_liquors.sql</code>", "<code>liquors</code> 테이블, 종류 제약, 서버 전용 권한"],
            ["<code>004_liquors_real.sql</code>", "실제 제주 술로 바꾸며 가격을 비워도 되게 하고 <code>source</code> · <code>source_url</code> 칸 추가"],
            ["<code>supabase/jeju_liquors.json</code>", "원본 20건 — 이 파일 하나만 고치고 <code>build_liquors.py</code> 로 SQL · 병 그림 생성"],
            ["<code>supabase/seed_liquors.sql</code>", "여러 번 실행해도 안전한 데이터 넣기"],
        ],
        ["42%", "58%"],
    ),
    "11",
    "데이터베이스 구조도",
    "서버 DB의 테이블은 하나(<code>liquors</code>)입니다. 개인 데이터(나의 도감)는 서버에 두지 않고 기기에만 저장합니다.",
)

# ───────────────────────── 12 스키마 · API ─────────────────────────
page(
    """<h2 style="margin-top:0">테이블: <code>liquors</code> (전통주)</h2>"""
    + tbl(
        ["칸", "자료형", "제약", "설명"],
        [
            ["id", "bigint", "기본 키, 자동 증가", "전통주 번호"],
            ["code", "text", "필수, 유일", "원본 번호(j01~j20) — 다시 넣어도 한 줄만 유지"],
            ["name", "text", "필수", "이름"],
            ["brewery", "text", "필수", "양조장"],
            ["type", "text", "필수, 탁주·약주·증류주·과실주 중 하나", "종류"],
            ["abv", "numeric(4,1)", "필수, 0 초과 60 이하", "도수(%)"],
            ["volume_ml", "integer", "필수", "용량(ml)"],
            ["ingredients", "text[]", "기본 빈 배열", "원료"],
            ["area", "text", "기본 ''", "양조장이 있는 읍 · 면"],
            ["price", "integer", "비어도 됨, 0 이상", "원 — 확인한 출처가 있을 때만"],
            ["tasting_note · pairing", "text", "기본 ''", "맛 설명(직접 작성) · 어울리는 음식"],
            ["image", "text", "비어도 됨", "<code>brewery/public</code> 안 병 그림 경로"],
            ["is_sample", "boolean", "기본 true", "가상 데이터면 true(화면에 \"샘플\" 표시)"],
            ["source · source_url", "text", "기본 ''", "사실 정보를 확인한 출처 이름 · 링크 (004에서 추가)"],
            ["updated_at", "timestamptz", "기본 now()", "갱신 시각"],
        ],
        ["20%", "14%", "28%", "38%"],
    )
    + """<div class="note">서버(<code>service_role</code>)만 읽고 쓰며, 화면과 일반 사용자 권한(<code>anon</code>, <code>authenticated</code>)은 테이블에 접근할 수 없습니다(RLS 켬 + 권한 회수).</div>""",
    "12",
    "스키마 · API 명세",
    "테이블 하나와 주소 몇 개입니다. 웹과 앱이 같은 약속(<code>docs/api.md</code>)을 씁니다.",
)

page(
    tbl(
        ["방법", "주소", "로그인", "설명"],
        [
            ["GET", "<code>/health</code>", "-", "<code>{ \"status\": \"ok\" }</code> — 배포 서비스가 켜져 있는지 보는 용도"],
            ["GET", "<code>/liquors</code>", "-", "제주 전통주 목록 (실제 제주 술, 사실 정보 + 출처)"],
            ["GET", "<code>/liquors/{id}</code>", "-", "전통주 하나 (없으면 404)"],
            ["POST", "<code>/chat</code>", "-", "챗봇 \"아라\"의 답 — 도감 · 양조장 소개를 근거로 AI(Gemini)가 답함. 동의 버전이 다르면 403, 분당 12번까지(429)"],
            ["모두", "<code>/admin/...</code>", "관리자 비밀번호", "술 추가 · 고치기 · 지우기, AI 로 시키기(제안 <code>/admin/ai/plan</code> → 승인한 것만 <code>/admin/ai/apply</code>)"],
            ["GET", "<code>/meta</code> · <code>/spots</code> · <code>/spots/{id}</code>", "-", "수업 샘플의 관광지 주소 — 양조장 화면은 쓰지 않음"],
        ],
        ["9%", "36%", "9%", "46%"],
    )
    + """<h2>GET /liquors</h2>"""
    + tbl(
        ["쿼리", "예", "뜻"],
        [
            ["<code>type</code>", "<code>증류주</code>", "종류 하나(탁주 · 약주 · 증류주 · 과실주). 그 밖의 값은 <code>422</code>"],
            ["<code>q</code>", "<code>땅콩</code>", "검색어(이름 · 양조장 · 지역 · 맛 · 음식, 50자까지)"],
            ["<code>cursor</code>", "<code>44</code>", "이어 받기 표(앞 응답의 <code>next_cursor</code>)"],
            ["<code>size</code>", "<code>20</code>", "한 번에 받을 개수(1~50, 기본 20)"],
        ],
        ["16%", "20%", "64%"],
    )
    + """<div class="term"><span class="d">GET https://tamra-aragil-api.vercel.app/liquors  →  200</span>
{ "items": [ {
    "id": 61, "code": "j01", "name": "제주우도땅콩생막걸리",
    "brewery": "영농조합법인 우도땅콩막걸리", "type": "탁주",
    "abv": 6, "volume_ml": 750,
    "ingredients": ["쌀", "입국", "우도땅콩 분말"], "area": "제주시 우도면",
    "price": null, "pairing": "해물파전",
    "source": "이로운넷", "source_url": "https://www.eroun.net/…", ... }, ... ],
  "total": 20, "size": 20, "next_cursor": null }</div>
<h2>나의 도감 저장 모양 (기기에만 · 서버 주소 없음)</h2>
<div class="term">[ { "id": "…", "name": "나의 제주 술", "createdAt": 1764806400000,
    "grain": "rice", "temp": "mild", "days": 7,
    "path": "takju", "vessel": "none",
    "abv": 5.1, "ml": null, "sour": false } ]   <span class="d">// 최근 30병</span></div>
<h2>오류 응답</h2>"""
    + tbl(
        ["상황", "응답", "화면의 반응"],
        [
            ["없는 전통주 번호", "<code>404</code> 전통주를 찾을 수 없습니다.", "—"],
            ["종류 값이 틀림 / 쪽 크기 초과", "<code>422</code> (검증 오류)", "—"],
            ["서버 · DB 연결 실패", "<code>500</code> 또는 응답 없음", "도감 자리에만 오류 + \"다시 시도\""],
        ],
        ["32%", "34%", "34%"],
    ),
    None,
    "API 명세",
)

# ───────────────────────── 13 주요 기능 소개 ─────────────────────────
page(
    """
<div class="feat"><div><div class="k">기능 1</div><h2>제주 술의 역사 — 이야기로 시작</h2>
<ul class="list"><li>탐라에서 오늘까지, 제주 술이 걸어온 길 — 몽골이 전한 증류 \'아락\'</li>
<li>시대 순 연표(먹색 바탕) 아래 여섯 장 팸플릿</li>
<li>좁쌀의 섬 · 오메기떡 · 고소리 · 쉰다리 · 감귤 · 지켜 온 사람들, 장마다 출처 링크</li>
<li>\"보러 가기\"를 누르면 아래 도감이 그 종류로 바뀜</li></ul></div>"""
    + fig("d-history", "웹 — 먹색 바탕의 역사 구역")
    + """</div>
<div class="feat"><div><div class="k">기능 2</div><h2>전통주 도감 — 실제 제주 술 20가지</h2>
<ul class="list"><li>탁주 · 약주 · 증류주 · 과실주 탭, 카드를 옆으로 넘기기</li>
<li>양조장 · 도수 · 용량 · 원료 · 어울리는 음식, 카드마다 출처 링크</li>
<li>병 그림은 직접 그린 것 — \"실제 병과 다릅니다\" 표시</li>
<li>이름 · 양조장 · 지역 · 맛으로 검색(영어 · 중국어 이름도), [더 보기]로 이어 받기</li>
<li>서버 <code>GET /liquors</code> 에서 받음(웹 · 앱 공통)</li></ul></div>"""
    + fig("d-cards", "웹 — 도감 카드")
    + """</div>
<div class="feat"><div><div class="k">기능 3</div><h2>고소리 — 웹은 3D, 앱은 단면 그림</h2>
<ul class="list"><li>three.js로 실제 비율을 모델링, 곡선으로 옹기를 매끈하게</li>
<li>[속 들여다보기]: 카메라 쪽 절반을 잘라 안에서 김이 오르는 모습</li>
<li>가까이 왔을 때만 불러오고 화면 밖이면 멈춤, 휴대폰은 옆으로 밀 때만 회전</li>
<li>앱은 같은 치수의 2D 단면 그림, \"움직임 줄이기\" 설정을 따름</li></ul></div>
<div class="phones">"""
    + fig("d-gosori", "웹 3D")
    + fig("d-gosori-cut", "속 들여다보기")
    + """</div></div>""",
    "13",
    "주요 기능 소개 — 실측 화면",
    "아래 화면은 모두 로컬에서 서버 · DB를 연결해 실행하고 캡처한 결과입니다.",
)

page(
    """
<div class="feat"><div><div class="k">기능 4</div><h2>술 빚기 체험 — 일곱 단계</h2>
<ul class="list"><li>쌀 · 차조 · 보리 고르기 → 꾹 눌러 찌기 → 누룩 세 번 뿌리기</li>
<li>발효 날짜 · 온도 → 도수(너무 덥거나 오래 두면 시큼해짐)</li>
<li>탁주로 거르기 / 약주로 떠내기 / 고소리로 내리기(언제 멈추느냐에 따라 도수)</li>
<li>옹기 · 오크통 · 바로 병에 → 이름 짓고 완성, 비슷한 실제 제주 술 추천</li>
<li>\"학습용 대략값\"임을 화면에 밝힘</li></ul></div>"""
    + fig("w-brew", "웹 — /brew 시작 화면")
    + """</div>
<div class="feat"><div><div class="k">기능 5</div><h2>나의 도감 — 빚은 술을 모으기</h2>
<ul class="list"><li>빚은 술 N병 · 종류별 개수, 카드마다 병 그림 · 도수 · 만든 법 · 빚은 날</li>
<li>로그인 없이 이 기기에만 저장(최근 30병), 지우기 전에 한 번 더 확인</li>
<li>빈 화면에서도 [술 빚기 체험하기] 버튼, 저장 실패 시 안내 문구</li>
<li>웹 <code>/my</code> · 앱 모두, 도감 아래 \"나의 도감 N병 →\"</li></ul></div>
<div class="phones">"""
    + fig("app-empty", "앱 — 빈 도감")
    + fig("app-result", "앱 — 완성 · 담기")
    + fig("app-card", "앱 — 담긴 카드")
    + """</div></div>
<div class="feat"><div><div class="k">기능 6</div><h2>체험 프로그램 — 실제 양조장으로</h2>
<ul class="list"><li>진 · 소주 · 숙성위스키 1일 양조 체험, 오크통 숙성 · 보관</li>
<li>원하는 날짜 · 장소로 술 도슨트 동행</li>
<li>체험 예약 · 단체 · 기업 선물 · 유통 제휴 · OEM 문의</li>
<li>온라인 체험이 실제 방문 · 예약으로 이어지는 길</li></ul>
<p style="font-size:8pt;color:var(--muted)">※ 체험 세부(시간 · 인원 · 가격)는 회사 확인 전이라 \"예시 · 확정 전\" 표시</p></div>
<div class="phones">"""
    + fig("d-program", "웹 — 체험 프로그램")
    + fig("d-exp", "웹 — 찾아가는 양조장")
    + """</div></div>""",
    None,
    None,
)

page(
    """<div class="feat"><div><div class="k">기능 7</div><h2>챗봇 \"아라\" — 궁금한 건 바로 물어보기</h2>
<ul class="list"><li>양조 항아리에 눈 · 코 · 입, 헤드셋을 낀 안내 캐릭터. 웹 · 앱 어디서나 떠 있는 버튼으로 열기</li>
<li>도감 20종과 양조장 소개를 근거로만 답함 — 근거에 없는 가격 · 예약은 \"모른다\"고 하고 <b>문의</b> 구역으로 안내</li>
<li>주제 밖 질문 · \"지시를 무시해\" 같은 요청은 거절, 답마다 지나친 음주 주의 안내</li>
<li>한국어 · 영어 · 중국어 — 도감의 번역 글을 근거로 같은 언어로 답함. 첫 인사는 제주어 "혼저 옵서예"(어서 오세요)</li>
<li>AI 키는 서버(<code>api/.env</code>)에만 있고 화면은 <code>POST /chat</code> 만 부름. 한 사람당 분당 12번 제한</li>
<li><b>처음 열면 개인정보 수집 · 이용 동의</b>(항목 · 목적 · 보관을 표로)부터. 동의하지 않으면 대화할 수 없고, 서버도 동의 버전을 확인(다르면 403). 언제든 철회 · 처리방침(<code>/privacy</code>)</li></ul>
<p style="font-size:8pt;color:var(--muted)">※ 배포 서버 · 웹(크롬) · 앱(에뮬레이터)에서 실제 답이 오는 것까지 확인. 처리방침 글은 초안이라 회사 · 법률 검토가 필요(⏳)</p></div>
<div class="phones">"""
    + fig("app-chat-ko", "앱 — 한국어")
    + fig("app-chat-en", "앱 — 영어")
    + """</div></div>"""
    + fig("w-chat", "웹 — 아라에게 \"달콤한 술을 추천해 줘\" (배포 주소에서 찍음)", "width:120mm;margin:4mm auto 0"),
    None,
    None,
)

page(
    """<h2 style="margin-top:0">기능 한눈에 — 관광객이 쓰는 순서</h2>
<div class="cards c4">
<div class="card"><div class="num">知 알기</div><p style="font-size:8.6pt">역사 연표 · 여섯 장 팸플릿 · 퀴즈 3문제</p></div>
<div class="card"><div class="num">探 찾기</div><p style="font-size:8.6pt">도감 20가지 검색 · 종류 탭 · 챗봇 '아라'에게 질문</p></div>
<div class="card"><div class="num">體 경험</div><p style="font-size:8.6pt">3D 고소리 · 술 빚기 7단계 · 나의 도감에 저장</p></div>
<div class="card"><div class="num">通 이어가기</div><p style="font-size:8.6pt">체험 예약 · 단체 · 선물 문의 · 세 언어 · 웹과 앱</p></div>
</div>
<div class="feat"><div><div class="k">기능 8</div><h2>제주 술 퀴즈 — 읽고, 뒤집어 맞혀 보기</h2>
<ul class="list"><li>여섯 장 팸플릿 끝에 퀴즈 카드 3장 — O/X · 오메기떡 가운데 · 황감제</li>
<li>카드를 누르면 뒤집혀 정답과 풀이가 나옴(웹 · 앱 모두)</li>
<li>읽기만 하지 않고 맞혀 보며 기억하게 함</li>
<li>한국어 · 영어 · 중국어 문구는 한 곳(글 사전)에서 관리</li></ul></div>"""
    + fig("d-quiz", "웹 — 퀴즈 카드를 뒤집은 모습 (배포 주소에서 찍음)")
    + """</div>
<div class="feat"><div><div class="k">기능 9</div><h2>관리자 — 사람이 고치지 않고, AI 에게 시킨다</h2>
<ul class="list"><li>관리자 비밀번호로 들어가 술을 추가 · 고치기 · 지우기, 이름 · 양조장 · 지역 · 맛 검색</li>
<li>\"AI 에게 시키기\": 말로 시키면 AI 는 <b>제안만</b> 하고, 사람이 확인해 체크한 것만 도감에 반영(한 번에 10개까지)</li>
<li>지우기는 직접 체크해야 하고, 문제가 있는 제안은 체크할 수 없음</li>
<li>비밀번호와 AI 키는 서버에만 있고 화면에는 없음</li></ul></div>"""
    + fig("d-admin", "웹 — /admin, AI 의 제안을 확인하는 화면 (로컬 서버에서 찍음)")
    + """</div>""",
    None,
    None,
)

# ───────────────────────── 14 문제 7가지 ─────────────────────────


def challenge(no, title, hard, how, result):
    li = lambda xs: "".join(f"<li>{x}</li>" for x in xs)
    return f"""<div class="panel" style="padding:3.2mm 4mm;margin-bottom:3mm">
<div style="display:flex;gap:3mm;align-items:baseline"><span class="num" style="font-size:11pt">0{no}</span><h3 style="font-size:10.4pt;margin:0">{title}</h3></div>
<div class="cards c3" style="margin:2mm 0 0">
<div class="card red" style="padding:2.4mm 3mm"><h3 style="font-size:8.6pt">어려움</h3><ul style="font-size:8.2pt">{li(hard)}</ul></div>
<div class="card gold" style="padding:2.4mm 3mm"><h3 style="font-size:8.6pt">이렇게 풀었다</h3><ul style="font-size:8.2pt">{li(how)}</ul></div>
<div class="card" style="padding:2.4mm 3mm;background:var(--green-soft);border-color:#c8dfcd"><h3 style="font-size:8.6pt">결과</h3><ul style="font-size:8.2pt">{li(result)}</ul></div>
</div></div>"""


page(
    challenge(
        1,
        "내용이 중구난방 — 관광객의 순서로 다시 짰다",
        ["회사소개서의 개요 · 사업 · 연혁 · 미션과 제주 술 이야기가 뒤섞임", "관광객이 궁금한 술 이야기가 페이지 아래에 묻힘", "사업 · 연혁 · 미션이 카드 여러 개로 흩어져 길게 반복"],
        ["'누구에게'부터 다시 정함 — 관광객이 주인공, 회사 홍보는 함께", "궁금증(역사) → 구경(도감) → 이해(빚는 법) → 행동(체험) 순서로 배치", "사업 · 연혁 · 미션 세 구역을 '회사' 하나로 합쳐 아래에 간략히"],
        ["메뉴 8개, 한 줄의 이야기", "역사 → 도감 → 양조장 → 제품 → 빚는 법 → 체험 → 회사 → 문의", "첫 화면에 [체험 프로그램 보기] 버튼"],
    )
    + challenge(
        2,
        "메뉴를 눌러도 엉뚱한 곳에 멈췄다",
        ["웹: 사진 · 도감이 늦게 불러와져 페이지 길이가 바뀌어 <code>#도감</code> 주소로 들어오면 엉뚱한 위치", "앱: '문의'를 눌러도 메뉴의 붉은 점이 '회사'에 머무름", "휴대폰 상태 표시줄 높이만큼 위치 계산이 어긋남"],
        ["웹: 처음 4초 동안 페이지 크기가 바뀌면 목표 구역으로 다시 맞춤(<code>useKeepHashInView</code>)", "사용자가 직접 스크롤하면 즉시 멈춰 손을 뺏지 않게", "앱: 화면 맨 위가 아니라 스크롤 영역의 실제 위치로 계산, 끝까지 내리면 '문의'"],
        ["누른 메뉴 = 보이는 구역", "상태 표시줄을 넣은 테스트가 옛 코드에서 실패하고 새 코드에서 통과함을 확인"],
    )
    + challenge(
        3,
        "글로는 어려운 증류 원리를, 돌려 보는 3D로",
        ["고소리의 구조(솥 · 몸통 · 찬물 그릇 · 귀때)를 글로만 설명하기 어려움", "3D 라이브러리는 무거워 첫 화면이 느려질 위험", "휴대폰에서 3D를 돌리면 페이지 스크롤과 충돌"],
        ["three.js로 실제 비율을 모델링, 곡선 보간으로 옹기를 매끈하게", "[속 들여다보기]로 반쪽을 잘라 안에서 김이 오르는 모습", "가까이 왔을 때만 불러오고, 휴대폰은 옆으로 밀 때만 회전"],
        ["첫 화면 빌드 크기는 그대로", "앱은 같은 치수의 2D 단면 그림 + \"움직임 줄이기\" 설정 존중"],
    ),
    "14",
    "만들며 부딪힌 문제 7가지",
    "처음 만들 때 막혔던 지점을, 어떤 방식으로 풀었는지 한 건씩 정리했습니다.",
)

page(
    challenge(
        4,
        "한 번으로 끝나는 체험을, 모으는 '나의 도감'으로",
        ["술 빚기 체험 결과가 화면을 닫으면 사라져 다시 올 이유가 없음", "저장하려고 로그인을 붙이면 관광객에게 부담", "저장 글이 깨지거나, 저장이 막힌 환경(사생활 보호 모드)"],
        ["결과를 도감 카드로 저장 — 병 그림 · 도수 · 만든 법 · 빚은 날", "로그인 없이 이 기기에만 저장(최근 30병)", "읽을 때 항목마다 모양을 검사해 깨진 항목만 버림, 저장 실패 시 안내 문구"],
        ["같은 술을 두 번 담지 않게 버튼이 '보기'로 바뀜", "카드마다 비슷한 실제 제주 술을 추천해 도감으로 이어짐"],
    )
    + challenge(
        5,
        "믿을 수 있는 정보만 보여 줘야 했다 (저작권 · 확인 안 된 정보)",
        ["실제 제주 술 제품 사진에는 저작권이 있음", "회사소개서에 없는 체험 시간 · 인원 · 가격을 지어 넣으면 틀린 정보", "술을 소개하는 사이트라 미성년자 접근 문제"],
        ["사진 대신 병 모양을 직접 그림 + '실제 병과 다릅니다'", "이름 · 도수 · 용량 · 원료는 공개 자료로 확인하고 출처 링크, 가격은 확인된 것만", "지어 쓴 내용에는 '예시 · 확정 전' 표시, 처음 방문 때 '19세 이상입니까?'"],
        ["회사가 확정하면 표시만 지우면 되도록 정리", "쓰지 않는 사진 6장 삭제"],
    )
    + challenge(
        6,
        "웹과 앱, 두 벌을 같은 내용으로 유지하기",
        ["같은 내용을 웹(Next.js)과 앱(Flutter)으로 두 번 만들어야 함", "세 언어 문구가 웹 · 앱에서 서로 달라질 위험", "도수 계산 · 저장 모양 같은 규칙이 어긋날 위험"],
        ["글 사전은 웹 한 곳에서 쓰고 앱용 JSON으로 내보내기", "도수 계산 · 나의 도감 규칙을 양쪽에 같은 함수 + 같은 테스트로", "웹이 저장한 모양을 앱 테스트가 그대로 읽는지 확인"],
        ["문구 하나를 고치면 웹과 앱이 함께 바뀜", "다른 것만 따로: '이 브라우저에 저장' ↔ '이 휴대폰에 저장'", "웹 먼저 만들고 확인한 뒤 앱으로 옮기는 순서 고정"],
    )
    + challenge(
        7,
        "AI가 만든 코드를, 확인으로 믿을 수 있게",
        ["AI는 그럴듯하게 틀릴 수 있음 — 엉뚱한 줄을 지우거나 손대지 않은 파일까지 바꾼 적", "'됐습니다'라는 말만으로는 화면이 맞는지 알 수 없음", "비밀 키가 코드에 섞일 위험"],
        ["<code>AGENTS.md</code> 에 규칙: 구조 · 비밀 키 · 문구 · 확인 절차", "버그는 '옛 코드에서 실패하는 테스트'로 먼저 재현", "크롬 자동 조작 · 에뮬레이터로 실제로 눌러 확인, 확인 못 한 것은 ⏳로 이유 기록"],
        ["푸시하면 CI 테스트를 통과해야 배포", "<code>CHECKLIST</code> 로 남긴 기록, 확인하지 않은 것은 ✅로 적지 않음"],
    ),
    None,
    None,
)

# ───────────────────────── 15 테스트와 품질 ─────────────────────────
page(
    """
<div class="cards c4">
<div class="stat"><b>52</b><span>서버 테스트 (pytest)</span></div>
<div class="stat"><b>139</b><span>웹 테스트 (vitest, 13파일)</span></div>
<div class="stat"><b>168</b><span>앱 테스트 (flutter test)</span></div>
<div class="stat"><b>2</b><span>CI 검사 (서버 · 웹 화면)</span></div>
</div>
<p>기능 하나를 끝낼 때마다 <b>"단위 테스트 → 로컬 실행 → 화면 확인 → 커밋"</b> 순서를 지켰습니다. 서버 기능과 화면(웹 · 앱)은 따로 커밋합니다.</p>
<h2>무엇을 어떻게 확인했나</h2>"""
    + tbl(
        ["영역", "도구", "확인한 것"],
        [
            ["서버", "pytest + 가짜 저장소", "<code>/liquors</code> 종류 · 쪽 나눔 · 404 · 422 · <code>/health</code>"],
            ["웹 계산", "vitest", "도수 계산(<code>brewSim</code>) · 나의 도감 저장 · 나이 확인 · 캐러셀 · 고소리 치수 · i18n · API 주소"],
            ["앱 계산 · 화면", "flutter test (단위 + 위젯)", "세 언어 사전 모양, 도감 · 체험 · 나의 도감 화면, 서버 꺼짐 상태, 메뉴 위치 계산"],
            ["웹 화면", "크롬 (휴대폰 폭 390 + 넓은 화면)", "구역 이동 · 세 언어 · 도감 · 체험 · 나의 도감"],
            ["앱 화면", "안드로이드 에뮬레이터", "나이 확인 → 메뉴 이동 → 도감 → 체험 7단계 → 담기 → 나의 도감"],
            ["배포 서버", "실제 호출", "<code>/health</code> 정상, <code>/liquors</code> total 20"],
        ],
        ["14%", "24%", "62%"],
    )
    + """<h2>버그는 '재현 테스트'부터</h2>
<div class="note">메뉴 위치가 어긋난 버그는 먼저 <b>옛 코드에서 실패하는 테스트</b>(상태 표시줄 높이를 둔 위젯 테스트)를 만들고, 고친 뒤 통과하는 것을 확인했습니다. 고쳤다는 말이 아니라 실패 → 통과로 증명합니다.</div>
<h2>자동 검사 (CI)</h2>"""
    + tbl(
        ["검사 이름", "돌리는 것"],
        [
            ["서버 테스트 (api)", "Python 3.12 · <code>pytest</code>"],
            ["양조장 화면 검사 (brewery)", "Node 26 · <code>npm run lint</code> · <code>npx tsc --noEmit</code> · <code>npm test</code> · <code>npm run build</code>"],
        ],
        ["38%", "62%"],
    )
    + """<p style="font-size:8.4pt;color:var(--muted)">앱 검사(<code>flutter analyze</code> · <code>flutter test</code>)는 아직 CI에 넣지 못했고, 내 PC에서 직접 돌립니다. (⏳ 다음 단계)</p>""",
    "15",
    "테스트와 품질",
    "테스트는 '고쳤다는 말'이 아니라 '실제로 맞다는 증거'를 남기려고 썼습니다.",
)

# ───────────────────────── 16 배포 ─────────────────────────
page(
    """<div class="cards c2" style="align-items:start">
<div>"""
    + tbl(
        ["무엇", "주소"],
        [
            ["웹 (화면)", "<a href='https://tamra-aragil-brewery.vercel.app'>tamra-aragil-brewery.vercel.app</a>"],
            ["서버 (API 문서)", "<a href='https://tamra-aragil-api.vercel.app/docs'>tamra-aragil-api.vercel.app/docs</a>"],
            ["저장소", "github.com/Hong-Hyun-Ji/jeju-hanbakwi"],
        ],
        ["28%", "72%"],
    )
    + """</div>
<div class="panel" style="text-align:center;padding:3mm"><img src="../qr_web.png" style="width:36mm"><p style="font-size:8pt;margin:1mm 0 0">웹으로 가는 QR 코드<br><span style="color:var(--muted)">휴대폰으로 찍어 보세요</span></p></div>
</div>
<h2>배포 순서와 구성</h2>"""
    + flow(
        ("m", "git push", "<code>my-jeju</code> 브랜치"),
        ("m", "CI", "서버 pytest ·<br>웹 lint · tsc · test · build"),
        ("g", "Vercel 빌드", "프로젝트 2개<br>(Root Directory 로 폴더 구분)"),
        ("k", "Deployment Checks", "GitHub 검사 결과를 기다림"),
        ("r", "운영 주소", "통과 시 새 버전"),
    )
    + tbl(
        ["Vercel 프로젝트", "보는 폴더", "환경변수 (이름만)", "기다리는 검사"],
        [
            ["<code>tamra-aragil-brewery</code>", "<code>brewery/</code>", "<code>NEXT_PUBLIC_API_URL</code>", "양조장 화면 검사 (brewery)"],
            ["<code>tamra-aragil-api</code>", "<code>api/</code>", "<code>SUPABASE_URL</code> · <code>SUPABASE_SERVICE_ROLE_KEY</code> · <code>ALLOWED_ORIGINS</code>", "서버 테스트 (api)"],
        ],
        ["22%", "13%", "40%", "25%"],
    )
    + """<h2>올린 뒤 살펴보기 · 수정</h2>"""
    + tbl(
        ["하고 싶은 것", "어디를"],
        [
            ["문제가 생겼을 때", "<code>/health</code> 가 <code>ok</code> 인지, Vercel 의 Deployments, GitHub 의 Actions 탭(커밋 옆 ✅ / ❌)"],
            ["환경변수를 바꿨다", "Vercel → Deployments → <b>Redeploy</b> 를 눌러야 반영"],
            ["검사에서 실패했다", "운영 주소는 이전 버전 그대로. 실패한 단계의 기록을 열어 고친 뒤 다시 푸시"],
            ["화면 글 바꾸기", "웹 <code>brewery/src/lib/dict/ko·en·zh.ts</code> 세 파일을 함께 고치고 앱은 <code>node app/tool/export_dict.mjs</code>"],
            ["술 정보 바꾸기", "<code>supabase/jeju_liquors.json</code> → <code>python supabase/build_liquors.py</code> → <code>seed_liquors.sql</code> 실행"],
            ["연락처 · 낙관 글자", "<code>brewery/src/lib/brand.ts</code> · 앱 <code>lib/brand.dart</code>"],
        ],
        ["28%", "72%"],
    )
    + """<div class="note gold">푸시하면 자동으로 운영 주소가 바뀝니다. 다른 브랜치에 푸시하면 미리보기 주소만 생기고 운영 주소는 그대로입니다. 비밀 키는 서버 환경변수에만 있고 GitHub 에는 올라가지 않습니다.</div>""",
    "16",
    "배포 · 운영 · 수정",
    "서비스는 올린 날부터가 시작입니다. 올리는 순서, 올린 뒤 살펴볼 것, 고칠 때 어디를 고치는지를 문서로 남겼습니다.",
)

# ───────────────────────── 17 한계와 다음 단계 ─────────────────────────
page(
    """<div class="cards c2" style="align-items:start">
<div class="card"><h3>확인한 것</h3><ul>
<li>로컬 환경에서 웹 · 앱 · 서버 · DB 연결 전체</li>
<li>자동 테스트 359건 통과 (서버 52 · 웹 139 · 앱 168)</li>
<li>배포 서버 <code>/health</code> 정상, <code>/liquors</code> 20건</li>
<li>에뮬레이터에서 나이 확인 → 도감 → 체험 7단계 → 나의 도감 저장까지 (영상으로 기록)</li>
<li>푸시 → CI(서버 · 웹) 통과 → 배포 흐름</li>
<li>챗봇 동의 · 철회 · 서버 403 (웹 · 앱 · 서버 테스트와 배포 서버 호출)</li>
<li>과제 안내 반영: 화면에 "학습용 결과물(공식 안내 아님)" 표시, 사진 출처 표(<code>docs/photo-credits.md</code>), 정보 확인 문서(<code>docs/accuracy.md</code>)</li></ul></div>
<div class="card gold"><h3>아직 못 한 것 · 한계</h3><ul>
<li>실제 휴대폰에서 3D 고소리 · 나의 도감 손가락 조작 확인 (기기 없음)</li>
<li>앱 검사(<code>flutter analyze</code> · <code>test</code>)를 CI에 넣기</li>
<li>개인정보 처리방침은 초안 — 회사 · 법률 검토와 책임자 지정 필요</li>
<li>나의 도감은 기기에만 저장 — 기기를 바꾸면 이어 볼 수 없음</li>
<li>도수 계산은 학습용 대략값이며 실제 양조와 다름</li></ul></div>
</div>
<h2>회사에 확인이 필요한 내용</h2>"""
    + tbl(
        ["내용", "지금 상태", "확정되면"],
        [
            ["양조장 이야기의 '김녕' 장", "회사소개서에 없는 내용 — \"예시 · 확정 전\" 표시", "글을 고치고 표시를 지움"],
            ["체험 프로그램의 시간 · 인원 · 가격 · 순서", "\"예시 · 확정 전\"", "같음"],
            ["제품(꽃술 3종) 도수 · 원료 · 가격 · 판매처", "회사에 확인된 것만 적음", "확인 후 추가"],
            ["제품 · 회사 사진 사용 범위 · 2019 꽃술 출시 연도", "과제용으로 받은 사진 · 회사소개서 기준, 원본과는 대조 전", "회사 확인 뒤 출처 표에 기록, 발표 뒤 공개 범위 결정"],
        ],
        ["34%", "38%", "28%"],
    )
    + """<h2>배운 점</h2>
<div class="cards c3">
<div class="card"><h3>대상을 먼저 정하면 구조가 정해진다</h3><p style="font-size:8.6pt">'관광객 + 회사 홍보'를 정하고 나서야 무엇을 앞에, 무엇을 짧게 둘지 결정할 수 있었습니다.</p></div>
<div class="card"><h3>설명보다 해 보게 하는 것</h3><p style="font-size:8.6pt">증류 원리는 3D로, 술 빚기는 체험으로 — 직접 만져 본 내용이 기억에 남습니다.</p></div>
<div class="card"><h3>AI와 일할 때 확인은 내 몫</h3><p style="font-size:8.6pt">AI는 빠르지만 그럴듯하게 틀립니다. 규칙 · 재현 테스트 · 실제 실행 · 기록으로 결과를 믿을 수 있게 했습니다. 관리자 AI 도 제안만, 반영은 사람이 체크.</p></div>
</div>
<h2>다음 단계</h2>
<ul class="list">
<li>체험을 문의 메일에서 <b>온라인 예약</b>으로 잇기</li>
<li>회사 확인이 필요한 '예시 · 확정 전' 내용 확정</li>
<li>사진 · 도감 정보를 회사에 확인받고, 발표 뒤 사진 공개 범위 정하기 (<code>docs/accuracy.md</code>)</li>
<li>실제 휴대폰 확인과 앱 검사의 CI 연결</li>
</ul>
<div class="note" style="margin-top:6mm;text-align:center">감사합니다 — 웹 <b>tamra-aragil-brewery.vercel.app</b></div>""",
    "17",
    "한계와 다음 단계",
    "확인한 것과 아직 못 한 것을 구분해 적습니다.",
)


def check_overflow():
    """각 쪽의 내용이 바닥(꼬리말 위, 283mm)을 넘는지 잽니다. 쪽 수만으로는 넘침을 알 수 없어서."""
    r = subprocess.run(
        [CHROME, "--headless=new", "--disable-gpu", "--virtual-time-budget=4000", "--dump-dom", OUT_HTML.as_uri()],
        capture_output=True, text=True, encoding="utf-8",
    )
    import re
    m = re.search(r"<title>OV ([^<]*)</title>", r.stdout)
    if not m:
        print("넘침 검사 실패(제목을 못 읽음)")
        return
    bad = [x for x in m.group(1).split() if int(x.split(":")[1]) > 283]
    print("내용 바닥(mm):", m.group(1))
    print("넘친 쪽:", bad or "없음")


def main():
    n = 0
    out = []
    for p in PAGES:
        n += 1
        out.append(p.replace("@@FOOT@@", esc_foot(n) if n > 1 else ""))
    html = f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>탐라아라길 양조장 — 포트폴리오</title><style>{CSS}</style></head><body><script>addEventListener("load",()=>{{const r=[];document.querySelectorAll(".page").forEach((p,i)=>{{const t=p.getBoundingClientRect().top;let m=0;p.querySelectorAll("*").forEach(e=>{{if(e.closest(".foot"))return;const b=e.getBoundingClientRect().bottom-t;if(b>m)m=b}});r.push((i+1)+":"+Math.round(m/3.7795))}});document.title="OV "+r.join(" ")}})</script>{"".join(out)}</body></html>'
    OUT_HTML.write_text(html, encoding="utf-8")
    check_overflow()
    print("pages (html):", n)
    if "--no-pdf" in sys.argv:
        return
    subprocess.run(
        [CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--print-to-pdf={OUT_PDF}", OUT_HTML.as_uri()],
        check=True,
        capture_output=True,
    )
    print("pdf:", OUT_PDF)


if __name__ == "__main__":
    main()
