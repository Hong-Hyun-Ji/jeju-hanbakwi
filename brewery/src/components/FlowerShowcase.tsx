"use client";

// 꽃술 3종: 탭으로 고르면 병 사진과 바탕색(연분홍 · 연노랑 · 연초록)이 함께 바뀝니다.
// 제품 색이 주인공이 되도록 이 구역만 꽃술 색을 바탕으로 씁니다.
import { useState } from "react";
import { Heading } from "@/components/Section";
import { TONE_CLASS, wrapIndex } from "@/lib/carousel";
import { FLOWER_ASSETS } from "@/lib/content";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function FlowerShowcase({ lang }: { lang: Lang }) {
  const { flowers } = getDict(lang);
  const [index, setIndex] = useState(0);
  const flower = flowers.items[index];
  const asset = FLOWER_ASSETS[index];
  const tone = TONE_CLASS[asset.tone];
  const count = FLOWER_ASSETS.length;

  // 탭 목록에서 왼쪽 · 오른쪽 화살표로도 고를 수 있게 합니다(접근성).
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") setIndex((i) => wrapIndex(i, 1, count));
    if (e.key === "ArrowLeft") setIndex((i) => wrapIndex(i, -1, count));
  }

  return (
    <section id="flowers" className={`transition-colors duration-700 ${tone.soft}`}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:px-8 md:py-24">
        <div className="order-2 flex justify-center md:order-1">
          <img
            key={asset.id}
            src={asset.image}
            alt={`${flower.name} ${flowers.imageAlt}`}
            // 사진의 흰 바탕이 꽃술 색 바탕에 녹아들도록 곱하기(multiply)로 겹칩니다.
            className="aspect-square w-full max-w-[560px] animate-[rise_0.6s_ease-out] object-contain mix-blend-multiply"
          />
        </div>

        <div className="order-1 md:order-2">
          <Heading eyebrow="Flowers" title={flowers.title} align="left" />

          <div role="tablist" aria-label={flowers.tabLabel} onKeyDown={onKeyDown} className="mt-8 flex flex-wrap gap-2">
            {flowers.items.map((f, i) => {
              const on = i === index;
              const t = TONE_CLASS[FLOWER_ASSETS[i].tone];
              return (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={on}
                  aria-controls="flower-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setIndex(i)}
                  className={`border px-4 py-2 font-serif text-sm transition-colors ${
                    on ? `${t.border} ${t.text} bg-white font-bold` : "border-line bg-white/60 text-muted hover:text-ink"
                  }`}
                >
                  {f.name}
                </button>
              );
            })}
          </div>

          <div id="flower-panel" role="tabpanel" className="mt-8">
            <p className={`text-sm font-bold tracking-widest ${tone.text}`}>{flower.season}</p>
            <h3 className="mt-2 font-serif text-3xl font-semibold">{flower.name}</h3>
            <p className="mt-4 max-w-md leading-relaxed text-muted">{flower.story}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
