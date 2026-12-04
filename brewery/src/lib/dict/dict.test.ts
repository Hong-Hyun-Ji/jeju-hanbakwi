import { describe, expect, it } from "vitest";
import { TONE_CLASS } from "@/lib/carousel";
import { CRAFT_IMAGES, FLOWER_ASSETS } from "@/lib/content";
import { LANGS } from "@/lib/i18n";
import { LIQUOR_TYPES } from "@/lib/liquor";
import { getDict } from "./index";

const ko = getDict("ko");

// 세 언어의 글 사전이 같은 모양인지 봅니다. 한 언어에만 항목을 더하면 화면이 어긋나므로 여기서 막습니다.
describe.each(LANGS)("글 사전 (%s)", (lang) => {
  const t = getDict(lang);

  it("메뉴 id 와 순서가 한국어와 같습니다", () => {
    expect(t.nav.map((n) => n.id)).toEqual(ko.nav.map((n) => n.id));
  });

  it("목록 길이가 한국어와 같습니다", () => {
    expect(t.history.items).toHaveLength(ko.history.items.length);
    expect(t.story.chapters).toHaveLength(ko.story.chapters.length);
    expect(t.overview.rows).toHaveLength(ko.overview.rows.length);
    expect(t.flowers.items.map((f) => f.id)).toEqual(ko.flowers.items.map((f) => f.id));
    expect(t.craft.items).toHaveLength(CRAFT_IMAGES.length);
    expect(t.process.steps).toHaveLength(ko.process.steps.length);
    expect(t.program.items).toHaveLength(ko.program.items.length);
    expect(t.program.day).toHaveLength(ko.program.day.length);
    expect(t.milestones.items).toHaveLength(ko.milestones.items.length);
  });

  it("챗봇의 추천 질문 개수와 오류 문구 종류가 한국어와 같습니다", () => {
    expect(t.chat.suggestions).toHaveLength(ko.chat.suggestions.length);
    expect(Object.keys(t.chat.errors)).toEqual(Object.keys(ko.chat.errors));
  });

  it("동의 안내와 개인정보 처리방침의 항목 수가 한국어와 같습니다", () => {
    expect(t.chat.consent.rows).toHaveLength(ko.chat.consent.rows.length);
    expect(t.privacy.sections.map((s) => s.items.length)).toEqual(ko.privacy.sections.map((s) => s.items.length));
  });

  it("처리방침의 연락처 자리({phone} · {email})가 세 언어에 모두 있습니다", () => {
    const all = t.privacy.sections.flatMap((s) => s.items).join(" ");
    expect(all).toContain("{phone}");
    expect(all).toContain("{email}");
  });

  it("예시(확정 전) 표시가 한국어와 같은 자리에 붙습니다", () => {
    expect(t.story.chapters.map((c) => c.draft)).toEqual(ko.story.chapters.map((c) => c.draft));
  });

  it("술이 갈라지는 단계가 실제 단계 안을 가리킵니다", () => {
    for (const o of t.process.outcomes) {
      expect(o.afterStep).toBeGreaterThanOrEqual(0);
      expect(o.afterStep).toBeLessThan(t.process.steps.length);
    }
  });

  it("도감의 전체 · 네 종류 탭에 이름과 이야기가 모두 있습니다", () => {
    for (const key of ["전체", ...LIQUOR_TYPES] as const) {
      expect(t.liquor.types[key].length).toBeGreaterThan(0);
      expect(t.liquor.stories[key].body.length).toBeGreaterThan(20);
    }
  });

  it("체험 프로그램마다 진행 순서가 있습니다", () => {
    for (const p of t.program.items) expect(p.flow.length).toBeGreaterThanOrEqual(3);
  });

  it("술 개수 문구에 숫자가 들어갑니다", () => {
    expect(t.liquor.count(40)).toContain("40");
  });
});

