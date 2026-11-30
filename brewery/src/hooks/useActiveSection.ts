"use client";

import { useEffect, useState } from "react";

/**
 * 지금 화면 가운데에 있는 구역의 id 를 알려 줍니다.
 * 스크롤 위치를 계산하지 않고 IntersectionObserver 에 맡겨 가볍게 만듭니다.
 */
export function useActiveSection(ids: readonly string[]): string {
  const [active, setActive] = useState(ids[0] ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // 화면 세로 가운데 줄을 지나는 구역만 "보이는 중"으로 칩니다.
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);

  return active;
}
