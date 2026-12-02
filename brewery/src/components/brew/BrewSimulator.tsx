"use client";

// 나만의 제주 술 빚기: 곡식 → 찌기 → 누룩 → 발효 → 거르기/내리기 → 숙성 → 완성.
// 단계마다 방문자가 직접 누르고(꾹 누르기 · 여러 번 누르기 · 슬라이더) 그 결과가 다음 단계에 이어집니다.
// 계산은 lib/brewSim.ts, 그림은 BrewArt.tsx, 글은 lib/dict 의 brew 에 있습니다.
import { useCallback, useState } from "react";
import { useMyBrews } from "@/hooks/useMyBrews";
import { Gosori, Jar, ResultBottle } from "@/components/brew/BrewArt";
import { useHold } from "@/hooks/useHold";
import {
  distillAbv,
  distillMl,
  dropAbv,
  fermentAbv,
  fermentState,
  finalAbv,
  bottleColor,
  finalType,
  isSour,
  pathColor,
  similarLiquors,
  type BrewPath,
  type Grain,
  type Temp,
  type Vessel,
} from "@/lib/brewSim";
import { getDict } from "@/lib/dict";
import { DOT } from "@/lib/dict/glue";
import { langPath, myPath, type Lang } from "@/lib/i18n";
import { makeBrew, NAME_MAX } from "@/lib/myBrews";

const GRAINS: Grain[] = ["millet", "rice", "barley"];
const TEMPS: Temp[] = ["cool", "mild", "hot"];
const PATHS: BrewPath[] = ["takju", "yakju", "distill"];
const VESSELS: Vessel[] = ["onggi", "oak", "none"];

// 곡식 · 술 색 (그림용)
const GRAIN_COLOR: Record<Grain, string> = { rice: "#f3efe4", millet: "#e9cf7a", barley: "#c9a46b" };

const NURUK_TIMES = 3;
const STIR_TIMES = 5;

