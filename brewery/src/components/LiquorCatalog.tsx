"use client";

// 전통주 도감: 종류 탭 → 서버(/liquors)에서 받은 카드 목록.
// 불러오는 중 · 결과 없음 · 오류(서버 꺼짐) 세 상태를 모두 그립니다.
// 탭 · 안내 글은 언어를 따르지만, 술 이름 · 맛 설명은 서버 데이터가 한국어뿐이라 그대로 보여 줍니다.
// 실제 제주 술의 사실 정보만 쓰고, 사진 대신 직접 그린 병 그림을 씁니다. 출처는 카드마다 링크로 밝힙니다.
import { useState } from "react";
import { Heading, Section } from "@/components/Section";
import { useLiquors } from "@/hooks/useLiquors";
import type { Liquor, LiquorFilter } from "@/lib/api";
import { getDict, type Dict } from "@/lib/dict";
import { formatPrice, type Lang } from "@/lib/i18n";
import { LIQUOR_TYPES, sourceHost } from "@/lib/liquor";

const FILTERS: LiquorFilter[] = ["전체", ...LIQUOR_TYPES];

export function LiquorCatalog({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const copy = t.liquor;
  const [type, setType] = useState<LiquorFilter>("전체");
  const { state, retry } = useLiquors(type);

  return (
    <Section id="liquors" tone="paper">
      <Heading eyebrow={copy.eyebrow} title={copy.title} />
      <div className="mt-6 text-center">
        <span className="inline-block border border-red px-3 py-1 text-xs font-bold text-red">{copy.badge}</span>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted">{copy.lead}</p>
        {copy.dataNote && <p className="mx-auto mt-2 max-w-2xl text-xs text-muted">{copy.dataNote}</p>}
      </div>

      {/* 종류 탭: 가는 명조 글씨, 고른 것만 먹색 + 붉은 점. 휴대폰 폭에서는 가로로 밀어 봅니다. */}
      <div role="tablist" aria-label={copy.tabLabel} className="no-scrollbar mt-12 flex justify-start gap-6 overflow-x-auto border-b border-line sm:justify-center md:gap-10">
        {FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={type === f}
            onClick={() => setType(f)}
            className={`relative shrink-0 pb-4 font-serif text-base transition-colors md:text-lg ${
              type === f ? "text-ink" : "text-muted hover:text-ink"
            }`}
          >
            {copy.types[f]}
            {type === f && <span className="absolute -bottom-px left-0 h-0.5 w-full bg-red" aria-hidden />}
          </button>
        ))}
      </div>

      {/* 고른 종류의 내력. 술을 고르기 전에 "어디서 온 술인지" 를 먼저 읽게 합니다. */}
      <div className="mt-10 grid gap-4 bg-mist p-6 md:grid-cols-[16rem_1fr] md:gap-10 md:p-10">
        <h3 className="font-serif text-lg font-semibold md:text-xl">{copy.stories[type].title}</h3>
        <p className="text-sm leading-loose text-ink/75 md:text-base">{copy.stories[type].body}</p>
      </div>

      <div className="mt-12" aria-live="polite">
        {state.status === "loading" && <LoadingGrid text={copy.loading} />}

        {state.status === "error" && (
          <div className="border border-line bg-card p-6">
            <p className="font-bold">{copy.errorTitle}</p>
            <p className="mt-2 text-sm text-muted">{copy.errorHelp}</p>
            <p className="mt-1 text-xs text-muted">({state.message})</p>
            <button onClick={retry} className="mt-4 bg-dark px-5 py-2 text-sm font-bold text-white">
              {copy.retry}
            </button>
          </div>
        )}

        {state.status === "ok" && state.items.length === 0 && (
          <p className="border border-line bg-card p-6 text-sm text-muted">{copy.empty}</p>
        )}

        {state.status === "ok" && state.items.length > 0 && (
          <>
            <p className="text-right font-serif text-sm text-muted">{copy.count(state.total)}</p>
            <div className="mt-6 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {state.items.map((liquor) => (
                <LiquorCard key={liquor.id} liquor={liquor} lang={lang} copy={copy} />
              ))}
            </div>
          </>
        )}
      </div>
    </Section>
  );
}

function LiquorCard({ liquor, lang, copy }: { liquor: Liquor; lang: Lang; copy: Dict["liquor"] }) {
  return (
    // 카드 테두리 없이 그림과 글만 둡니다. 도수는 영문 글꼴의 큰 숫자로 눈에 띄게.
    <article className="group">
      {liquor.image ? (
        <img
          src={liquor.image}
          alt={`${liquor.name} ${copy.imageAlt}`}
          className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="aspect-[4/5] w-full bg-mist" aria-hidden />
      )}
      <div className="pt-5">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <p className="font-serif text-sm text-muted">{copy.types[liquor.type]}</p>
          <p className="font-display text-2xl text-red">
            {liquor.abv}
            <span className="text-base">°</span>
          </p>
        </div>
        <h3 className="mt-3 font-serif text-lg font-semibold">{liquor.name}</h3>
        <p className="mt-1 text-xs text-muted">
          {liquor.brewery} · {liquor.area} · {liquor.volume_ml}ml
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink/80">{liquor.tasting_note}</p>
        <p className="mt-3 text-xs text-muted">
          {copy.pairing}: {liquor.pairing}
        </p>
        {/* 가격은 확인한 출처가 있을 때만 보여 줍니다(조사 때의 참고 가격). */}
        {liquor.price !== null && (
          <p className="mt-2 text-sm">
            {formatPrice(liquor.price, lang)} <span className="text-xs text-muted">{copy.priceNote}</span>
          </p>
        )}
        {liquor.source_url && (
          <p className="mt-2 text-xs text-muted">
            {copy.source}:{" "}
            <a href={liquor.source_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-red">
              {liquor.source || sourceHost(liquor.source_url)}
            </a>
          </p>
        )}
      </div>
    </article>
  );
}

function LoadingGrid({ text }: { text: string }) {
  return (
    <div>
      <p className="text-sm text-muted">{text}</p>
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-sm bg-mist" />
        ))}
      </div>
    </div>
  );
}
