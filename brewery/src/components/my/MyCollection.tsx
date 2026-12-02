"use client";

// 나의 도감: 술 빚기 체험에서 담은 술을 전통주 도감 카드처럼 모아 보여 줍니다.
// 불러오는 중(첫 화면) · 비었음(체험하러 가기) · 목록 세 상태를 그립니다. 저장은 이 기기 브라우저(hooks/useMyBrews).
import { useState } from "react";
import { ResultBottle } from "@/components/brew/BrewArt";
import { Heading } from "@/components/Section";
import { useMyBrews } from "@/hooks/useMyBrews";
import { bottleColor, finalType, similarLiquors } from "@/lib/brewSim";
import { getDict } from "@/lib/dict";
import { DOT } from "@/lib/dict/glue";
import { brewPath, langPath, type Lang } from "@/lib/i18n";
import { countByPath, formatDate, type MyBrew } from "@/lib/myBrews";

export function MyCollection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const { my } = t;
  const { brews, remove } = useMyBrews();

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
      <Heading eyebrow={my.eyebrow} title={my.title} />
      <p className="mx-auto mt-6 max-w-2xl text-center leading-loose text-muted">{my.lead}</p>

      {brews === null && <p className="mt-14 text-center text-sm text-muted">{my.loading}</p>}

      {brews !== null && brews.length === 0 && (
        <div className="mx-auto mt-14 max-w-md border border-line bg-mist px-6 py-10 text-center">
          <p className="text-sm leading-relaxed text-muted">{my.empty}</p>
          <a href={brewPath(lang)} className="mt-6 inline-block bg-red px-8 py-3 font-serif text-white hover:bg-dark">
            {my.emptyCta} →
          </a>
        </div>
      )}

      {brews !== null && brews.length > 0 && (
        <>
          <Summary brews={brews} lang={lang} />
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brews.map((b) => (
              <li key={b.id}>
                <BrewCard brew={b} lang={lang} onRemove={() => remove(b.id)} />
              </li>
            ))}
          </ul>
          <p className="mt-10 text-center">
            <a href={brewPath(lang)} className="inline-block border border-dark px-8 py-3 font-serif text-sm hover:bg-dark hover:text-white">
              + {my.brewAgain}
            </a>
          </p>
        </>
      )}

      <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-muted">{my.note}</p>
    </div>
  );
}

/** 빚은 술 N병 · 탁주 a · 약주 b · 증류주 c */
function Summary({ brews, lang }: { brews: MyBrew[]; lang: Lang }) {
  const t = getDict(lang);
  const counts = countByPath(brews);
  const parts = (["takju", "yakju", "distill"] as const)
    .filter((p) => counts[p] > 0)
    .map((p) => `${t.liquor.types[finalType(p)]} ${counts[p]}`);
  return (
    <p className="mt-12 border-b border-line pb-4 text-center font-serif text-sm text-muted">
      <span className="text-ink">{t.my.count(brews.length)}</span>
      {parts.length > 0 && <>{DOT}{parts.join(DOT)}</>}
    </p>
  );
}

function BrewCard({ brew, lang, onRemove }: { brew: MyBrew; lang: Lang; onRemove: () => void }) {
  const t = getDict(lang);
  const b = t.brew;
  const kind = finalType(brew.path);
  // 저장된 글은 사용자가 고칠 수 있어 이름이 비어 있을 수도 있습니다 → 기본 이름
  const name = brew.name.trim() || b.result.defaultName;
  // 지우기는 한 번 더 묻습니다(실수로 누르면 되돌릴 수 없어서).
  const [asking, setAsking] = useState(false);

  return (
    <article className="flex h-full flex-col border border-line bg-card">
      <div className="bg-mist py-4">
        <ResultBottle name={name} abv={brew.abv} kind={kind} color={bottleColor(brew.path, brew.vessel)} className="mx-auto h-[180px] w-auto" still />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-red">
          {t.liquor.types[kind]}{DOT}{brew.abv}%
        </p>
        <h3 className="mt-1 font-serif text-xl font-semibold">{name}</h3>
        <dl className="mt-4 grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1.5 text-sm">
          <dt className="text-muted">{b.result.grain}</dt>
          <dd>{b.grain.items[brew.grain].name}</dd>
          <dt className="text-muted">{b.result.ferment}</dt>
          <dd>
            {brew.days}
            {b.ferment.dayUnit}{DOT}{b.ferment.temps[brew.temp]}
          </dd>
          <dt className="text-muted">{b.result.aging}</dt>
          <dd>{b.age.items[brew.vessel].name}</dd>
          {brew.ml !== null && (
            <>
              <dt className="text-muted">{b.result.volume}</dt>
              <dd>{brew.ml}ml</dd>
            </>
          )}
          <dt className="text-muted">{t.my.madeOn}</dt>
          <dd>{formatDate(brew.createdAt)}</dd>
        </dl>
        {brew.sour && <p className="mt-3 bg-mist p-2 text-xs text-ink/80">{b.result.sour}</p>}

        {/* 실제 도감과 잇기: 비슷한 제주 술 → 전통주 도감 */}
        <p className="mt-4 text-xs text-muted">{b.result.similar}</p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5">
          {similarLiquors(brew.grain, brew.path).map((n) => (
            <li key={n}>
              <a href={langPath(lang, "liquors")} className="inline-block border border-red px-2 py-0.5 font-serif text-xs text-red hover:bg-red hover:text-white">
                {n}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5 text-right text-xs" aria-live="polite">
          {asking ? (
            <span className="inline-flex flex-wrap items-center justify-end gap-2">
              <span className="text-muted">{t.my.removeAsk}</span>
              <button type="button" onClick={onRemove} className="bg-red px-3 py-1 text-white hover:bg-dark">
                {t.my.yes}
              </button>
              <button type="button" onClick={() => setAsking(false)} className="border border-line px-3 py-1 hover:border-ink">
                {t.my.no}
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setAsking(true)} className="text-muted underline underline-offset-4 hover:text-red">
              {t.my.remove}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