describe("언어와 상관없는 자료", () => {
  it("꽃술 그림의 id 가 글 사전과 같은 순서입니다", () => {
    expect(FLOWER_ASSETS.map((f) => f.id)).toEqual(ko.flowers.items.map((f) => f.id));
    for (const f of FLOWER_ASSETS) expect(TONE_CLASS[f.tone]).toBeDefined();
  });
  it("사진 경로는 모두 /products/ 아래를 가리킵니다", () => {
    for (const image of [...FLOWER_ASSETS.map((f) => f.image), ...CRAFT_IMAGES]) {
      expect(image).toMatch(/^\/products\/.+\.jpg$/);
    }
  });
  it("메뉴 id 는 겹치지 않습니다", () => {
    expect(new Set(ko.nav.map((n) => n.id)).size).toBe(ko.nav.length);
  });
  it("메뉴는 제주 술(역사 · 도감)로 시작해 회사 · 문의로 끝납니다 (관광객이 먼저 볼 것을 앞에)", () => {
    const ids = ko.nav.map((n) => n.id);
    expect(ids.slice(0, 2)).toEqual(["history", "liquors"]);
    expect(ids.slice(-2)).toEqual(["company", "partner"]);
  });
  it("연혁은 완료가 계획보다 먼저 나옵니다", () => {
    const items = ko.milestones.items;
    const firstPlan = items.findIndex((m) => !m.done);
    expect(items.slice(firstPlan).every((m) => !m.done)).toBe(true);
  });
  it("역사의 시대 이름이 겹치지 않습니다 (목록의 key 로 씀)", () => {
    for (const lang of LANGS) {
      const items = getDict(lang).history.items;
      expect(new Set(items.map((h) => h.era)).size).toBe(items.length);
    }
  });
});

describe("찾아가는 양조장 → 체험 프로그램 연결", () => {
  it("표의 줄 수만큼 연결이 있고, 가리키는 클래스가 실제로 있습니다", async () => {
    const { EXPERIENCE_TO_PROGRAM } = await import("@/lib/content");
    expect(EXPERIENCE_TO_PROGRAM).toHaveLength(ko.experience.rows.length);
    for (const target of EXPERIENCE_TO_PROGRAM) {
      if (target !== null) expect(target).toBeLessThan(ko.program.items.length);
    }
  });
});

describe.each(LANGS)("제주 술 이야기 (%s)", (lang) => {
  const s = getDict(lang).liquorStory;
  it("장 수 · 퀴즈 수 · 종류 연결이 한국어와 같습니다", () => {
    expect(s.chapters.map((c) => c.type)).toEqual(ko.liquorStory.chapters.map((c) => c.type));
    expect(s.quiz).toHaveLength(ko.liquorStory.quiz.length);
  });
  it("장마다 본문 · 알고 계셨나요 · 출처가 있고, 종류는 도감 탭에 있는 값입니다", () => {
    for (const c of s.chapters) {
      expect(c.body.length).toBeGreaterThan(0);
      expect(c.fact.length).toBeGreaterThan(10);
      expect(c.sources.length).toBeGreaterThan(0);
      for (const src of c.sources) expect(src.url).toMatch(/^https?:\/\//);
      expect(Object.keys(ko.liquor.types)).toContain(c.type);
    }
  });
});

describe.each(LANGS)("술 빚기 체험 (%s)", (lang) => {
  const b = getDict(lang).brew;
  it("단계 이름이 일곱 개입니다 (곡식 → 완성)", () => {
    expect(b.stepNames).toHaveLength(7);
  });
  it("곡식 · 온도 · 길 · 숙성 고르기의 이름이 모두 있습니다", () => {
    for (const g of ["rice", "millet", "barley"] as const) expect(b.grain.items[g].name.length).toBeGreaterThan(0);
    for (const x of ["cool", "mild", "hot"] as const) expect(b.ferment.temps[x].length).toBeGreaterThan(0);
    for (const p of ["takju", "yakju", "distill"] as const) expect(b.path.items[p].name.length).toBeGreaterThan(0);
    for (const v of ["onggi", "oak", "none"] as const) expect(b.age.items[v].name.length).toBeGreaterThan(0);
  });
});
