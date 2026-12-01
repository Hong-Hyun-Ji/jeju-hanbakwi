// 사업과 기술을 보여 주는 두 구역: 사업 영역(카드 네 장) → 양조 기술(사진 세 장). (제품은 꽃술 구역에서 보여 줍니다)
import { Heading, RedCard, Section } from "@/components/Section";
import { twoDigits } from "@/lib/carousel";
import { CRAFT_IMAGES } from "@/lib/content";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function BusinessSection({ lang }: { lang: Lang }) {
  const { business } = getDict(lang);
  return (
    <Section id="business" tone="paper">
      <Heading eyebrow="Business" title={business.title} />
      <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        {business.items.map((b, i) => (
          <RedCard key={b.title} label={twoDigits(i + 1)} title={b.title} body={b.body} />
        ))}
      </div>
    </Section>
  );
}

export function CraftSection({ lang }: { lang: Lang }) {
  const { craft } = getDict(lang);
  return (
    <Section id="craft" tone="mist">
      <Heading eyebrow="Craft" title={craft.title} />
      <div className="mt-14 grid gap-10 md:grid-cols-3">
        {craft.items.map((c, i) => (
          <article key={c.step}>
            <img src={CRAFT_IMAGES[i]} alt={c.title} className="aspect-[2.2/1] w-full object-cover" />
            <p className="mt-5 font-serif text-sm text-red">{c.step}</p>
            <h3 className="mt-1 font-serif text-xl font-semibold">{c.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{c.body}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
