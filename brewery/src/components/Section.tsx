// 모든 구역이 함께 쓰는 틀: 바탕색 + 가운데 정렬 상자 + 머리글.
// 흰 종이(paper) · 안개(mist) 바탕을 번갈아 쓰고, 이야기가 무거운 구역만 검은(dark) 바탕을 씁니다.

type Tone = "dark" | "paper" | "mist";

const BG: Record<Tone, string> = {
  dark: "bg-dark text-white",
  paper: "bg-paper text-ink",
  mist: "bg-mist text-ink",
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
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-36">{children}</div>
    </section>
  );
}

/**
 * 머리글: 자간을 넓게 벌린 영문 큰 제목 → 붉은 짧은 선 → 한글 제목.
 * 기본은 가운데 정렬, 옆에 사진이 있는 구역은 align="left".
 */
export function Heading({
  eyebrow,
  title,
  onDark = false,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  onDark?: boolean;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <div className={center ? "text-center" : ""}>
      {/* 자간 때문에 글자 끝에 빈칸이 생겨 가운데가 틀어지므로, 같은 만큼 오른쪽을 당깁니다. */}
      <p
        className={`font-display text-xl font-light tracking-[0.4em] uppercase md:text-3xl ${
          center ? "-mr-[0.4em]" : ""
        } ${onDark ? "text-white" : "text-ink"}`}
      >
        {eyebrow}
      </p>
      <span className={`mt-5 block h-px w-10 ${onDark ? "bg-gold" : "bg-red"} ${center ? "mx-auto" : ""}`} aria-hidden />
      <h2
        className={`mt-5 font-serif text-lg leading-relaxed font-semibold md:text-2xl ${
          onDark ? "text-white/85" : "text-ink/85"
        }`}
      >
        {title}
      </h2>
    </div>
  );
}

/** 회사소개서에 없어 우리가 지어 쓴 내용에 붙이는 "예시 · 확정 전" 표시. 확정되면 dict 의 draft 를 false 로 바꿉니다. */
export function DraftBadge({ label, onDark = false }: { label: string; onDark?: boolean }) {
  return (
    <span
      className={`inline-block border border-dashed px-2 py-0.5 text-[11px] tracking-wide ${
        onDark ? "border-white/40 text-white/60" : "border-muted/60 text-muted"
      }`}
    >
      {label}
    </span>
  );
}

/** 위에 가는 선이 있는 글 묶음 (사명 · 사업 영역에서 씀) */
export function RedCard({ label, title, body }: { label: string; title: string; body: string }) {
  return (
    <div className="border-t border-ink/70 pt-6 md:min-h-56">
      <p className="font-display text-sm tracking-[0.3em] text-red">{label}</p>
      <h3 className="mt-3 font-serif text-lg font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-loose text-muted">{body}</p>
    </div>
  );
}
