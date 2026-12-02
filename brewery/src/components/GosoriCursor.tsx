"use client";
// 마우스 커서를 제주 고소리 모양으로 바꿉니다. 누르면 고소리가 기울어 대롱 끝(누른 자리)에 술 한 방울을 따릅니다.
// - 마우스가 있는 기기에서만 켭니다. 휴대폰 · 태블릿 터치에는 커서가 없어 그대로 둡니다.
// - 기본 커서는 globals.css 의 .has-gosori 로 숨기고, 이 그림이 마우스를 따라다닙니다.
// - 움직임 줄이기 설정(prefers-reduced-motion)이면 기울기 · 방울은 하지 않고 모양만 바꿉니다.
import { useEffect, useRef, useState } from "react";
import { cursorMode, cursorTransform, GOSORI_SIZE, wantsCustomCursor } from "@/lib/cursor";

type Drop = { id: number; x: number; y: number };

/** 한꺼번에 화면에 남겨 둘 방울 수. 빠르게 여러 번 눌러도 요소가 쌓이지 않게 합니다. */
const MAX_DROPS = 5;

export function GosoriCursor() {
  const [enabled, setEnabled] = useState(false);
  const [drops, setDrops] = useState<Drop[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<SVGSVGElement>(null);
  const nextId = useRef(0);

  // 마우스가 있는 기기인지. 노트북에 터치 화면을 붙였다 떼는 경우도 있어 바뀌면 다시 봅니다.
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const hover = window.matchMedia("(hover: hover)");
    const update = () => setEnabled(wantsCustomCursor(fine.matches, hover.matches));
    update();
    fine.addEventListener("change", update);
    hover.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      hover.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    const art = artRef.current;
    if (!enabled || !box || !art) return;
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    root.classList.add("has-gosori");

    // 마우스를 움직일 때마다 React 상태를 바꾸면 화면 전체를 다시 그리게 되므로, 요소의 style 만 직접 바꿉니다.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      box.style.transform = cursorTransform(e.clientX, e.clientY);
      box.dataset.mode = cursorMode(e.target as Element | null);
      box.style.opacity = "1";
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || reduceMotion.matches) return;
      // 같은 움직임을 처음부터 다시 하려면 클래스를 뗀 뒤, 브라우저가 한 번 계산하게 하고 다시 붙여야 합니다.
      art.classList.remove("gosori-pour");
      void art.getBoundingClientRect();
      art.classList.add("gosori-pour");
      const id = nextId.current++;
      setDrops((d) => [...d.slice(-(MAX_DROPS - 1)), { id, x: e.clientX, y: e.clientY }]);
    };
    // 마우스가 창 밖으로 나가면 고소리가 가장자리에 남아 있지 않게 숨깁니다.
    const onLeave = () => {
      box.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    root.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      root.removeEventListener("mouseleave", onLeave);
      root.classList.remove("has-gosori");
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={boxRef} className="gosori-cursor" style={{ opacity: 0 }} aria-hidden>
        <span className="gosori-scale">
          <GosoriArt ref={artRef} />
        </span>
      </div>
      {drops.map((d) => (
        <span
          key={d.id}
          className="gosori-drop"
          style={{ left: d.x, top: d.y }}
          onAnimationEnd={() => setDrops((ds) => ds.filter((x) => x.id !== d.id))}
          aria-hidden
        />
      ))}
    </>
  );
}

/**
 * 커서용 작은 고소리 (36×36). 체험 화면(BrewArt 의 Gosori)과 같은 색 · 생김새를 줄여 그렸습니다.
 * 위 찬물 그릇(장탱이) · 몸통 · 솥, 왼쪽 아래로 뻗은 코(대롱). 대롱 끝 (3, 31) 이 누르는 점입니다.
 * 검은 구역 위에서도 보이게 흰 테두리를 두릅니다.
 */
function GosoriArt({ ref }: { ref: React.Ref<SVGSVGElement> }) {
  const edge = { stroke: "#fff", strokeWidth: 1.4, strokeLinejoin: "round" as const, paintOrder: "stroke" as const };
  return (
    <svg ref={ref} className="gosori-art" width={GOSORI_SIZE} height={GOSORI_SIZE} viewBox="0 0 36 36">
      {/* 코(대롱): 흰 테두리 선 위에 갈색 선 */}
      <path d="M18 16 L4 30" stroke="#fff" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M18 16 L4 30" stroke="#5b3a24" strokeWidth="2.4" strokeLinecap="round" />
      {/* 솥 */}
      <path d="M13 23 L35 23 Q35.5 30 30 33 L18 33 Q12.5 30 13 23 Z" fill="#2f2a26" {...edge} />
      {/* 몸통 */}
      <path d="M17 9 L31 9 L33 23 L15 23 Z" fill="#7a5236" {...edge} />
      <path d="M18.5 13.5 L29.5 13.5" stroke="#5b3a24" strokeWidth="1.2" />
      {/* 위 찬물 그릇(장탱이)과 물 */}
      <path d="M14.5 4 L33.5 4 L31.5 9 L16.5 9 Z" fill="#6b4a30" {...edge} />
      <rect x="16.5" y="5" width="15" height="1.8" fill="#8fb4c7" />
    </svg>
  );
}
