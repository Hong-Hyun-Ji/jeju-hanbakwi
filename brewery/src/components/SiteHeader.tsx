"use client";

// 위에 고정된 메뉴: 왼쪽 낙관 + 회사 이름, 가운데 구역 이동, 오른쪽 언어 버튼(한국어 · EN · 中文).
// 흰 바탕에 가는 명조 글씨로 조용하게 두고, 지금 보는 구역은 먹색 글자와 붉은 점으로 표시합니다.
// 휴대폰에서는 메뉴가 둘째 줄로 내려가 가로로 밀어 볼 수 있고, 아래로 내리는 동안에는 접어 화면을 덜 가립니다.
import { useActiveSection } from "@/hooks/useActiveSection";
import { useKeepHashInView } from "@/hooks/useKeepHashInView";
import { useScrollState } from "@/hooks/useScrollState";
import { BRAND } from "@/lib/brand";
import { getDict } from "@/lib/dict";
import { LANGS, LANG_LABEL, langPath, type Lang } from "@/lib/i18n";

// 구역 id 는 세 언어가 같습니다(글 사전 테스트로 확인). 렌더마다 새 배열을 만들지 않도록 밖에 한 번만 둡니다.
// 표지(top)도 넣어 두어야, 맨 위에서 언어를 바꿀 때 역사 구역으로 건너뛰지 않습니다.
const NAV_IDS = ["top", ...getDict("ko").nav.map((n) => n.id)];

export function SiteHeader({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const active = useActiveSection(NAV_IDS);
  // 언어를 바꾸거나 #구역 주소로 들어왔을 때, 늦게 오는 도감 카드 때문에 자리가 밀리지 않게 합니다.
  useKeepHashInView();
  const { goingDown } = useScrollState();

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-line/70 bg-paper text-ink">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-5 md:h-16 md:flex-nowrap md:px-8">
        <a href="#top" className="flex h-12 shrink-0 items-center gap-2.5 font-serif md:h-auto">
          {/* 붉은 낙관 — 회사 이름의 첫 글자 */}
          <span className="grid h-7 w-7 place-items-center bg-red font-serif text-sm font-bold text-white" aria-hidden>
            {BRAND.seal.slice(0, 1)}
          </span>
          <span className="tracking-[0.15em]">{t.brand.full}</span>
        </a>

        {/* 언어 버튼. 지금 보던 구역을 주소 뒤(#)에 붙여, 바꾼 뒤에도 같은 자리를 보여 줍니다.
            휴대폰 폭에서 이름 옆 한 줄에 들어가야 해서 글자를 12px 로 둡니다(text-xs 는 13px). */}
        <div role="group" aria-label={t.ui.langLabel} className="flex items-center gap-1 text-[12px] md:order-3">
          {LANGS.map((l) => {
            const on = l === lang;
            return (
              <a
                key={l}
                href={langPath(l, active)}
                hrefLang={l}
                lang={l}
                aria-current={on ? "true" : undefined}
                className={`px-2 py-1 transition-colors ${on ? "bg-dark text-white" : "text-muted hover:text-ink"}`}
              >
                {LANG_LABEL[l]}
              </a>
            );
          })}
        </div>

        <nav
          aria-label={t.ui.navLabel}
          className={`no-scrollbar -mx-5 flex w-[calc(100%+2.5rem)] overflow-x-auto px-3 transition-[max-height] duration-200 md:order-2 md:mx-0 md:max-h-none md:w-auto md:min-w-0 md:px-0 ${
            goingDown ? "max-h-0" : "max-h-12"
          }`}
        >
          {t.nav.map((n) => {
            const on = n.id === active;
            return (
              <a
                key={n.id}
                href={`#${n.id}`}
                aria-current={on ? "true" : undefined}
                className={`relative shrink-0 px-2 py-2.5 font-serif text-sm whitespace-nowrap transition-colors md:py-5 ${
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
