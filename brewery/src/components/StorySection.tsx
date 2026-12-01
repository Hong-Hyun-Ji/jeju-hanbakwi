// 양조장 이야기: 제주본초(2017) → 꽃술(2019) → 탐라아라길(2026) → 양조장의 자리(김녕).
// 제주 술 전체의 역사(HistorySection) 다음에 "그럼 이 양조장은 어디서 왔나" 를 이어 들려줍니다.
// 왼쪽 큰 숫자 · 오른쪽 글을 지그재그로 두어 연혁 표(Milestones)와 다르게 읽히게 합니다.
import { DraftBadge, Heading, Section } from "@/components/Section";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function StorySection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const { story } = t;
  return (
    <Section id="story" tone="paper">
      <Heading eyebrow="Our Story" title={story.title} />
      <p className="mx-auto mt-8 max-w-2xl text-center leading-loose text-muted">{story.lead}</p>

      <ol className="mx-auto mt-16 max-w-4xl space-y-14 md:mt-24 md:space-y-20">
        {story.chapters.map((c, i) => (
          <li key={c.when} className={`grid items-start gap-4 md:grid-cols-2 md:gap-12 ${i % 2 ? "md:text-right" : ""}`}>
            <p className={`font-display text-6xl leading-none text-red/90 md:text-8xl ${i % 2 ? "md:order-2" : ""}`}>{c.when}</p>
            <div className={`border-t border-ink/70 pt-5 ${i % 2 ? "md:order-1" : ""}`}>
              <h3 className="font-serif text-xl font-semibold md:text-2xl">{c.title}</h3>
              <p className="mt-3 text-sm leading-loose text-ink/75 md:text-base">{c.body}</p>
              {c.draft && (
                <p className="mt-3">
                  <DraftBadge label={t.ui.draft} />
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
