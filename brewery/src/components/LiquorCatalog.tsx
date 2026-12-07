"use client";

// 제주 술 이야기(팸플릿) → 전통주 도감: 종류 탭 → 서버(/liquors)에서 받은 카드 목록.
// 팸플릿의 "○○ 보러 가기" 를 누르면 도감의 종류 탭이 바뀌고 도감 머리로 내려갑니다.
// 불러오는 중 · 결과 없음 · 오류(서버 꺼짐) 세 상태를 모두 그립니다.
// 탭 · 안내 글은 언어를 따르지만, 술 이름 · 맛 설명은 서버 데이터가 한국어뿐이라 그대로 보여 줍니다.
// 실제 제주 술의 사실 정보만 쓰고, 사진 대신 직접 그린 병 그림을 씁니다. 출처는 카드마다 링크로 밝힙니다.
import { useEffect, useRef, useState } from "react";
import { Heading, Section } from "@/components/Section";
import { SoolStory } from "@/components/SoolStory";
import { useHorizontalScroll } from "@/hooks/useHorizontalScroll";
import { useLiquors } from "@/hooks/useLiquors";
import { useMyBrews } from "@/hooks/useMyBrews";
import type { Liquor, LiquorFilter } from "@/lib/api";
import { getDict, type Dict } from "@/lib/dict";
import { formatPrice, myPath, type Lang } from "@/lib/i18n";
import { DOT } from "@/lib/dict/glue";
import { LIQUOR_TYPES, localizedText, safeHttpUrl, sourceHost } from "@/lib/liquor";

const FILTERS: LiquorFilter[] = ["전체", ...LIQUOR_TYPES];

