// 찾아가는 양조장(어두운 바탕) → 연혁 → 함께할 파트너(문의 · 바닥글).
// 체험 프로그램의 자세한 진행안은 ProgramSection 에 있습니다.
import { Heading, Section } from "@/components/Section";
import { BRAND } from "@/lib/brand";
import { EXPERIENCE_TO_PROGRAM } from "@/lib/content";
import { getDict } from "@/lib/dict";
import { DOT } from "@/lib/dict/glue";
import type { Lang } from "@/lib/i18n";

export function ExperienceSection({ lang }: { lang: Lang }) {
  const { experience } = getDict(lang);
  return (
    <Section id="experience" tone="dark">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_1.4fr] md:gap-14">
        <img src="/products/experience-cellar.jpg" alt={experience.imageAlt} className="max-h-[520px] w-full object-cover" />
        <div>
          <Heading eyebrow="Visit" title={experience.title} onDark align="left" />
          <p className="mt-5 leading-relaxed text-white/80">{experience.lead}</p>
          <dl className="mt-8 border-t border-white/15 text-sm">
            {experience.rows.map(([k, v], i) => {
              const target = EXPERIENCE_TO_PROGRAM[i];
              return (
                <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 border-b border-white/15 py-3">
                  <dt className="font-bold">{k}</dt>
                  <dd className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-white/75">
                    <span>{v}</span>
                    {/* 아래 체험 프로그램의 그 클래스 버튼으로 바로 갑니다. */}
                    {target !== null && (
                      <a href={`#program-${target}`} className="shrink-0 text-xs text-gold hover:text-white">
                        {experience.more} →
                      </a>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </Section>
  );
}

export function MilestonesSection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <Section id="milestones" tone="paper">
      <Heading eyebrow="Milestones" title={t.milestones.title} />
      <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        {t.milestones.items.map((m) => (
          // 지나온 일은 붉은 선, 앞으로의 계획은 옅은 선으로 나눕니다.
          <li key={m.title} className={`border-t pt-5 ${m.done ? "border-red" : "border-plan"}`}>
            <p className="font-display text-4xl text-red">{m.year}</p>
            <span
              className={`mt-2 inline-block px-3 py-0.5 text-xs font-bold ${
                m.done ? "bg-dark text-white" : "border border-red text-red"
              }`}
            >
              {m.done ? t.ui.done : t.ui.plan}
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold">{m.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{m.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function PartnerSection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <section id="partner" className="bg-dark text-white">
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
        <p className="font-display text-xl font-normal tracking-[0.4em] uppercase md:text-3xl">Partner</p>
        <span className="mt-5 block h-px w-10 bg-gold" aria-hidden />
        <h2 className="mt-6 font-serif text-3xl leading-snug font-semibold md:text-5xl">
          {t.partner.title[0]}
          <br />
          {t.partner.title[1]}
        </h2>
        <p className="mt-6 text-white/80">{t.partner.fields.join(DOT)}</p>
        <div className="mt-8 space-y-1 text-sm text-white/65">
          <p>
            {t.brand.company}{DOT}{t.brand.ceoLabel} {t.brand.ceo}
          </p>
          <p>{t.brand.address}</p>
          <p>
            <a href={`tel:${BRAND.phone}`} className="hover:text-gold">
              {BRAND.phone}
            </a>
            {DOT}
            <a href={`mailto:${BRAND.email}`} className="hover:text-gold">
              {BRAND.email}
            </a>
          </p>
        </div>
      </div>
      <footer className="border-t border-white/10 px-5 py-6 text-center text-xs leading-relaxed text-white/60">
        <p>{t.brand.drinkingWarning}</p>
        <p className="mt-1">{t.brand.notice}</p>
      </footer>
    </section>
  );
}
