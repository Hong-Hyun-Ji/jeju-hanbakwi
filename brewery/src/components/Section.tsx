// 모든 구역이 함께 쓰는 틀: 바탕색 + 가운데 정렬 상자 + 머리글(영문 작은 글씨 · 큰 제목).
// 회사소개서처럼 바탕을 night · cream · beige 세 가지로 번갈아 씁니다.

type Tone = "night" | "cream" | "beige";

const BG: Record<Tone, string> = {
  night: "bg-night text-white",
  cream: "bg-cream text-ink",
  beige: "bg-beige text-ink",
};

type Props = {
  id?: string;
  tone: Tone;
  className?: string;
  children: React.ReactNode;
};

export function Section({ id, tone, className = "", children }: Props) {
  return (
    <section id={id} className={`${BG[tone]} ${className}`}>
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">{children}</div>
    </section>
  );
}

/** 작은 영문 머리글 + 큰 제목. 어두운 바탕(onDark)에서는 머리글이 금색이 됩니다. */
export function Heading({ eyebrow, title, onDark = false }: { eyebrow: string; title: React.ReactNode; onDark?: boolean }) {
  return (
    <div>
      <p className={`text-xs font-bold tracking-[0.2em] md:text-sm ${onDark ? "text-gold" : "text-red"}`}>{eyebrow}</p>
      <h2 className="mt-3 font-serif text-2xl leading-snug font-bold md:text-4xl">{title}</h2>
    </div>
  );
}

/** 위에 붉은 선이 있는 카드 (사명 · 사업 영역에서 씀) */
export function RedCard({ label, title, body }: { label: string; title: string; body: string }) {
  return (
    <div className="rounded-sm border-t-4 border-red bg-card p-6 md:min-h-60">
      <p className="text-xs font-bold tracking-[0.15em] text-red">{label}</p>
      <h3 className="mt-2 font-serif text-lg font-bold">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}
