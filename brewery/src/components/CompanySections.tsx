// 회사를 소개하는 세 구역: 회사 개요(표) → 이름의 뜻(어두운 바탕) → 사명(카드 세 장).
import { Heading, RedCard, Section } from "@/components/Section";
import { MISSION, NAME_PARTS, OVERVIEW } from "@/lib/content";

export function OverviewSection() {
  return (
    <Section id="overview" tone="cream">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_1.2fr] md:gap-14">
        <img
          src="/products/flower-trio.jpg"
          alt="제주 바다 앞에 놓인 동백꽃 · 유채꽃 · 메밀꽃 제주 세 상자"
          className="w-full rounded-sm object-cover"
        />
        <div>
          <Heading eyebrow="COMPANY OVERVIEW" title="회사 개요" />
          <dl className="mt-8 border-t border-line text-sm md:text-base">
            {OVERVIEW.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 border-b border-line py-3">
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

export function NameSection() {
  return (
    <Section tone="night">
      <Heading eyebrow="OUR NAME" title="탐라 + 아락, 탐라아라길" onDark />
      <div className="mt-14 grid gap-10 md:mt-24 md:grid-cols-3">
        {NAME_PARTS.map((p) => (
          <div key={p.word}>
            <p className="font-serif text-4xl font-bold text-gold">{p.word}</p>
            <p className="mt-3 text-sm leading-relaxed text-white/75">{p.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function MissionSection() {
  return (
    <Section tone="beige">
      <Heading eyebrow="MISSION · VISION" title={MISSION.title} />
      <p className="mt-5 max-w-3xl leading-relaxed text-muted">{MISSION.lead}</p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {MISSION.cards.map((c) => (
          <RedCard key={c.label} {...c} />
        ))}
      </div>
    </Section>
  );
}
