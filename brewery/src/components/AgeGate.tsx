"use client";

// 처음 들어오면 "19세 이상입니까?" 를 묻고, "예" 를 눌러야 사이트를 볼 수 있습니다.
// - "예": 누른 때를 브라우저(localStorage)에 적고 30일 동안 다시 묻지 않습니다.
// - "아니요": 이용할 수 없다는 안내만 보여 줍니다(다시 고를 수 있음).
// 서버에서 그릴 때는 창을 덮어 둔 채로 보내, 확인 전에 내용이 먼저 보이지 않게 합니다.
import { useEffect, useState, useSyncExternalStore } from "react";
import { BRAND } from "@/lib/brand";
import { AGE_GATE_KEY, isAgeConfirmed } from "@/lib/ageGate";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

// 브라우저 저장소는 막혀 있거나(사생활 보호 모드) 오류가 날 수 있어 try 로 감쌉니다.
function readStored(): string | null {
  try {
    return window.localStorage.getItem(AGE_GATE_KEY);
  } catch {
    return null;
  }
}

function saveNow() {
  try {
    window.localStorage.setItem(AGE_GATE_KEY, String(Date.now()));
  } catch {
    // 저장이 안 되면 이번 방문에만 통과합니다.
  }
}

// 이미 "예" 를 눌렀는지(30일 안). 참 · 거짓만 돌려줘 화면이 그릴 때마다 같은 값이 나오게 합니다.
function readConfirmed(): boolean {
  return isAgeConfirmed(readStored(), Date.now());
}

// 저장소 값은 바뀔 일이 없으니 구독은 비워 둡니다. 서버에서는 "아직 확인 안 됨(false)" 으로 창을 덮어 둡니다.
const noop = () => () => {};

export function AgeGate({ lang }: { lang: Lang }) {
  const t = getDict(lang).ageGate;
  const confirmed = useSyncExternalStore(noop, readConfirmed, () => false);
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);

  const open = answer !== "yes" && !confirmed;

  // 창이 떠 있는 동안 뒤 화면이 스크롤되지 않게 합니다.
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = before;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-50 grid place-items-center bg-dark/95 px-5 text-white backdrop-blur-sm"
    >
      <div className="w-full max-w-md text-center">
        {/* 붉은 낙관 */}
        <span className="vertical mx-auto inline-grid place-items-center bg-red px-1.5 py-2 font-serif text-sm font-bold tracking-[0.2em] text-white" aria-hidden>
          {BRAND.seal}
        </span>
        <p className="mt-6 font-display text-sm font-normal tracking-[0.4em] text-white/70 uppercase">{BRAND.latin}</p>

        {answer === "no" ? (
          <>
            <h2 id="age-gate-title" className="mt-8 font-serif text-2xl leading-snug font-semibold md:text-3xl">
              {t.deniedTitle}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/70">{t.deniedBody}</p>
            <button
              type="button"
              onClick={() => setAnswer(null)}
              className="mt-10 border border-white/40 px-6 py-3 text-sm transition-colors hover:border-white hover:bg-white hover:text-dark"
            >
              {t.back}
            </button>
          </>
        ) : (
          <>
            <h2 id="age-gate-title" className="mt-8 font-serif text-3xl leading-snug font-semibold md:text-4xl">
              {t.title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/70">{t.body}</p>
            <div className="mt-10 grid grid-cols-2 gap-3">
              <button
                type="button"
                autoFocus
                onClick={() => {
                  saveNow();
                  setAnswer("yes");
                }}
                className="bg-red px-6 py-4 font-serif text-lg font-semibold transition-colors hover:bg-white hover:text-red"
              >
                {t.yes}
              </button>
              <button
                type="button"
                onClick={() => setAnswer("no")}
                className="border border-white/40 px-6 py-4 font-serif text-lg transition-colors hover:border-white"
              >
                {t.no}
              </button>
            </div>
            <p className="mt-8 text-xs leading-relaxed text-white/60">{t.note}</p>
          </>
        )}
      </div>
    </div>
  );
}
