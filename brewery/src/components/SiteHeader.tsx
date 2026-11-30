"use client";

// 위에 고정된 메뉴: 왼쪽 회사 이름, 오른쪽 구역 이동. 지금 보는 구역은 금색 밑줄로 표시합니다.
// 휴대폰에서는 메뉴가 둘째 줄로 내려가 가로로 밀어 볼 수 있습니다.
import { useActiveSection } from "@/hooks/useActiveSection";
import { BRAND, NAV } from "@/lib/brand";

const IDS = NAV.map((n) => n.id);

export function SiteHeader() {
  const active = useActiveSection(IDS);

  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-night/90 text-white backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-5 md:h-14 md:px-8">
        <a href="#top" className="flex h-12 items-center gap-2 font-serif font-bold md:h-auto">
          <span className="h-2.5 w-2.5 bg-gold" aria-hidden />
          {BRAND.full}
        </a>
        <nav aria-label="구역 이동" className="no-scrollbar -mx-5 flex w-[calc(100%+2.5rem)] overflow-x-auto px-3 md:mx-0 md:w-auto md:px-0">
          {NAV.map((n) => {
            const on = n.id === active;
            return (
              <a
                key={n.id}
                href={`#${n.id}`}
                aria-current={on ? "true" : undefined}
                className={`shrink-0 border-b-2 px-3 py-2.5 text-sm transition-colors md:py-4 ${
                  on ? "border-gold text-gold" : "border-transparent text-white/70 hover:text-white"
                }`}
              >
                {n.label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
