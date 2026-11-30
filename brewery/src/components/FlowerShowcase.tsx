"use client";

// 꽃술 3종: 탭으로 고르면 병 사진과 바탕색(연분홍 · 연노랑 · 연초록)이 함께 바뀝니다.
// 제품 색이 주인공이 되도록 이 구역만 꽃술 색을 바탕으로 씁니다.
import { useState } from "react";
import { Heading } from "@/components/Section";
import { TONE_CLASS, wrapIndex } from "@/lib/carousel";
import { FLOWERS } from "@/lib/content";

export function FlowerShowcase() {
  const [index, setIndex] = useState(0);
  const flower = FLOWERS[index];
  const tone = TONE_CLASS[flower.tone];

  // 탭 목록에서 왼쪽 · 오른쪽 화살표로도 고를 수 있게 합니다(접근성).
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") setIndex((i) => wrapIndex(i, 1, FLOWERS.length));
    if (e.key === "ArrowLeft") setIndex((i) => wrapIndex(i, -1, FLOWERS.length));
  }

  return (
    <section id="flowers" className={`transition-colors duration-700 ${tone.soft}`}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-2 md:gap-16 md:px-8 md:py-28">
        <div className="order-2 flex justify-center md:order-1">
          <img
            key={flower.id}
            src={flower.image}
            alt={`${flower.name} 병과 상자`}
            className="h-[60vh] max-h-[560px] w-auto animate-[rise_0.6s_ease-out] rounded-sm object-contain shadow-sm"
          />
        </div>

        <div className="order-1 md:order-2">
          <Heading eyebrow="FLOWER SERIES" title="꽃술 3종, 한 잔에 세 번의 감동" />

          <div role="tablist" aria-label="꽃술 고르기" onKeyDown={onKeyDown} className="mt-8 flex flex-wrap gap-2">
            {FLOWERS.map((f, i) => {
              const on = i === index;
              const t = TONE_CLASS[f.tone];
              return (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={on}
                  aria-controls="flower-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setIndex(i)}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors ${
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
            <h3 className="mt-2 font-serif text-3xl font-bold">{flower.name}</h3>
            <p className="mt-4 max-w-md leading-relaxed text-muted">{flower.story}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
