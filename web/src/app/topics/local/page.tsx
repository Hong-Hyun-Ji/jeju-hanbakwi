"use client";

// 탐라아라길(로컬상품) 샘플 — 제주 술 · 특산품 도감
// 기업의 세 낱말 "알기 · 찾기 · 경험하기" 순서로 놓았습니다:
// 양조장 소개 → 알기(이 달의 꽃 · 제철 특산품) → 찾기(전통주 이야기) → 경험하기(양조장 위치).
// 도수 · 원료 같은 제품 정보는 회사에 확인하라는 조건이 있어, 양조장 소개에는 영상에 나온 것만 적었습니다.
import { useCallback, useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { SpotMapView } from "@/components/SpotMapView";
import { ErrorBox, Loading } from "@/components/States";
import { TopicHeader } from "@/components/TopicHeader";
import { card, chip } from "@/components/ui";
import { getLocalGuide } from "@/lib/api";
import { osmLink, seasonText } from "@/lib/topics";
import type { Brewery, LocalCompany, LocalFlower, LocalGuide } from "@/lib/types";
import { useAsync } from "@/hooks/useAsync";
import { useTopic } from "@/hooks/useTopic";

const FALLBACK = {
  company: "탐라아라길",
  field: "로컬상품",
  question: "양조장과 전통주를 사람들이 더 알고, 찾고, 경험하게 하려면?",
};
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export default function LocalPage() {
  const topic = useTopic("local");
  // null 이면 서버가 이번 달로 봅니다. 달을 고르면 그 달로 다시 묻습니다.
  const [month, setMonth] = useState<number | null>(null);
  const load = useCallback(() => getLocalGuide(month), [month]);
  const guide = useAsync(load);

  return (
    <div className="space-y-6">
      <TopicHeader topic={topic ?? FALLBACK} title={topic?.title ?? "제주 술 · 특산품 도감"} />
      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Guide guide={guide.data} onMonth={setMonth} />}
    </div>
  );
}

function Guide({ guide, onMonth }: { guide: LocalGuide; onMonth: (month: number) => void }) {
  return (
    <div className="space-y-8">
      {/* 샘플 자료라는 것과 음주 나이 안내는 늘 맨 위에 보입니다 */}
      <p role="note" className="rounded-card bg-sand px-4 py-3 text-sm text-muted ring-1 ring-line">
        {guide.notice}
      </p>

      <Company company={guide.company} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold">알기 · {guide.month}월의 꽃과 제철 특산품</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="달 고르기">
          {MONTHS.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={guide.month === m}
              onClick={() => onMonth(m)}
              className={chip(guide.month === m)}
            >
              {m}월
            </button>
          ))}
        </div>
        <Flowers flowers={guide.flowers} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {guide.products.map((product) => (
            // 제철이 아닌 것은 지우지 않고 흐리게 둡니다 — "언제 다시 오면 되는지"가 보이도록
            <li key={product.id} className={`${card} space-y-1.5 p-4 ${product.in_season ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-muted">
                  {product.kind} · {product.area}
                </span>
                {product.in_season && (
                  <span className="ml-auto rounded-pill bg-primary px-2.5 py-0.5 font-semibold text-white">지금 제철</span>
                )}
              </div>
              <h3 className="font-bold">{product.name}</h3>
              <p className="text-xs font-semibold text-secondary">{seasonText(product.months)}</p>
              <p className="text-sm text-muted">{product.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">찾기 · 제주 술 도감</h2>
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {guide.drinks.map((drink) => (
            <li key={drink.id} className={`${card} space-y-2 p-4`}>
              <p className="text-xs text-muted">
                {drink.kind} · {drink.strength}
              </p>
              <h3 className="text-lg font-bold">{drink.name}</h3>
              <p className="text-sm">{drink.story}</p>
              <dl className="space-y-1 text-sm">
                <div className="flex gap-2">
                  <dt className="shrink-0 font-semibold">맛</dt>
                  <dd className="text-muted">{drink.taste}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="shrink-0 font-semibold">어울리는 음식</dt>
                  <dd className="text-muted">{drink.pairing.join(" · ")}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <Breweries breweries={guide.breweries} />
    </div>
  );
}

// 주제를 낸 양조장. 영상에서 회사가 직접 말한 것만 옮기고, 적지 않은 것은 회사에 확인하라고 알립니다.
function Company({ company }: { company: LocalCompany }) {
  return (
    <section className="space-y-3 rounded-card bg-secondary p-5 text-white md:p-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-white/80">{company.where}</p>
        <h2 className="text-xl font-extrabold">{company.name}</h2>
        <p className="text-sm text-white/90">{company.name_story}</p>
      </div>
      <ul className="list-disc space-y-1 pl-5 text-sm text-white/90">
        {company.history.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <dl className="grid gap-3 sm:grid-cols-2">
        {company.lineup.map((group) => (
          <div key={group.group} className="space-y-1.5 rounded-card bg-white/10 p-3">
            <dt className="text-sm font-bold">{group.group}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {group.items.map((name) => (
                <span key={name} className="rounded-pill bg-white px-2.5 py-0.5 text-xs font-semibold text-secondary">
                  {name}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-white/80">
        {company.confirm} (출처: {company.source})
      </p>
    </section>
  );
}

// 꽃술의 꽃 세 가지 — 이 화면이 담은 제주 이야기입니다. 고른 달에 피는 꽃만 또렷하게 보입니다.
function Flowers({ flowers }: { flowers: LocalFlower[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {flowers.map((flower) => (
        <li key={flower.id} className={`${card} space-y-1.5 p-4 ${flower.in_bloom ? "" : "opacity-60"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">{flower.name}</h3>
            {flower.in_bloom && (
              <span className="ml-auto rounded-pill bg-primary px-2.5 py-0.5 text-xs font-semibold text-white">지금 피는 꽃</span>
            )}
          </div>
          <p className="text-xs font-semibold text-secondary">{seasonText(flower.months)}</p>
          <p className="text-sm text-muted">{flower.story}</p>
        </li>
      ))}
    </ul>
  );
}

function Breweries({ breweries }: { breweries: Brewery[] }) {
  // 지도 부품은 번호(id)가 숫자인 곳을 받습니다. 양조장의 id 는 글자라서 차례 번호를 붙여 넘깁니다.
  const pins = useMemo(
    () => breweries.map((b, i) => ({ id: i + 1, title: b.name, lat: b.lat, lng: b.lng })),
    [breweries],
  );
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">경험하기 · 양조장 찾아가기</h2>
      <SpotMapView spots={pins} detailLinks={false} className="h-72 w-full rounded-card" />
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {breweries.map((brewery) => (
          <li key={brewery.id} className={`${card} space-y-1.5 p-4`}>
            <p className="text-xs text-muted">
              {brewery.area} · {brewery.town}
            </p>
            <h3 className="font-bold">{brewery.name}</h3>
            <p className="text-xs font-semibold text-secondary">{brewery.drinks.join(" · ")}</p>
            <p className="text-sm text-muted">{brewery.note}</p>
            <a
              href={osmLink(brewery.lat, brewery.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-semibold text-secondary hover:underline"
            >
              <MapPin size={14} aria-hidden="true" />
              지도에서 대략의 위치 보기
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
