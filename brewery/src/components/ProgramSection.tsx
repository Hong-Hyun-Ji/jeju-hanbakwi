// 체험 프로그램 안내: 프로그램 카드 네 장(시간 · 인원 · 참여 · 가져가는 것 · 진행 순서)
// → 1일 클래스 하루 예시(시간표) → 예약 · 문의와 시음 안내.
// 회사소개서에는 프로그램 이름만 있어서, 세부는 진행안(예시)으로 적고 "예시 · 확정 전" 표시를 붙입니다.
import { DraftBadge, Heading, Section } from "@/components/Section";
import { BRAND } from "@/lib/brand";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function ProgramSection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const { program } = t;
  return (
    <Section id="program" tone="mist">
      <Heading eyebrow={program.eyebrow} title={program.title} />
      <p className="mx-auto mt-8 max-w-2xl text-center leading-loose text-muted">{program.lead}</p>
      <p className="mt-4 text-center">
        <DraftBadge label={t.ui.draft} />
      </p>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {program.items.map((p) => (
          <article key={p.name} className="flex flex-col border-t-2 border-ink bg-paper p-6 md:p-8">
            <h3 className="font-serif text-xl font-semibold md:text-2xl">{p.name}</h3>
            <p className="mt-3 text-sm leading-relaxed text-ink/75">{p.summary}</p>

            <dl className="mt-6 grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-2 border-y border-line py-4 text-sm">
              <dt className="text-muted">{program.labels.duration}</dt>
              <dd>{p.duration}</dd>
              <dt className="text-muted">{program.labels.people}</dt>
              <dd>{p.people}</dd>
              <dt className="text-muted">{program.labels.age}</dt>
              <dd>{p.age}</dd>
              <dt className="text-muted">{program.labels.takeHome}</dt>
              <dd>{p.takeHome}</dd>
            </dl>

            <p className="mt-5 font-serif text-sm text-red">{program.labels.flow}</p>
            <ol className="mt-3 space-y-2 text-sm">
              {p.flow.map((step, i) => (
                <li key={step} className="grid grid-cols-[1.5rem_1fr] gap-2">
                  <span className="font-display text-base text-red">{i + 1}</span>
                  <span className="text-ink/80">{step}</span>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-[1.2fr_1fr]">
        {/* 1일 클래스 하루 예시 */}
        <div className="bg-paper p-6 md:p-8">
          <h3 className="font-serif text-lg font-semibold">{program.dayTitle}</h3>
          <ol className="mt-5 border-l border-red/40">
            {program.day.map(([time, what]) => (
              <li key={time} className="relative grid grid-cols-[4rem_1fr] gap-3 py-2 pl-5 text-sm">
                <span className="absolute top-[0.85rem] -left-[3.5px] h-1.5 w-1.5 rounded-full bg-red" aria-hidden />
                <span className="font-display text-base text-red">{time}</span>
                <span className="text-ink/80">{what}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* 예약 · 문의 */}
        <div className="bg-dark p-6 text-white md:p-8">
          <h3 className="font-serif text-lg font-semibold">{program.bookTitle}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/75">{program.bookBody}</p>
          <p className="mt-5 space-x-3 text-sm">
            <a href={`tel:${BRAND.phone}`} className="border-b border-gold pb-0.5 hover:text-gold">
              {BRAND.phone}
            </a>
            <a href={`mailto:${BRAND.email}`} className="border-b border-gold pb-0.5 hover:text-gold">
              {BRAND.email}
            </a>
          </p>
          <ul className="mt-6 space-y-1.5 border-t border-white/15 pt-5 text-xs leading-relaxed text-white/60">
            {program.rules.map((r) => (
              <li key={r}>· {r}</li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
