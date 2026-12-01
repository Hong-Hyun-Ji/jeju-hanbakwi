"use client";

// 위에 고정된 메뉴: 왼쪽 낙관 + 회사 이름, 오른쪽 구역 이동.
// 흰 바탕에 가는 명조 글씨로 조용하게 두고, 지금 보는 구역은 먹색 글자와 붉은 점으로 표시합니다.
// 휴대폰에서는 메뉴가 둘째 줄로 내려가 가로로 밀어 볼 수 있습니다.
import { useActiveSection } from "@/hooks/useActiveSection";
import { BRAND, NAV } from "@/lib/brand";

const IDS = NAV.map((n) => n.id);

export function SiteHeader() {
  const active = useActiveSection(IDS);

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-line/70 bg-paper/85 text-ink backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 md:h-16 md:px-8">
        <a href="#top" className="flex h-12 items-center gap-2.5 font-serif md:h-auto">
          {/* 붉은 낙관 — 회사 이름의 첫 글자 */}
          <span className="grid h-7 w-7 place-items-center bg-red font-serif text-sm font-bold text-white" aria-hidden>
            {BRAND.name.slice(0, 1)}
          </span>
          <span className="tracking-[0.15em]">{BRAND.full}</span>
        </a>
        <nav aria-label="구역 이동" className="no-scrollbar -mx-5 flex w-[calc(100%+2.5rem)] overflow-x-auto px-3 md:mx-0 md:w-auto md:px-0">
          {NAV.map((n) => {
            const on = n.id === active;
            return (
              <a
                key={n.id}
                href={`#${n.id}`}
                aria-current={on ? "true" : undefined}
                className={`relative shrink-0 px-2.5 py-2.5 font-serif text-sm transition-colors md:py-5 ${
                  on ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {n.label}
                {on && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-red md:bottom-3" aria-hidden />}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
