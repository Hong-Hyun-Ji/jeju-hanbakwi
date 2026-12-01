// 마지막 세 구역: 찾아가는 양조장(어두운 바탕) → 연혁 → 함께할 파트너(문의 · 바닥글).
import { Heading, Section } from "@/components/Section";
import { BRAND } from "@/lib/brand";
import { EXPERIENCE, MILESTONES, PARTNER_FIELDS } from "@/lib/content";

export function ExperienceSection() {
  return (
    <Section id="experience" tone="dark">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_1.4fr] md:gap-14">
        <img
          src="/products/experience-cellar.jpg"
          alt="오크통이 양쪽으로 늘어선 숙성 저장고"
          className="max-h-[520px] w-full object-cover"
        />
        <div>
          <Heading eyebrow="Visit" title="찾아가는 양조장" onDark align="left" />
          <p className="mt-5 leading-relaxed text-white/80">
            마시고, 만들고, 맡기는 제주의 양조장. 농림축산식품부 &lsquo;찾아가는 양조장&rsquo; 지정을 목표로 준비합니다.
          </p>
          <dl className="mt-8 border-t border-white/15 text-sm">
            {EXPERIENCE.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 border-b border-white/15 py-3">
                <dt className="font-bold">{k}</dt>
                <dd className="text-white/75">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}

export function MilestonesSection() {
  return (
    <Section id="milestones" tone="paper">
      <Heading eyebrow="Milestones" title="걸어온 길, 걸어갈 길" />
      <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        {MILESTONES.map((m) => (
          // 지나온 일은 붉은 선, 앞으로의 계획은 옅은 선으로 나눕니다.
          <li key={m.title} className={`border-t pt-5 ${m.done ? "border-red" : "border-plan"}`}>
            <p className="font-display text-4xl text-red">{m.year}</p>
            <span
              className={`mt-2 inline-block px-3 py-0.5 text-xs font-bold ${
                m.done ? "bg-dark text-white" : "border border-red text-red"
              }`}
            >
              {m.done ? "완료" : "계획"}
            </span>
            <h3 className="mt-3 font-serif text-lg font-semibold">{m.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{m.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function PartnerSection() {
  return (
    <section id="partner" className="bg-dark text-white">
      <div className="mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-32">
        <p className="font-display text-xl font-light tracking-[0.4em] uppercase md:text-3xl">Partner</p>
        <span className="mt-5 block h-px w-10 bg-gold" aria-hidden />
        <h2 className="mt-6 font-serif text-3xl leading-snug font-semibold md:text-5xl">
          제주의 술을
          <br />
          함께 빚을 파트너를 찾습니다
        </h2>
        <p className="mt-6 text-white/80">{PARTNER_FIELDS.join(" · ")}</p>
        <div className="mt-8 space-y-1 text-sm text-white/65">
          <p>
            {BRAND.company} · 대표 {BRAND.ceo}
          </p>
          <p>{BRAND.address}</p>
          <p>
            <a href={`tel:${BRAND.phone}`} className="hover:text-gold">
              {BRAND.phone}
            </a>
            {" · "}
            <a href={`mailto:${BRAND.email}`} className="hover:text-gold">
              {BRAND.email}
            </a>
          </p>
        </div>
      </div>
      <footer className="border-t border-white/10 px-5 py-6 text-center text-xs leading-relaxed text-white/45">
        <p>{BRAND.drinkingWarning}</p>
        <p className="mt-1">{BRAND.notice}</p>
      </footer>
    </section>
  );
}
