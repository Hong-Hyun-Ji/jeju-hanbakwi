"use client";

// 체험 프로그램 안내: 클래스 버튼(탭)을 누르면 그 프로그램의 시간 · 인원 · 참여 · 가져가는 것 · 진행 순서가 나옵니다.
// 1일 양조 클래스를 고르면 하루 일정 예시도 함께 보여 줍니다. 예약 · 문의와 시음 안내는 늘 아래에 둡니다.
// 회사소개서에는 프로그램 이름만 있어서, 세부는 진행안(예시)으로 적고 "예시 · 확정 전" 표시를 붙입니다.
import { useEffect, useState } from "react";
import { DraftBadge, Heading, Section } from "@/components/Section";
import { BRAND } from "@/lib/brand";
import { twoDigits, wrapIndex } from "@/lib/carousel";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function ProgramSection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const { program } = t;
  const [index, setIndex] = useState(0);
  const p = program.items[index];
  const count = program.items.length;

  // 위 "찾아가는 양조장" 의 줄을 누르면 주소가 #program-2 처럼 바뀝니다. 그 번호의 클래스를 열어 줍니다.
  useEffect(() => {
    function openFromHash() {
      const m = /^#program-(\d+)$/.exec(window.location.hash);
      if (m && Number(m[1]) < count) setIndex(Number(m[1]));
    }
    const frame = requestAnimationFrame(openFromHash);
    window.addEventListener("hashchange", openFromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openFromHash);
    };
  }, [count]);

  // 탭 목록에서 왼쪽 · 오른쪽 화살표로도 고를 수 있게 합니다(접근성).
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") setIndex((i) => wrapIndex(i, 1, count));
    if (e.key === "ArrowLeft") setIndex((i) => wrapIndex(i, -1, count));
  }

  return (
    <Section id="program" tone="mist">
      <Heading eyebrow={program.eyebrow} title={program.title} />
      <p className="mx-auto mt-8 max-w-2xl text-center leading-loose text-muted">{program.lead}</p>
      <p className="mt-4 text-center">
        <DraftBadge label={t.ui.draft} />
      </p>

      {/* 클래스 버튼: 번호 + 이름. 휴대폰에서는 가로로 밀어 봅니다. */}
      <div
        role="tablist"
        aria-label={program.tabLabel}
        onKeyDown={onKeyDown}
        className="no-scrollbar -mx-5 mt-12 flex gap-2 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:px-0"
      >
        {program.items.map((item, i) => {
          const on = i === index;
          return (
            <button
              key={item.name}
              role="tab"
              id={`program-${i}`}
              aria-selected={on}
              aria-controls="program-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setIndex(i)}
              className={`flex shrink-0 scroll-mt-32 items-baseline gap-3 border px-4 py-4 text-left transition-colors md:px-5 ${
                on ? "border-dark bg-dark text-white" : "border-line bg-paper text-ink hover:border-ink"
              }`}
            >
              <span className={`font-display text-xl ${on ? "text-gold" : "text-red"}`}>{twoDigits(i + 1)}</span>
              <span className="font-serif text-sm font-semibold md:text-base">{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* 고른 클래스의 내용 */}
      <div
        id="program-panel"
        role="tabpanel"
        aria-labelledby={`program-${index}`}
        key={index}
        className="grid animate-[rise_0.4s_ease-out] gap-8 bg-paper p-6 md:grid-cols-[1.1fr_1fr] md:gap-12 md:p-10"
      >
        <div>
          <h3 className="font-serif text-2xl font-semibold md:text-3xl">{p.name}</h3>
          <p className="mt-4 leading-relaxed text-ink/75">{p.summary}</p>

          <dl className="mt-8 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-3 border-t border-line pt-5 text-sm">
            <dt className="text-muted">{program.labels.duration}</dt>
            <dd>{p.duration}</dd>
            <dt className="text-muted">{program.labels.people}</dt>
            <dd>{p.people}</dd>
            <dt className="text-muted">{program.labels.age}</dt>
            <dd>{p.age}</dd>
            <dt className="text-muted">{program.labels.takeHome}</dt>
            <dd>{p.takeHome}</dd>
          </dl>
        </div>

        <div>
          <p className="font-serif text-sm text-red">{program.labels.flow}</p>
          <ol className="mt-4 space-y-3">
            {p.flow.map((step, i) => (
              <li key={step} className="grid grid-cols-[2.25rem_1fr] items-center gap-3 border-b border-line pb-3 text-sm md:text-base">
                <span className="font-display text-2xl leading-none text-red">{i + 1}</span>
                <span className="text-ink/80">{step}</span>
              </li>
            ))}
          </ol>

          {/* 1일 양조 클래스(첫 번째)일 때만 하루 일정 예시 */}
          {index === 0 && (
            <div className="mt-8">
              <p className="font-serif text-sm text-red">{program.dayTitle}</p>
              <ol className="mt-4 border-l border-red/40">
                {program.day.map(([time, what]) => (
                  <li key={time} className="relative grid grid-cols-[4rem_1fr] gap-3 py-1.5 pl-5 text-sm">
                    <span className="absolute top-[0.75rem] -left-[3.5px] h-1.5 w-1.5 rounded-full bg-red" aria-hidden />
                    <span className="font-display text-base text-red">{time}</span>
                    <span className="text-ink/80">{what}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* 예약 · 문의 (모든 클래스 공통) */}
      <div className="mt-6 grid gap-6 bg-dark p-6 text-white md:grid-cols-[1fr_1.2fr] md:p-10">
        <div>
          <h3 className="font-serif text-lg font-semibold">{program.bookTitle}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/75">{program.bookBody}</p>
          <p className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <a href={`tel:${BRAND.phone}`} className="border-b border-gold pb-0.5 hover:text-gold">
              {BRAND.phone}
            </a>
            <a href={`mailto:${BRAND.email}`} className="border-b border-gold pb-0.5 hover:text-gold">
              {BRAND.email}
            </a>
          </p>
        </div>
        <ul className="space-y-1.5 border-t border-white/15 pt-5 text-xs leading-relaxed text-white/60 md:border-t-0 md:border-l md:pt-0 md:pl-8">
          {program.rules.map((r) => (
            <li key={r}>· {r}</li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
