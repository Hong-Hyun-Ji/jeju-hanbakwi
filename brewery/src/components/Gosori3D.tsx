"use client";

// 술 빚는 법 아래의 3D 고소리: 왼쪽은 끌어서 돌려 보는 그림, 오른쪽은 세 부분(솥 · 고소리 · 귀때) 설명.
// - three.js 는 무거워서, 이 구역이 화면 가까이 왔을 때만 불러옵니다. 처음 페이지가 열리는 속도에는 영향이 없습니다.
// - 화면 밖으로 나가면 움직임을 멈춰 배터리를 아낍니다.
// - 움직임 줄이기를 켠 사람에게는 멈춘 그림(끌어서 돌리기만), 3D 를 못 그리는 기기에는 글 안내를 보여 줍니다.
import { useEffect, useRef, useState } from "react";
import type { GosoriScene } from "@/components/gosori/createGosoriScene";
import { getDict } from "@/lib/dict";
import { gosoriMode } from "@/lib/gosori3d";
import type { Lang } from "@/lib/i18n";

type Status = "waiting" | "ready" | "fallback";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Gosori3D({ lang }: { lang: Lang }) {
  const g = getDict(lang).gosori;
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GosoriScene | null>(null);
  const [status, setStatus] = useState<Status>("waiting");
  const [cutaway, setCutaway] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let started = false;

    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          void start();
        }
        sceneRef.current?.setRunning(entry.isIntersecting);
      },
      { rootMargin: "300px 0px" },
    );
    visibility.observe(host);

    async function start() {
      const mode = gosoriMode({
        webgl: hasWebGL(),
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
      if (mode === "fallback") return setStatus("fallback");
      try {
        const { createGosoriScene } = await import("@/components/gosori/createGosoriScene");
        if (cancelled || !host) return;
        sceneRef.current = createGosoriScene(host, { animate: mode === "animate" });
        sceneRef.current.setRunning(true);
        setStatus("ready");
      } catch {
        // 불러오기 실패(네트워크 · 그래픽 오류)여도 화면은 죽지 않고 글 안내로 바꿉니다.
        if (!cancelled) setStatus("fallback");
      }
    }

    return () => {
      cancelled = true;
      visibility.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setCutaway(cutaway);
  }, [cutaway, status]);

  return (
    <div id="gosori" className="mx-auto mt-16 grid max-w-5xl scroll-mt-24 items-center gap-10 md:mt-24 md:grid-cols-[1.15fr_1fr] md:gap-14">
      <div className="relative">
        <div
          ref={hostRef}
          role="img"
          aria-label={g.label}
          className={`aspect-[4/5] w-full bg-mist md:aspect-square ${status === "fallback" ? "hidden" : ""}`}
        />
        {status === "waiting" && (
          <div className="absolute inset-0 grid place-items-center" aria-hidden>
            <span className="h-10 w-10 animate-pulse rounded-full bg-line" />
          </div>
        )}
        {status === "ready" && (
          <>
            <p className="pointer-events-none absolute top-4 left-4 text-xs text-muted">{g.hint}</p>
            <button
              type="button"
              aria-pressed={cutaway}
              onClick={() => setCutaway((v) => !v)}
              className={`absolute right-4 bottom-4 px-4 py-2 font-serif text-sm transition-colors ${
                cutaway ? "bg-dark text-white hover:bg-red" : "bg-red text-white hover:bg-dark"
              }`}
            >
              {cutaway ? g.whole : g.cutaway}
            </button>
          </>
        )}
        {status === "fallback" && <p className="border border-line bg-mist p-6 text-sm leading-relaxed text-muted">{g.fallback}</p>}
      </div>

      <div>
        <p className="font-display text-sm tracking-[0.3em] text-red uppercase">{g.eyebrow}</p>
        <h3 className="mt-3 font-serif text-xl leading-snug font-semibold md:text-2xl">{g.title}</h3>
        <p className="mt-4 text-sm leading-loose text-ink/75 md:text-base">{g.lead}</p>
        <ol className="mt-8 border-t border-line">
          {g.parts.map((p, i) => (
            <li key={p.name} className="grid grid-cols-[2.25rem_1fr] gap-3 border-b border-line py-4">
              <span className="font-display text-2xl leading-none text-red">{i + 1}</span>
              <div>
                <p className="font-serif font-semibold">
                  {p.name} <span className="ml-1 text-sm font-normal text-muted">{p.role}</span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
