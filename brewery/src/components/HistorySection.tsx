// 제주 술의 역사: 검은 바탕 위에 시대(왼쪽 큰 글씨)와 이야기(오른쪽)를 한 줄씩 내려 읽게 합니다.
// 제품을 보기 전에 "이 술이 왜 제주에 있는가" 를 먼저 들려주려고 표지 바로 다음에 둡니다.
import { Heading, Section } from "@/components/Section";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function HistorySection({ lang }: { lang: Lang }) {
  const { history } = getDict(lang);
  return (
    <Section id="history" tone="dark">
      <Heading eyebrow="History" title={history.title} onDark />
      <p className="mx-auto mt-8 max-w-2xl text-center leading-loose text-white/70">{history.lead}</p>

      <ol className="mx-auto mt-16 max-w-4xl border-t border-white/15 md:mt-24">
        {history.items.map((h) => (
          <li key={h.era} className="grid gap-3 border-b border-white/15 py-8 md:grid-cols-[12rem_1fr] md:gap-10 md:py-10">
            <p className="font-serif text-2xl text-gold md:text-3xl">{h.era}</p>
            <div>
              <h3 className="font-serif text-lg font-semibold md:text-xl">{h.title}</h3>
              <p className="mt-3 text-sm leading-loose text-white/70 md:text-base">{h.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
