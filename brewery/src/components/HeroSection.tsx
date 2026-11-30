// 첫 화면(표지): 왼쪽에 금색 머리글과 큰 제목, 오른쪽에 제주별밤 병 사진.
import { BRAND } from "@/lib/brand";

export function HeroSection() {
  return (
    <section id="top" className="bg-night text-white">
      <div className="mx-auto grid min-h-svh max-w-6xl items-center gap-10 px-5 pt-32 pb-16 md:grid-cols-[1.2fr_1fr] md:px-8 md:pt-24">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gold md:text-sm">{BRAND.latin} · COMPANY PROFILE</p>
          <h1 className="mt-5 font-serif text-4xl leading-tight font-bold md:text-5xl lg:text-6xl">
            {BRAND.heroTitle[0]}
            <br />
            {BRAND.heroTitle[1]}
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-white/75">{BRAND.heroSub}</p>
          <a
            href="#flowers"
            className="mt-10 inline-block border border-gold px-6 py-3 text-sm tracking-widest text-gold transition-colors hover:bg-gold hover:text-night"
          >
            꽃술 3종 보기
          </a>
        </div>
        <img
          src="/products/hero-starnight.jpg"
          alt="별처럼 반짝이는 알갱이가 떠 있는 제주별밤 병"
          className="mx-auto max-h-[70vh] w-full max-w-sm rounded-sm object-cover"
        />
      </div>
    </section>
  );
}
