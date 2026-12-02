// 양조 기술(사진 세 장). 꽃술(제품) 바로 뒤에 두어 "이 술을 어떻게 만드나" 를 이어 보여 줍니다.
// 사업 영역은 맨 아래 회사 구역(CompanySections)에 짧게 있습니다.
import { Heading, Section } from "@/components/Section";
import { CRAFT_IMAGES } from "@/lib/content";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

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
