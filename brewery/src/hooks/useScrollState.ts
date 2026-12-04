"use client";

import { useEffect, useState } from "react";

/**
 * 스크롤 상태를 알려 줍니다. (휴대폰 화면을 덜 가리려고 메뉴 · 챗봇 버튼을 접는 데 씁니다)
 * - goingDown: 80px 보다 아래에서 아래로 내리는 중이면 true, 위로 올리면 false
 * - moving: 스크롤하는 동안 true, 멈추고 0.25초 뒤 false
 */
export function useScrollState() {
  const [goingDown, setGoingDown] = useState(false);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let timer: number | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      // 2px 이하의 떨림은 무시해 깜빡이지 않게 합니다.
      if (Math.abs(y - last) > 2) {
        setGoingDown(y > last && y > 80);
        last = y;
      }
      setMoving(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMoving(false), 250);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  return { goingDown, moving };
}
