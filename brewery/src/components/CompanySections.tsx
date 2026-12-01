// 회사를 소개하는 세 구역: 회사 개요(표) → 이름의 뜻(어두운 바탕) → 사명(카드 세 장).
import { Heading, RedCard, Section } from "@/components/Section";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function OverviewSection({ lang }: { lang: Lang }) {
  const { overview } = getDict(lang);
  return (
    <Section id="overview" tone="paper">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_1.2fr] md:gap-14">
        <img src="/products/flower-trio.jpg" alt={overview.imageAlt} className="w-full object-cover" />
        <div>
          <Heading eyebrow={overview.eyebrow} title={overview.title} align="left" />
          <dl className="mt-8 border-t border-line text-sm md:text-base">
            {overview.rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-line py-3">
                <dt className="font-bold">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}

export function NameSection({ lang }: { lang: Lang }) {
  const { name } = getDict(lang);
  return (
    <Section tone="dark">
      <Heading eyebrow="Our Name" title={name.title} onDark />
      <div className="mt-14 grid gap-10 text-center md:mt-24 md:grid-cols-3">
        {name.parts.map((p) => (
          <div key={p.word}>
            <p className="font-serif text-5xl font-semibold text-gold">{p.word}</p>
            <p className="mt-3 text-sm leading-relaxed text-white/75">{p.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function MissionSection({ lang }: { lang: Lang }) {
  const { mission } = getDict(lang);
  return (
    <Section tone="mist">
      <Heading eyebrow="Mission" title={mission.title} />
      <p className="mx-auto mt-6 max-w-3xl text-center leading-loose text-muted">{mission.lead}</p>
      <div className="mt-14 grid gap-10 md:grid-cols-3">
        {mission.cards.map((c) => (
          <RedCard key={c.label} {...c} />
        ))}
      </div>
    </Section>
  );
}
