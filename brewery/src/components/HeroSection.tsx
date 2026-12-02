// 첫 화면: 흰 바탕 아래로 수묵화처럼 번지는 한라산과 오름, 오른쪽에 제목과 붉은 낙관.
// 한국어 · 중국어는 세로쓰기, 영어는 세로로 세우면 읽기 어려워 가로로 둡니다.
// 수묵 풍경(public/art/ink-jeju.svg)은 이 페이지를 위해 직접 그린 그림입니다.
import { BRAND } from "@/lib/brand";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function HeroSection({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const vertical = t.brand.verticalTitle;

  return (
    <section id="top" className="relative overflow-hidden bg-paper text-ink">
      <img
        src="/art/ink-jeju.svg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full object-cover opacity-90"
      />
      <div className="relative mx-auto flex min-h-svh max-w-6xl flex-col justify-between gap-10 px-5 pt-32 pb-40 md:flex-row md:items-start md:px-8 md:pt-40">
        <div className={`max-w-md ${vertical ? "" : "order-2 md:order-1"}`}>
          <p className="font-display text-sm font-normal tracking-[0.4em] text-muted uppercase md:text-base">{BRAND.latin}</p>
          <p className="mt-6 leading-loose text-ink/75">{t.brand.heroSub}</p>
          {/* 두 갈래 길: 제주 술을 알아보러 가기(글 링크) · 와서 체험하기(붉은 버튼). 이 사이트가 바라는 행동이 '체험' 이라 버튼으로 눈에 띄게 둡니다. */}
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a
              href="#program"
              className="bg-red px-5 py-2.5 font-serif text-sm tracking-[0.15em] text-white transition-colors hover:bg-ink"
            >
              {t.brand.heroCta}
            </a>
            <a
              href="#history"
              className="border-b border-ink pb-1 font-serif text-sm tracking-[0.2em] transition-colors hover:border-red hover:text-red"
            >
              {t.brand.heroLink}
            </a>
          </div>
        </div>

        <div className={`flex items-start gap-5 ${vertical ? "self-end md:self-start" : "order-1 md:order-2"}`}>
          <h1
            className={
              vertical
                ? "vertical font-serif text-3xl leading-[1.6] font-semibold tracking-[0.35em] md:text-5xl"
                : "font-serif text-4xl leading-tight font-semibold md:text-5xl md:whitespace-nowrap lg:text-6xl"
            }
          >
            <span>{t.brand.heroTitle[0]}</span>
            <br />
            <span>{t.brand.heroTitle[1]}</span>
          </h1>
          <span
            className="vertical mt-2 grid shrink-0 place-items-center bg-red px-1.5 py-2 font-serif text-sm font-bold tracking-[0.2em] text-white md:text-base"
            aria-hidden
          >
            {BRAND.seal}
          </span>
        </div>
      </div>
    </section>
  );
}
