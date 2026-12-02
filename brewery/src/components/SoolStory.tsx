"use client";

// 제주 술 이야기: 도감 위에 놓는 "팸플릿". 장(章) 버튼을 누르면 한 장씩 넘겨 읽고,
// 장마다 "이 술 보러 가기" 를 누르면 아래 도감이 그 종류로 바뀌며 내려갑니다.
// 끝에는 뒤집어 보는 퀴즈 카드 세 장. 글은 lib/dict 의 liquorStory 에 있습니다(출처는 각 장 아래).
import { useState } from "react";
import { twoDigits, wrapIndex } from "@/lib/carousel";
import type { LiquorFilter } from "@/lib/api";
import { getDict } from "@/lib/dict";
import { DOT } from "@/lib/dict/glue";
import type { Lang } from "@/lib/i18n";

export function SoolStory({ lang, onExplore }: { lang: Lang; onExplore: (type: LiquorFilter) => void }) {
  const { liquorStory: s, liquor } = getDict(lang);
  const [page, setPage] = useState(0);
  const chapter = s.chapters[page];
  const count = s.chapters.length;

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") setPage((p) => wrapIndex(p, 1, count));
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") setPage((p) => wrapIndex(p, -1, count));
  }

  return (
    <div>
      {/* 팸플릿 표지 글 */}
      <div className="text-center">
        <p className="-mr-[0.4em] font-display text-xl font-normal tracking-[0.4em] uppercase md:text-3xl">{s.eyebrow}</p>
        <span className="mx-auto mt-5 block h-px w-10 bg-red" aria-hidden />
        <h2 className="mt-5 font-serif text-2xl leading-snug font-semibold md:text-4xl">{s.title}</h2>
        <p className="mx-auto mt-5 max-w-2xl leading-loose text-muted">{s.lead}</p>
      </div>

      {/* 팸플릿 본문: 왼쪽 장 목록(버튼) · 오른쪽 펼친 장 */}
      <div className="mt-12 grid overflow-hidden border border-line bg-paper shadow-[0_20px_50px_-30px_rgba(0,0,0,0.35)] md:mt-16 md:grid-cols-[15rem_1fr]">
        <div
          role="tablist"
          aria-label={s.tabLabel}
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="no-scrollbar flex overflow-x-auto border-b border-line bg-mist md:flex-col md:overflow-visible md:border-r md:border-b-0"
        >
          {s.chapters.map((c, i) => {
            const on = i === page;
            return (
              <button
                key={c.title}
                role="tab"
                id={`sool-tab-${i}`}
                aria-selected={on}
                aria-controls="sool-page"
                tabIndex={on ? 0 : -1}
                onClick={() => setPage(i)}
                className={`relative flex shrink-0 items-baseline gap-3 px-5 py-4 text-left transition-colors md:py-5 ${
                  on ? "bg-paper text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {/* 고른 장은 왼쪽(휴대폰은 아래) 붉은 띠 */}
                {on && <span className="absolute bottom-0 left-0 h-0.5 w-full bg-red md:top-0 md:h-full md:w-0.5" aria-hidden />}
                <span className="font-display text-lg text-red">{twoDigits(i + 1)}</span>
                <span className="font-serif text-sm whitespace-nowrap md:whitespace-normal">{c.short}</span>
              </button>
            );
          })}
        </div>

        <article
          id="sool-page"
          role="tabpanel"
          aria-labelledby={`sool-tab-${page}`}
          key={page}
          className="relative animate-[rise_0.45s_ease-out] p-6 md:p-12"
        >
          {/* 큰 바탕 글자(장의 열쇠말) — 팸플릿 지면 느낌 */}
          <p className="pointer-events-none absolute top-4 right-6 font-serif text-7xl leading-none font-bold text-mist select-none md:text-9xl" aria-hidden>
            {chapter.mark}
          </p>

          <p className="relative font-display text-sm tracking-[0.3em] text-red uppercase">
            {s.chapterLabel} {twoDigits(page + 1)} / {twoDigits(count)}
          </p>
          <h3 className="relative mt-3 font-serif text-2xl leading-snug font-semibold md:text-3xl">{chapter.title}</h3>

          <div className="relative mt-6 space-y-4 leading-loose text-ink/80">
            {chapter.body.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>

          {/* 알고 계셨나요? */}
          <aside className="relative mt-8 border-l-2 border-red bg-mist/70 px-5 py-4">
            <p className="text-xs font-bold tracking-widest text-red">{s.factLabel}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">{chapter.fact}</p>
          </aside>

          <p className="relative mt-4 text-xs text-muted">
            {s.sourceLabel}:{" "}
            {chapter.sources.map((src, i) => (
              <span key={src.url}>
                {i > 0 && DOT}
                <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-red">
                  {src.name}
                </a>
              </span>
            ))}
          </p>

          {/* 아래: 이 술 보러 가기 · 이전 장 / 다음 장 */}
          <div className="relative mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <button
              type="button"
              onClick={() => onExplore(chapter.type as LiquorFilter)}
              className="bg-dark px-5 py-3 font-serif text-sm text-white transition-colors hover:bg-red"
            >
              {s.explore(liquor.types[chapter.type as LiquorFilter])} ↓
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => wrapIndex(p, -1, count))}
                className="border border-ink/70 px-4 py-2 text-sm transition-colors hover:bg-dark hover:text-white"
              >
                ← {s.prev}
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => wrapIndex(p, 1, count))}
                className="border border-ink/70 px-4 py-2 text-sm transition-colors hover:bg-dark hover:text-white"
              >
                {s.next} →
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* 퀴즈: 눌러서 뒤집는 카드 세 장 */}
      <div className="mt-16 md:mt-20">
        <h3 className="text-center font-serif text-xl font-semibold md:text-2xl">{s.quizTitle}</h3>
        <p className="mt-2 text-center text-sm text-muted">{s.quizLead}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {s.quiz.map((q, i) => (
            <QuizCard key={q.q} index={i} q={q} hint={s.flipHint} answerLabel={s.answerLabel} />
          ))}
        </div>
      </div>
    </div>
  );
}

function QuizCard({
  index,
  q,
  hint,
  answerLabel,
}: {
  index: number;
  q: { q: string; a: string; why: string };
  hint: string;
  answerLabel: string;
}) {
  const [flipped, setFlipped] = useState(false);
  return (
    // 3D 로 뒤집습니다. 앞면은 문제, 뒷면은 답과 풀이. 다시 누르면 앞면으로.
    <button
      type="button"
      aria-pressed={flipped}
      onClick={() => setFlipped((f) => !f)}
      className="group perspective-distant h-64 w-full text-left"
    >
      <span
        className={`relative block h-full w-full transition-transform duration-700 transform-3d ${flipped ? "rotate-y-180" : ""}`}
      >
        <span className="absolute inset-0 flex flex-col justify-between border border-line bg-paper p-6 backface-hidden group-hover:border-ink">
          <span className="font-display text-3xl text-red">Q{index + 1}</span>
          <span className="font-serif text-lg leading-snug font-semibold">{q.q}</span>
          <span className="text-xs text-muted">{hint} ↻</span>
        </span>
        <span className="absolute inset-0 flex rotate-y-180 flex-col justify-between bg-dark p-6 text-white backface-hidden">
          <span className="text-xs font-bold tracking-widest text-gold">{answerLabel}</span>
          <span className="font-serif text-2xl font-semibold">{q.a}</span>
          <span className="text-sm leading-relaxed text-white/75">{q.why}</span>
        </span>
      </span>
    </button>
  );
}
