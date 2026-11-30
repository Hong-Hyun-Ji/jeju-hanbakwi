// 사업과 제품을 보여 주는 세 구역: 사업 영역(카드 네 장) → 제품 라인업(사진 카드) → 양조 기술(사진 세 장).
import { Heading, RedCard, Section } from "@/components/Section";
import { twoDigits } from "@/lib/carousel";
import { BUSINESS, CRAFT, LINEUP } from "@/lib/content";

export function BusinessSection() {
  return (
    <Section id="business" tone="cream">
      <Heading eyebrow="WHAT WE DO" title="네 가지 사업 영역" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {BUSINESS.map((b, i) => (
          <RedCard key={b.title} label={twoDigits(i + 1)} title={b.title} body={b.body} />
        ))}
      </div>
    </Section>
  );
}

export function LineupSection() {
  return (
    <Section id="lineup" tone="beige">
      <Heading eyebrow="PRODUCTS" title="제품 라인업" />
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {LINEUP.map((p) => (
          <article key={p.title}>
            <img src={p.image} alt={p.title} className="aspect-square w-full rounded-sm object-cover" />
            {/* 이미 파는 제품은 검은 칸, 나올 제품은 붉은 테두리로 구분합니다. */}
            <span
              className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                p.soon ? "border border-red text-red" : "bg-night text-white"
              }`}
            >
              {p.badge}
            </span>
            <h3 className="mt-3 font-serif text-xl font-bold">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function CraftSection() {
  return (
    <Section id="craft" tone="cream">
      <Heading eyebrow="CRAFT" title="제주 원료와 우리만의 기술" />
      <div className="mt-10 grid gap-8 md:grid-cols-3">
        {CRAFT.map((c) => (
          <article key={c.step}>
            <img src={c.image} alt={c.title} className="aspect-[2.2/1] w-full rounded-sm object-cover" />
            <p className="mt-4 text-xs font-bold text-red">{c.step}</p>
            <h3 className="mt-1 font-serif text-xl font-bold">{c.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
