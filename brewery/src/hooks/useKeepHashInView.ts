"use client";

import { useEffect } from "react";

/** 처음 몇 초 동안만 붙잡아 둡니다. 그 뒤로는 사용자가 스크롤한 자리를 존중합니다. */
const KEEP_MS = 4000;

/**
 * 주소에 #company 처럼 구역이 붙어 들어오면, 그 구역이 화면 맨 위에 머물도록 붙잡아 둡니다.
 *
 * 왜 필요한가: 브라우저는 페이지를 열자마자 #구역으로 스크롤하지만, 그 뒤 위쪽의 전통주 도감 카드가
 * 서버에서 늦게 도착하면서 페이지가 길어져 구역이 아래로 밀립니다. 언어 버튼도 "보던 구역" 을 # 로 넘기므로,
 * 도감보다 아래에서 언어를 바꾸면 엉뚱한 곳에 멈췄습니다.
 * 그래서 페이지 크기가 바뀔 때마다 구역으로 다시 맞추고, 사용자가 직접 스크롤하면 바로 손을 뗍니다.
 * (나이 확인 창의 '예' 를 누르는 것은 스크롤이 아니므로 멈추지 않습니다)
 */
export function useKeepHashInView() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    const realign = () => target.scrollIntoView({ behavior: "instant", block: "start" });
    const observer = new ResizeObserver(realign);
    observer.observe(document.body);

    const userScrolls = ["wheel", "touchmove"] as const;
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      for (const e of userScrolls) window.removeEventListener(e, stop);
    };
    const timer = setTimeout(stop, KEEP_MS);
    for (const e of userScrolls) window.addEventListener(e, stop, { passive: true });
    return stop;
  }, []);
}
