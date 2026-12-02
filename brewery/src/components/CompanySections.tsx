// 회사를 소개하는 두 구역.
// - 이름의 뜻(어두운 바탕): 양조장 이야기 바로 뒤에서 "탐라 + 아락 + 길" 을 풀어 줍니다.
// - 회사 정보: 관광객이 먼저 볼 내용(술 · 체험)을 다 본 뒤 맨 아래에서, 사명 · 회사 개요 · 사업 영역 · 연혁을 한 구역에 짧게 모읍니다.
import { Heading, Section } from "@/components/Section";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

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

export function CompanySection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const { mission, overview, business, milestones } = t;
  return (
    <Section id="company" tone="paper">
      <Heading eyebrow="Company" title={mission.title} />
      <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-loose text-muted md:text-base">{mission.lead}</p>

      <div className="mt-14 grid gap-12 md:grid-cols-2 md:gap-16">
        {/* 왼쪽: 회사 개요 표 */}
        <div>
          <SmallTitle>{overview.title}</SmallTitle>
          <dl className="mt-4 border-t border-line text-sm">
            {overview.rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-line py-2.5">
                <dt className="font-bold">{k}</dt>
                <dd className="text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* 오른쪽: 사업 영역 → 연혁. 카드 대신 한 줄씩 적어 짧게 읽히게 합니다. */}
        <div className="space-y-12">
          <div>
            <SmallTitle>{business.title}</SmallTitle>
            <ul className="mt-4 border-t border-line text-sm">
              {business.items.map((b) => (
                <li key={b.title} className="border-b border-line py-2.5">
                  <span className="font-bold">{b.title}</span>
                  <span className="mt-0.5 block leading-relaxed text-muted">{b.body}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SmallTitle>{milestones.title}</SmallTitle>
            <ol className="mt-4 border-t border-line text-sm">
              {milestones.items.map((m) => (
                // 지나온 일은 붉은 연도, 앞으로의 계획은 옅은 연도 + '계획' 표시로 나눕니다.
                <li key={m.title} className="grid grid-cols-[4rem_1fr] gap-3 border-b border-line py-2.5">
                  <span className={`font-display text-base ${m.done ? "text-red" : "text-muted"}`}>{m.year}</span>
                  <span>
                    <span className="font-bold">{m.title}</span>
                    {!m.done && <span className="ml-2 border border-red px-1.5 text-xs text-red">{t.ui.plan}</span>}
                    <span className="mt-0.5 block leading-relaxed text-muted">{m.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Section>
  );
}

function SmallTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="font-serif text-lg font-semibold">{children}</h3>;
}
