"use client";

import { useCallback, useSyncExternalStore } from "react";
import { addBrew, MY_BREWS_KEY, type MyBrew, parseMyBrews, removeBrew } from "@/lib/myBrews";

// 브라우저 저장소(localStorage)의 '나의 도감' 을 여러 화면이 함께 봅니다.
// 한 화면에서 담거나 지우면 같은 페이지의 다른 곳(도감 옆 개수 등)과 다른 탭도 바로 바뀝니다.

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: MyBrew[] = [];

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(MY_BREWS_KEY);
  } catch {
    return null; // 저장소를 막아 둔 브라우저(사생활 보호 모드 등)
  }
}

/** 같은 글이면 같은 배열을 돌려줘야 React 가 쓸데없이 다시 그리지 않습니다. */
function snapshot(): MyBrew[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parseMyBrews(raw);
  }
  return cached;
}

function write(list: MyBrew[]): boolean {
  let ok = true;
  try {
    window.localStorage.setItem(MY_BREWS_KEY, JSON.stringify(list));
  } catch {
    ok = false; // 저장 공간이 없거나 막힘 → 화면에서 안내
  }
  listeners.forEach((l) => l());
  return ok;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === MY_BREWS_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * 나의 도감 목록과 담기 · 지우기.
 * brews 가 null 이면 아직 읽기 전(서버에서 그린 첫 화면)이라 "불러오는 중" 을 보여 줍니다.
 */
export function useMyBrews() {
  const brews = useSyncExternalStore<MyBrew[] | null>(subscribe, snapshot, () => null);
  const save = useCallback((brew: MyBrew) => write(addBrew(snapshot(), brew)), []);
  const remove = useCallback((id: string) => write(removeBrew(snapshot(), id)), []);
  return { brews, save, remove };
}
