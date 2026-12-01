"use client";

// "꾹 누르고 있기" 버튼: 누르는 동안 progress(0~1)가 차오르고, 떼면 멈춥니다.
// 찌기 · 가라앉히기 · 고소리 불 지피기에 씁니다. 마우스 · 손가락 · 키보드(스페이스/엔터) 모두 됩니다.
import { useCallback, useEffect, useRef, useState } from "react";

export function useHold(durationMs: number, onComplete?: () => void) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const done = useRef(false);
  const value = useRef(0); // 화면에 그리는 progress 와 같은 값. 애니메이션 틀마다 여기서 계산합니다.

  useEffect(() => {
    if (!holding) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = (now - last) / durationMs;
      last = now;
      value.current = Math.min(1, value.current + step);
      setProgress(value.current);
      if (value.current >= 1) {
        done.current = true;
        setHolding(false);
        onComplete?.();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [holding, durationMs, onComplete]);

  const start = useCallback(() => {
    if (!done.current) setHolding(true);
  }, []);
  const stop = useCallback(() => setHolding(false), []);

  const reset = useCallback(() => {
    done.current = false;
    value.current = 0;
    setHolding(false);
    setProgress(0);
  }, []);

  // 버튼에 그대로 펼쳐 붙이는 손잡이들
  const bind = {
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      start();
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onKeyDown: (e: React.KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) {
        e.preventDefault();
        start();
      }
    },
    onKeyUp: stop,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };

  return { progress, holding, finished: progress >= 1, bind, reset };
}
