"use client";

import { useCallback, useSyncExternalStore } from "react";
import { CONSENT_KEY, isConsentValid, makeConsent } from "@/lib/consent";

// 챗봇 동의 기록을 여러 화면(챗봇 창 · 처리방침 페이지)이 함께 봅니다.
// 브라우저 저장소가 막혀 있어도(사생활 보호 모드) 이번 방문 동안은 동작하도록 메모리에도 둡니다.
let memory: string | null = null;
const listeners = new Set<() => void>();

function readStored(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_KEY) ?? memory;
  } catch {
    return memory;
  }
}

function write(value: string | null) {
  memory = value;
  try {
    if (value === null) window.localStorage.removeItem(CONSENT_KEY);
    else window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // 저장이 안 되면 이번 방문에만 적용됩니다.
  }
  listeners.forEach((fn) => fn());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // 다른 탭에서 철회해도 따라옵니다
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useChatConsent() {
  // 서버에서 그릴 때는 "아직 동의 안 함" 으로 둡니다.
  const agreed = useSyncExternalStore(subscribe, () => isConsentValid(readStored()), () => false);
  const agree = useCallback(() => write(makeConsent(Date.now())), []);
  /** 철회. 지울 기록이 있었는지 돌려줍니다. */
  const withdraw = useCallback(() => {
    const had = isConsentValid(readStored());
    write(null);
    return had;
  }, []);
  return { agreed, agree, withdraw };
}
