// 첫 화면: 흰 바탕 아래로 수묵화처럼 번지는 한라산과 오름, 오른쪽에 세로쓰기 제목과 붉은 낙관.
// 수묵 풍경(public/art/ink-jeju.svg)은 이 페이지를 위해 직접 그린 그림입니다.
import { BRAND } from "@/lib/brand";

export function HeroSection() {
  return (
    <section id="top" className="relative overflow-hidden bg-paper text-ink">
      <img
        src="/art/ink-jeju.svg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full object-cover opacity-90"
      />
      <div className="relative mx-auto flex min-h-svh max-w-6xl flex-col justify-between gap-10 px-5 pt-32 pb-40 md:flex-row md:items-start md:px-8 md:pt-40">
        <div className="max-w-md">
          <p className="font-display text-sm font-light tracking-[0.4em] text-muted uppercase md:text-base">{BRAND.latin}</p>
          <p className="mt-6 leading-loose text-ink/75">{BRAND.heroSub}</p>
          <a
            href="#history"
            className="mt-8 inline-block border-b border-ink pb-1 font-serif text-sm tracking-[0.2em] transition-colors hover:border-red hover:text-red"
          >
            제주 술의 역사 보기
          </a>
        </div>

        {/* 세로쓰기 제목 + 낙관. 휴대폰에서도 세로로 두어 첫인상을 지킵니다. */}
        <div className="flex items-start gap-5 self-end md:self-start">
          <h1 className="vertical font-serif text-3xl leading-[1.6] font-semibold tracking-[0.35em] md:text-5xl">
            <span>{BRAND.heroTitle[0]}</span>
            <br />
            <span>{BRAND.heroTitle[1]}</span>
          </h1>
          <span
            className="vertical mt-2 grid place-items-center bg-red px-1.5 py-2 font-serif text-sm font-bold tracking-[0.2em] text-white md:text-base"
            aria-hidden
          >
            {BRAND.name.slice(0, 2)}
          </span>
        </div>
      </div>
    </section>
  );
}
