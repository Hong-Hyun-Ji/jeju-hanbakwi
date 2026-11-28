"use client";

// 트윈쉽스(관광) 샘플 — 미리 보는 제주 해안
// 해안 명소와 포구를 "섬을 한 바퀴 도는 순서"로 한 곳씩 넘겨 보며, 사진과 지도로 먼저 다녀옵니다.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { FavoriteButton } from "@/components/FavoriteButton";
import { PhotoCredit } from "@/components/PhotoCredit";
import { SpotCard } from "@/components/SpotCard";
import { SpotImage } from "@/components/SpotImage";
import { SpotMapView } from "@/components/SpotMapView";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { TopicHeader } from "@/components/TopicHeader";
import { btnOutline, btnPrimary, chip } from "@/components/ui";
import { getCoastTour } from "@/lib/api";
import { filterCoast, stepIndex } from "@/lib/topics";
import type { CoastSpot, CoastTour } from "@/lib/types";
import { useAsync } from "@/hooks/useAsync";
import { useTopic } from "@/hooks/useTopic";

const FALLBACK = {
  company: "트윈쉽스",
  field: "관광",
  question: "여행자가 제주 해안 명소와 포구를 가기 전에 미리 보고 즐기게 하려면?",
};
const AUTO_SECONDS = 4; // 자동 넘김 간격

export default function CoastPage() {
  const topic = useTopic("coast");
  const tour = useAsync(getCoastTour);

  return (
    <div className="space-y-6">
      <TopicHeader topic={topic ?? FALLBACK} title={topic?.title ?? "미리 보는 제주 해안"} />
      {tour.loading && <Loading text="해안을 한 바퀴 돌아보는 중이에요..." />}
      {tour.error && <ErrorBox message={tour.error} onRetry={tour.reload} />}
      {tour.data && <Tour tour={tour.data} />}
    </div>
  );
}

function Tour({ tour }: { tour: CoastTour }) {
  const [section, setSection] = useState("");
  const [kind, setKind] = useState("");
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(false);

  const spots = useMemo(() => filterCoast(tour.items, section, kind), [tour.items, section, kind]);
  // 거른 뒤 목록이 짧아졌을 수 있으니, 차례를 늘 범위 안으로 맞춰 읽습니다.
  const current: CoastSpot | undefined = spots[stepIndex(index, 0, spots.length)];
  const move = (delta: number) => setIndex((i) => stepIndex(i, delta, spots.length));

  // 자동 넘김: 켜져 있는 동안 몇 초마다 다음 곳으로. 끄거나 화면을 떠나면 멈춥니다.
  useEffect(() => {
    if (!auto || spots.length < 2) return;
    const timer = setInterval(() => setIndex((i) => stepIndex(i, 1, spots.length)), AUTO_SECONDS * 1000);
    return () => clearInterval(timer);
  }, [auto, spots.length]);

  // 구간이나 종류를 바꾸면 그 목록의 처음부터 봅니다.
  const pick = (set: (value: string) => void) => (value: string) => {
    set(value);
    setIndex(0);
  };

  return (
    <>
      <div className="space-y-2">
        <Chips
          label="구간"
          options={[
            { value: "", text: `전체 ${tour.items.length}` },
            ...tour.sections.map((s) => ({ value: s.id, text: `${s.label} ${s.count}` })),
          ]}
          selected={section}
          onSelect={pick(setSection)}
        />
        <Chips
          label="종류"
          options={[{ value: "", text: "모두" }, ...tour.kinds.map((k) => ({ value: k, text: k }))]}
          selected={kind}
          onSelect={pick(setKind)}
        />
      </div>

      {!current ? (
        <Empty title="이 조건에 맞는 곳이 없어요" hint="구간이나 종류를 바꿔 보세요." />
      ) : (
        <>
          <section aria-label="미리 한 바퀴" className="overflow-hidden rounded-card border border-line bg-surface">
            <div className="grid md:grid-cols-5">
              <div className="md:col-span-3">
                <SpotImage
                  imageUrl={current.image_url}
                  title={current.title}
                  tags={current.theme_tags}
                  className="aspect-4/3 w-full md:aspect-auto md:h-full md:min-h-96"
                />
              </div>
              <div className="flex flex-col gap-3 p-4 md:col-span-2">
                {/* aria-live: 자동으로 넘어갈 때 화면 읽기 프로그램이 새 장소 이름을 읽어 줍니다 */}
                <div aria-live="polite" className="space-y-2">
                  <p className="text-xs font-semibold text-secondary">
                    {stepIndex(index, 0, spots.length) + 1} / {spots.length} · {current.kind} · {current.area}
                  </p>
                  <h2 className="text-xl font-extrabold">{current.title}</h2>
                  <p className="text-sm text-muted">{current.one_liner}</p>
                  <PhotoCredit spot={current} />
                </div>
                {/* key: 곳이 바뀌면 지도를 새로 그려 그 위치로 옮깁니다(Leaflet 의 처음 위치는 한 번만 읽힙니다) */}
                <SpotMapView key={current.id} spots={[current]} className="h-44 w-full rounded-card" />
                <div className="mt-auto flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => move(-1)} className={btnOutline} aria-label="이전 곳">
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => move(1)} className={btnPrimary}>
                    다음 곳 <ChevronRight size={18} aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => setAuto((on) => !on)} aria-pressed={auto} className={btnOutline}>
                    {auto ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                    {auto ? "멈춤" : "자동으로 한 바퀴"}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {/* key: 곳이 바뀌면 단추도 새로 만들어, 앞 곳에서 누른 찜 상태가 따라오지 않게 합니다 */}
                  <FavoriteButton key={current.id} spotId={current.id} />
                  <Link href={`/spots/${current.id}`} className="text-sm font-semibold text-secondary hover:underline">
                    자세히 보기
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section aria-label="이 구간의 곳" className="space-y-3">
            <h2 className="text-lg font-bold">한 바퀴 순서로 보기</h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
              {spots.map((spot) => (
                <SpotCard key={spot.id} spot={spot} />
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}

type ChipsProps = {
  label: string;
  options: { value: string; text: string }[];
  selected: string;
  onSelect: (value: string) => void;
};

function Chips({ label, options, selected, onSelect }: ChipsProps) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={selected === option.value}
          onClick={() => onSelect(option.value)}
          className={chip(selected === option.value)}
        >
          {option.text}
        </button>
      ))}
    </div>
  );
}
