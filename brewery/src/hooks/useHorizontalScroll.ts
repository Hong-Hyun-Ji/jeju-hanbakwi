"use client";

// 가로로 넘기는 카드 줄: 앞 · 뒤 버튼을 누르면 한 화면만큼 넘기고, 맨 앞 · 맨 끝이면 버튼을 끕니다.
// 계산은 lib/carousel.ts 의 순수 함수에 맡기고, 여기서는 스크롤 상자를 지켜보기만 합니다.
// 상자는 콜백 ref(setEl)로 받습니다. 목록이 다시 그려져 상자가 바뀌어도 새 상자를 지켜보게 하려는 것입니다.
import { useCallback, useEffect, useState } from "react";
import { scrollEdges, scrollProgress } from "@/lib/carousel";

export function useHorizontalScroll<T extends HTMLElement>(resetKey: unknown) {
  const [el, setEl] = useState<T | null>(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: true });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!el) return;
    const box = el;
    function update() {
      setEdges(scrollEdges(box.scrollLeft, box.clientWidth, box.scrollWidth));
      setProgress(scrollProgress(box.scrollLeft, box.clientWidth, box.scrollWidth));
    }
    // 목록이 바뀌면(종류 탭) 맨 앞에서 다시 시작합니다.
    box.scrollTo({ left: 0 });
    // 버튼 상태는 그린 다음 틀에서 잽니다(효과 안에서 바로 setState 하지 않도록).
    const frame = requestAnimationFrame(update);
    box.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      box.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [el, resetKey]);

  // 한 화면의 90% 만큼 넘겨, 앞 화면의 마지막 카드가 조금 보이게 합니다(어디까지 봤는지 알 수 있게).
  const scrollPage = useCallback(
    (direction: 1 | -1) => {
      el?.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: "smooth" });
    },
    [el],
  );

  // attach 는 스크롤 상자에 ref={attach} 로 붙입니다.
  return { attach: setEl, ...edges, progress, scrollPage };
}
