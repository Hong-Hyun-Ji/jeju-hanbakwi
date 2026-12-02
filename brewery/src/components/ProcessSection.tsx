// 술은 이렇게 빚습니다: 누룩 → 곡식 찌기 → 밑술 · 덧술 → 발효 → 거르기 → 증류 → 숙성.
// 단계를 위에서 아래로 잇고, 술이 갈라지는 자리(거르기 → 탁주 · 약주, 증류 → 증류주)에 붉은 표를 붙여
// "한 술독에서 세 가지 술" 이 나오는 흐름을 한눈에 보이게 합니다. 그 아래 3D 고소리 → 체험해 보기.
import { Gosori3D } from "@/components/Gosori3D";
import { Heading, Section } from "@/components/Section";
import { twoDigits } from "@/lib/carousel";
import { getDict } from "@/lib/dict";
import { DOT } from "@/lib/dict/glue";
import { brewPath, type Lang } from "@/lib/i18n";

export function ProcessSection({ lang }: { lang: Lang }) {
  const { process, brew } = getDict(lang);
  return (
    <Section id="process" tone="paper">
      <Heading eyebrow="How It's Made" title={process.title} />
      <p className="mx-auto mt-8 max-w-2xl text-center leading-loose text-muted">{process.lead}</p>

      <ol className="relative mx-auto mt-16 max-w-3xl md:mt-24">
        {/* 단계를 잇는 세로선 */}
        <span className="absolute top-2 bottom-2 left-[1.15rem] w-px bg-line md:left-[1.4rem]" aria-hidden />
        {process.steps.map((s, i) => {
          const branches = process.outcomes.filter((o) => o.afterStep === i);
          return (
            <li key={s.title} className="relative grid grid-cols-[2.3rem_1fr] gap-4 pb-10 md:grid-cols-[2.8rem_1fr] md:gap-6 md:pb-12">
              <span className="relative z-10 grid h-9 w-9 place-items-center bg-paper font-display text-xl text-red ring-1 ring-red md:h-11 md:w-11 md:text-2xl">
                {twoDigits(i + 1)}
              </span>
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-serif text-lg font-semibold md:text-xl">{s.title}</h3>
                  <p className="text-xs text-muted">
                    {process.timeLabel}{DOT}{s.time}
                  </p>
                </div>
                <p className="mt-2 text-sm leading-loose text-ink/75 md:text-base">{s.body}</p>
                {branches.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {branches.map((b) => (
                      <li key={b.type} className="border border-red bg-red/5 px-3 py-1.5 text-sm">
                        <span className="font-serif font-semibold text-red">→ {b.type}</span>
                        <span className="ml-2 text-xs text-muted">{b.note}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mx-auto max-w-3xl text-center text-xs text-muted">{process.note}</p>

      {/* 증류 단계에서 쓰는 제주의 증류기 고소리를 3D 로 돌려 보고 속을 들여다봅니다. */}
      <Gosori3D lang={lang} />

      {/* 체험해 보기: 따로 만든 술 빚기 페이지(/brew)로 갑니다. */}
      <div className="mx-auto mt-14 max-w-3xl border border-ink/80 bg-mist px-6 py-8 text-center md:px-10">
        <p className="font-serif text-xl font-semibold md:text-2xl">{brew.cta}</p>
        <p className="mt-2 text-sm text-muted">{brew.ctaLead}</p>
        <a href={brewPath(lang)} className="mt-6 inline-block bg-red px-8 py-4 font-serif text-white transition-colors hover:bg-dark">
          {brew.cta} →
        </a>
      </div>
    </Section>
  );
}