export function LiquorCatalog({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const copy = t.liquor;
  const [type, setType] = useState<LiquorFilter>("전체");
  // 입력 칸의 글자(text)와 서버에 보내는 검색어(q)를 나눕니다. 글자를 칠 때마다 요청하지 않도록 0.3초 쉬고 보냅니다.
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function onSearch(value: string) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setQ(value.trim()), 300);
  }
  const { state, retry, loadMore, loadingMore } = useLiquors(type, q);
  const { brews } = useMyBrews();
  // 카드가 많아 세로로 길어지지 않도록 한 줄로 두고 옆으로 넘겨 봅니다. 종류가 바뀌면 맨 앞으로.
  const { attach, atStart, atEnd, progress, scrollPage } = useHorizontalScroll<HTMLDivElement>(state.status === "ok" ? `${type}:${q}:${state.items.length}` : "");

  function explore(next: LiquorFilter) {
    setType(next);
    document.getElementById("liquor-list")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <Section id="liquors" tone="paper">
      <SoolStory lang={lang} onExplore={explore} />

      {/* 팸플릿 아래, 도감 */}
      <div id="liquor-list" className="mt-24 scroll-mt-20 border-t border-line pt-24 md:mt-32 md:pt-32">
        <Heading eyebrow={copy.eyebrow} title={copy.title} />
      </div>
      <div className="mt-6 text-center">
        <span className="inline-block border border-red px-3 py-1 text-xs font-bold text-red">{copy.badge}</span>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted">{copy.lead}</p>
        {copy.dataNote && <p className="mx-auto mt-2 max-w-2xl text-xs text-muted">{copy.dataNote}</p>}
        {/* 술 빚기 체험에서 담은 '나의 도감' 바로가기. 담은 술이 있으면 개수도 보여 줍니다. */}
        <a href={myPath(lang)} className="mt-5 inline-block border-b border-ink pb-0.5 font-serif text-sm hover:border-red hover:text-red">
          {brews && brews.length > 0 ? t.my.viewCount(brews.length) : t.my.view} →
        </a>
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

      {/* 검색: 이름 · 양조장 · 지역 · 맛 · 음식에서 찾습니다(서버 /liquors?q=). */}
      <form role="search" onSubmit={(e) => { e.preventDefault(); clearTimeout(timer.current); setQ(text.trim()); }} className="mx-auto mt-8 max-w-xl">
        <input
          type="search"
          value={text}
          maxLength={50}
          onChange={(e) => onSearch(e.target.value)}
          aria-label={copy.searchLabel}
          placeholder={copy.searchPlaceholder}
          className="w-full border border-line bg-card px-4 py-3 text-sm outline-none focus:border-ink"
        />
      </form>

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
          <p className="border border-line bg-card p-6 text-sm text-muted">{q ? copy.noResult.replace("{q}", q) : copy.empty}</p>
        )}

        {state.status === "ok" && state.items.length > 0 && (
          <>
            <div className="flex items-center justify-between gap-4">
              <p className="font-serif text-sm text-muted">{copy.count(state.total)}</p>
              {/* 앞 · 뒤 버튼. 손가락이나 트랙패드로 밀어도 넘어갑니다. */}
              <div className="flex gap-2">
                <RailButton label={copy.prev} disabled={atStart} onClick={() => scrollPage(-1)}>
                  ←
                </RailButton>
                <RailButton label={copy.next} disabled={atEnd} onClick={() => scrollPage(1)}>
                  →
                </RailButton>
              </div>
            </div>
            <div
              ref={attach}
              role="region"
              aria-label={copy.title}
              tabIndex={0}
              className="no-scrollbar mt-6 -mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-5 px-5 pb-2 md:mx-0 md:scroll-px-0 md:px-0"
            >
              {state.items.map((liquor) => (
                // 휴대폰 1.3장 · 태블릿 2.3장 · 넓은 화면 4장이 보이게 해서 "옆에 더 있다" 는 걸 알 수 있게 합니다.
                <div key={liquor.id} className="w-[75%] shrink-0 snap-start sm:w-[42%] lg:w-[calc((100%-4.5rem)/4)]">
                  <LiquorCard liquor={liquor} lang={lang} copy={copy} />
                </div>
              ))}
            </div>
            {/* 얼마나 넘겼는지 보여 주는 가는 막대 */}
            <div className="mt-6 h-px w-full bg-line" aria-hidden>
              <div className="h-px bg-red transition-[width] duration-300" style={{ width: `${Math.max(8, progress * 100)}%` }} />
            </div>
            {/* 커서 방식: 서버가 "더 있다"(next_cursor)고 한 때만 보여 줍니다. */}
            {state.nextCursor !== null && (
              <div className="mt-6 text-center">
                <button type="button" onClick={loadMore} disabled={loadingMore} className="border border-ink/70 px-6 py-2 font-serif text-sm hover:bg-dark hover:text-white disabled:opacity-50">
                  {loadingMore ? copy.loadingMore : copy.loadMore}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Section>
  );
}

function LiquorCard({ liquor, lang, copy }: { liquor: Liquor; lang: Lang; copy: Dict["liquor"] }) {
  const text = localizedText(liquor, lang);
  return (
    // 카드 테두리 없이 그림과 글만 둡니다. 도수는 영문 글꼴의 큰 숫자로 눈에 띄게.
    <article className="group">
      {liquor.image ? (
        <img
          src={liquor.image}
          alt={`${text.name} ${copy.imageAlt}`}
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
        <h3 className="mt-3 font-serif text-lg font-semibold">{text.name}</h3>
        {/* 번역된 이름 아래에 한국어 이름을 함께 — 가게나 병에서 한글로 찾을 수 있게 */}
        {text.name !== liquor.name && (
          <p lang="ko" className="text-xs text-muted">
            {liquor.name}
          </p>
        )}
        <p className="mt-1 text-xs text-muted">
          {text.brewery}{DOT}{text.area}{DOT}{liquor.volume_ml}ml
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink/80">{text.tasting_note}</p>
        <p className="mt-3 text-xs text-muted">
          {copy.pairing}: {text.pairing}
        </p>
        {/* 가격은 확인한 출처가 있을 때만 보여 줍니다(조사 때의 참고 가격). */}
        {liquor.price !== null && (
          <p className="mt-2 text-sm">
            {formatPrice(liquor.price, lang)} <span className="text-xs text-muted">{copy.priceNote}</span>
          </p>
        )}
        {safeHttpUrl(liquor.source_url) && (
          <p className="mt-2 text-xs text-muted">
            {copy.source}:{" "}
            <a href={safeHttpUrl(liquor.source_url)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-red">
              {liquor.source || sourceHost(liquor.source_url)}
            </a>
          </p>
        )}
      </div>
    </article>
  );
}

function RailButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-10 w-10 place-items-center border border-ink/70 font-serif text-lg transition-colors hover:bg-dark hover:text-white disabled:cursor-default disabled:border-line disabled:text-line disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function LoadingGrid({ text }: { text: string }) {
  return (
    <div>
      <p className="text-sm text-muted">{text}</p>
      {/* 실제 카드처럼 한 줄로 */}
      <div className="mt-4 flex gap-6 overflow-hidden">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[4/5] w-[75%] shrink-0 animate-pulse rounded-sm bg-mist sm:w-[42%] lg:w-[calc((100%-4.5rem)/4)]" />
        ))}
      </div>
    </div>
  );
}