export function BrewSimulator({ lang }: { lang: Lang }) {
  const t = getDict(lang).brew;
  const my = getDict(lang).my;
  const { brews, save } = useMyBrews();
  // 담은 결과: 아직 안 담음(null) · 담음 · 저장 실패
  const [saved, setSaved] = useState<"ok" | "error" | null>(null);
  const [step, setStep] = useState(0); // 0 시작 화면, 1~7 단계
  const [grain, setGrain] = useState<Grain | null>(null);
  const [sprinkles, setSprinkles] = useState(0);
  const [days, setDays] = useState(7);
  const [temp, setTemp] = useState<Temp>("mild");
  const [path, setPath] = useState<BrewPath | null>(null);
  const [stirs, setStirs] = useState(0);
  const [scooped, setScooped] = useState(false);
  const [distilled, setDistilled] = useState(false);
  const [vessel, setVessel] = useState<Vessel | null>(null);
  const [name, setName] = useState("");

  const steam = useHold(2500);
  const settle = useHold(2000);
  // 고소리는 끝까지 받으면 저절로 멈춥니다(더 나올 술이 없음).
  const onDistillEnd = useCallback(() => setDistilled(true), []);
  const distill = useHold(7000, onDistillEnd);

  const baseAbv = fermentAbv(days, temp);
  const sour = isSour(days, temp);
  const state = fermentState(days, temp);
  const fraction = distill.progress;

  function restart() {
    setStep(0);
    setGrain(null);
    setSprinkles(0);
    setDays(7);
    setTemp("mild");
    setPath(null);
    setStirs(0);
    setScooped(false);
    setDistilled(false);
    setVessel(null);
    setName("");
    setSaved(null);
    steam.reset();
    settle.reset();
    distill.reset();
  }

  // 이 단계를 마쳤는지 (다음 버튼을 켤지)
  const processDone =
    path === "takju" ? stirs >= STIR_TIMES : path === "yakju" ? scooped : path === "distill" ? distilled : false;
  const canNext = [true, grain !== null, steam.finished, sprinkles >= NURUK_TIMES, days >= 1, processDone, vessel !== null, false][step];

  // ---------- 그림(왼쪽 무대) ----------
  function stage() {
    const grainColor = grain ? GRAIN_COLOR[grain] : "#e9cf7a";
    if (step === 5 && path === "distill") return <Gosori heat={distill.holding} fraction={fraction} />;
    if (step >= 7 && path) {
      const kind = finalType(path);
      const color = bottleColor(path, vessel);
      return <ResultBottle name={name || t.result.defaultName} abv={finalAbv(path, baseAbv, fraction, sour)} kind={kind} color={color} />;
    }
    const filled = step >= 1 && grain !== null;
    let color = grainColor;
    let bubbles = 0;
    if (step >= 3 && sprinkles > 0) bubbles = 3 + sprinkles * 2;
    if (step >= 4) {
      bubbles = state === "start" ? 3 : state === "bubbling" ? 16 : state === "calm" ? 5 : 10;
      color = sour ? "#b9b46a" : state === "calm" ? "#e6cf86" : "#ead9a6";
    }
    if (step === 5 && path === "takju") color = stirs > 0 ? pathColor("takju") : color;
    if (step === 5 && path === "yakju") color = settle.progress > 0.2 ? "#f0dc95" : color;
    if (step >= 6 && path) color = pathColor(path);
    return (
      <Jar
        fill={filled ? (step === 1 ? 0.45 : 0.7) : 0}
        color={color}
        grainColor={grainColor}
        dropping={step === 1 && grain !== null}
        steam={step === 2 ? (steam.holding ? 1 : steam.finished ? 0.3 : 0) : 0}
        fire={step === 2 && steam.holding ? 1 : 0}
        bubbles={bubbles}
        sprinkles={step === 3 ? sprinkles : 0}
        layered={step === 5 && path === "yakju" && settle.progress > 0.3}
      />
    );
  }

  // ---------- 조작(오른쪽) ----------
  function controls() {
    switch (step) {
      case 1:
        return (
          <Panel title={t.grain.title} hint={t.grain.hint}>
            <div className="grid gap-3">
              {GRAINS.map((g) => (
                <Choice key={g} on={grain === g} onClick={() => setGrain(g)} title={t.grain.items[g].name} desc={t.grain.items[g].desc} swatch={GRAIN_COLOR[g]} />
              ))}
            </div>
            {grain && <Done text={t.grain.added} />}
          </Panel>
        );
      case 2:
        return (
          <Panel title={grain === "millet" ? t.steam.titleMillet : t.steam.title} hint={t.steam.hint}>
            <HoldButton bind={steam.bind} progress={steam.progress} holding={steam.holding} label={grain === "millet" ? t.steam.holdMillet : t.steam.hold} />
            {steam.finished && <Done text={t.steam.done} />}
          </Panel>
        );
      case 3:
        return (
          <Panel title={t.nuruk.title} hint={t.nuruk.hint}>
            <button
              type="button"
              disabled={sprinkles >= NURUK_TIMES}
              onClick={() => setSprinkles((n) => Math.min(NURUK_TIMES, n + 1))}
              className="w-full bg-dark px-6 py-5 font-serif text-lg text-white transition-transform active:scale-95 disabled:opacity-40"
            >
              {t.nuruk.button} ({sprinkles}/{NURUK_TIMES})
            </button>
            {sprinkles >= NURUK_TIMES && <Done text={t.nuruk.done} />}
          </Panel>
        );
      case 4:
        return (
          <Panel title={t.ferment.title} hint={t.ferment.hint}>
            <label className="block text-sm text-muted" htmlFor="brew-days">
              {t.ferment.days}: <strong className="font-display text-2xl text-ink">{days}</strong>
              {t.ferment.dayUnit}
            </label>
            <input
              id="brew-days"
              type="range"
              min={1}
              max={30}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--color-red)]"
            />
            <p className="mt-6 text-sm text-muted">{t.ferment.temp}</p>
            <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.ferment.temp}>
              {TEMPS.map((x) => (
                <button
                  key={x}
                  type="button"
                  role="radio"
                  aria-checked={temp === x}
                  onClick={() => setTemp(x)}
                  className={`border px-3 py-3 text-sm transition-colors ${temp === x ? "border-dark bg-dark text-white" : "border-line bg-paper hover:border-ink"}`}
                >
                  {t.ferment.temps[x]}
                </button>
              ))}
            </div>
            <div className="mt-6 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 border-t border-line pt-5">
              <span className="text-sm text-muted">{t.ferment.abv}</span>
              <span className={`font-display text-4xl ${sour ? "text-muted" : "text-red"}`}>{baseAbv}%</span>
              <span className="text-sm text-muted">{t.ferment.state}</span>
              <span className={`text-sm ${sour ? "font-bold text-red" : ""}`}>{t.ferment.states[state]}</span>
            </div>
          </Panel>
        );
      case 5:
        if (!path) {
          return (
            <Panel title={t.path.title} hint={t.path.hint}>
              <div className="grid gap-3">
                {PATHS.map((p) => (
                  <Choice key={p} on={false} onClick={() => setPath(p)} title={t.path.items[p].name} desc={t.path.items[p].desc} swatch={pathColor(p)} />
                ))}
              </div>
            </Panel>
          );
        }
        if (path === "takju") {
          return (
            <Panel title={t.takju.title} hint={t.takju.hint}>
              <button
                type="button"
                disabled={stirs >= STIR_TIMES}
                onClick={() => setStirs((n) => Math.min(STIR_TIMES, n + 1))}
                className="w-full bg-dark px-6 py-5 font-serif text-lg text-white transition-transform active:rotate-3 active:scale-95 disabled:opacity-40"
              >
                {t.takju.button} ({stirs}/{STIR_TIMES})
              </button>
              {stirs >= STIR_TIMES && <Done text={t.takju.done} />}
            </Panel>
          );
        }
        if (path === "yakju") {
          return (
            <Panel title={t.yakju.title} hint={t.yakju.hint}>
              <HoldButton bind={settle.bind} progress={settle.progress} holding={settle.holding} label={t.yakju.settle} />
              <button
                type="button"
                disabled={!settle.finished || scooped}
                onClick={() => setScooped(true)}
                className="mt-3 w-full border border-dark px-6 py-4 font-serif text-lg transition-colors hover:bg-dark hover:text-white disabled:opacity-40"
              >
                {t.yakju.scoop}
              </button>
              {scooped && <Done text={t.yakju.done} />}
            </Panel>
          );
        }
        return (
          <Panel title={t.distill.title} hint={t.distill.hint}>
            <HoldButton bind={distill.bind} progress={fraction} holding={distill.holding} label={t.distill.heat} disabled={distilled} />
            <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
              <Gauge label={t.distill.collected} value={`${distillMl(fraction)}ml`} />
              <Gauge label={t.distill.drop} value={`${dropAbv(fraction)}%`} />
              <Gauge label={t.distill.average} value={fraction > 0 ? `${distillAbv(fraction)}%` : "-"} />
            </dl>
            <button
              type="button"
              disabled={fraction < 0.1 || distilled}
              onClick={() => {
                distill.bind.onPointerUp();
                setDistilled(true);
              }}
              className="mt-4 w-full border border-dark px-6 py-4 font-serif text-lg transition-colors hover:bg-dark hover:text-white disabled:opacity-40"
            >
              {t.distill.stop}
            </button>
            {fraction > 0 && fraction < 0.1 && <p className="mt-3 text-sm text-muted">{t.distill.tooLittle}</p>}
          </Panel>
        );
      case 6:
        return (
          <Panel title={t.age.title} hint={t.age.hint}>
            <div className="grid gap-3">
              {VESSELS.map((v) => (
                <Choice key={v} on={vessel === v} onClick={() => setVessel(v)} title={t.age.items[v].name} desc={t.age.items[v].desc} />
              ))}
            </div>
          </Panel>
        );
      case 7: {
        if (!path || !grain || !vessel) return null;
        const abv = finalAbv(path, baseAbv, fraction, sour);
        const kind = finalType(path);
        return (
          <Panel title={t.result.title}>
            <label className="block text-sm text-muted" htmlFor="brew-name">
              {t.result.nameLabel}
            </label>
            <input
              id="brew-name"
              value={name}
              maxLength={NAME_MAX}
              placeholder={t.result.defaultName}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full border border-line bg-paper px-4 py-3 font-serif text-lg focus:border-ink focus:outline-none"
            />
            <dl className="mt-6 grid grid-cols-[5rem_1fr] gap-x-3 gap-y-2 border-t border-line pt-5 text-sm">
              <dt className="text-muted">{t.result.type}</dt>
              <dd>{getDict(lang).liquor.types[kind]}</dd>
              <dt className="text-muted">{t.result.abv}</dt>
              <dd className="font-display text-2xl text-red">{abv}%</dd>
              <dt className="text-muted">{t.result.grain}</dt>
              <dd>{t.grain.items[grain].name}</dd>
              <dt className="text-muted">{t.result.ferment}</dt>
              <dd>
                {days}
                {t.ferment.dayUnit}{DOT}{t.ferment.temps[temp]}
              </dd>
              <dt className="text-muted">{t.result.aging}</dt>
              <dd>{t.age.items[vessel].name}</dd>
              {path === "distill" && (
                <>
                  <dt className="text-muted">{t.result.volume}</dt>
                  <dd>{distillMl(fraction)}ml</dd>
                </>
              )}
            </dl>
            {sour && <p className="mt-4 bg-mist p-3 text-sm text-ink/80">{t.result.sour}</p>}
            <p className="mt-6 text-sm text-muted">{t.result.similar}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {similarLiquors(grain, path).map((n) => (
                <li key={n} className="border border-red px-3 py-1 font-serif text-sm text-red">
                  {n}
                </li>
              ))}
            </ul>
            {/* 나의 도감에 담기: 한 번 담으면 버튼이 "담았어요 · 보기" 로 바뀝니다(같은 술을 두 번 담지 않게). */}
            <div className="mt-6" aria-live="polite">
              {saved === "ok" ? (
                <a href={myPath(lang)} className="block bg-red px-5 py-3 text-center font-serif text-white hover:bg-dark">
                  ✓ {my.saved}{DOT}{my.view} →
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const brew = makeBrew(
                      { name, grain, temp, days, path, vessel, abv, ml: path === "distill" ? distillMl(fraction) : null, sour },
                      t.result.defaultName,
                      Date.now(),
                      crypto.randomUUID(),
                    );
                    setSaved(save(brew) ? "ok" : "error");
                  }}
                  className="w-full bg-red px-5 py-3 font-serif text-white hover:bg-dark"
                >
                  + {my.save}
                </button>
              )}
              {saved === "error" && <p className="mt-2 text-sm text-red">{my.saveError}</p>}
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <a href={langPath(lang, "liquors")} className="bg-dark px-5 py-3 text-center font-serif text-sm text-white hover:bg-red">
                {t.result.toCatalog} →
              </a>
              <button type="button" onClick={restart} className="border border-dark px-5 py-3 font-serif text-sm hover:bg-dark hover:text-white">
                ↻ {t.result.again}
              </button>
            </div>
          </Panel>
        );
      }
      default:
        return null;
    }
  }

  // ---------- 시작 화면 ----------
  if (step === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center md:py-24">
        <Jar fill={0} color="#e9cf7a" />
        <h1 className="mt-6 font-serif text-3xl font-semibold md:text-5xl">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-xl leading-loose text-muted">{t.lead}</p>
        <ol className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-2 text-xs text-muted">
          {t.stepNames.map((n, i) => (
            <li key={n} className="border border-line px-2.5 py-1">
              {i + 1}. {n}
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => setStep(1)} className="mt-10 bg-red px-10 py-4 font-serif text-lg text-white transition-colors hover:bg-dark">
          {t.start} →
        </button>
        {/* 전에 담아 둔 술이 있으면 나의 도감으로 가는 길도 보여 줍니다. */}
        {brews && brews.length > 0 && (
          <p className="mt-5">
            <a href={myPath(lang)} className="border-b border-ink pb-0.5 font-serif text-sm hover:border-red hover:text-red">
              {my.viewCount(brews.length)} →
            </a>
          </p>
        )}
        <p className="mt-8 text-xs text-muted">{t.disclaimer}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8 md:py-14">
      {/* 단계 표시 */}
      <ol className="no-scrollbar flex gap-1 overflow-x-auto" aria-label={t.title}>
        {t.stepNames.map((n, i) => {
          const s = i + 1;
          return (
            <li
              key={n}
              aria-current={s === step ? "step" : undefined}
              className={`flex-1 shrink-0 border-t-4 pt-2 text-xs whitespace-nowrap md:text-sm ${
                s < step ? "border-red text-ink" : s === step ? "border-dark font-bold text-ink" : "border-line text-muted"
              }`}
            >
              {s}. {n}
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[1.1fr_1fr] md:gap-12">
        <div className="bg-mist py-6">{stage()}</div>
        <div>
          {controls()}
          {step < 7 && (
            <button
              type="button"
              disabled={!canNext}
              onClick={() => setStep((s) => s + 1)}
              className="mt-6 w-full bg-red px-6 py-4 font-serif text-lg text-white transition-colors hover:bg-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
            >
              {t.next} →
            </button>
          )}
          <button type="button" onClick={restart} className="mt-3 w-full text-sm text-muted underline underline-offset-4 hover:text-ink">
            {t.restart}
          </button>
        </div>
      </div>
      <p className="mt-10 text-center text-xs text-muted">{t.disclaimer}</p>
    </div>
  );
}

// ---------- 작은 조각들 ----------

function Panel({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section aria-live="polite" className="animate-[rise_0.4s_ease-out]">
      <h2 className="font-serif text-2xl leading-snug font-semibold md:text-3xl">{title}</h2>
      {hint && <p className="mt-3 text-sm leading-relaxed text-muted">{hint}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Choice({ on, onClick, title, desc, swatch }: { on: boolean; onClick: () => void; title: string; desc: string; swatch?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex items-start gap-4 border p-4 text-left transition-colors ${on ? "border-dark bg-dark text-white" : "border-line bg-paper hover:border-ink"}`}
    >
      {swatch && <span className="mt-1 h-6 w-6 shrink-0 rounded-full border border-black/10" style={{ background: swatch }} aria-hidden />}
      <span>
        <span className="block font-serif text-lg font-semibold">{title}</span>
        <span className={`mt-1 block text-sm leading-relaxed ${on ? "text-white/75" : "text-muted"}`}>{desc}</span>
      </span>
    </button>
  );
}

function HoldButton({
  bind,
  progress,
  holding,
  label,
  disabled,
}: {
  bind: ReturnType<typeof useHold>["bind"];
  progress: number;
  holding: boolean;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled || progress >= 1}
      {...bind}
      className={`relative w-full touch-none overflow-hidden border-2 border-dark px-6 py-5 font-serif text-lg select-none disabled:opacity-50 ${holding ? "scale-[0.98]" : ""} transition-transform`}
    >
      {/* 누른 만큼 붉게 차오름 */}
      <span className="absolute inset-y-0 left-0 bg-red/85" style={{ width: `${progress * 100}%` }} aria-hidden />
      <span className={`relative ${progress > 0.5 ? "text-white" : ""}`}>
        {label} {Math.round(progress * 100)}%
      </span>
    </button>
  );
}

function Gauge({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-mist px-2 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-display text-2xl text-red">{value}</dd>
    </div>
  );
}

function Done({ text }: { text: string }) {
  return <p className="mt-5 animate-[rise_0.4s_ease-out] border-l-2 border-red bg-mist px-4 py-3 text-sm">✓ {text}</p>;
}
