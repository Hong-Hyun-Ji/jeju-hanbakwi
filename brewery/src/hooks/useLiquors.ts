"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchLiquors, type Liquor, type LiquorFilter } from "@/lib/api";

// 화면이 그릴 세 가지 상태: 불러오는 중 · 다 받음 · 오류. (결과 없음은 "다 받음" 인데 목록이 빈 것)
export type LiquorsState =
  | { status: "loading" }
  | { status: "ok"; items: Liquor[]; total: number; nextCursor: number | null }
  | { status: "error"; message: string };

/** 고른 종류의 전통주를 서버에서 받아 옵니다. 종류나 검색어를 바꾸면 다시 받습니다. */
export function useLiquors(type: LiquorFilter, q = "") {
  const [attempt, setAttempt] = useState(0); // "다시 시도" 를 누르면 1씩 올려 다시 받습니다.
  // 받은 답에 "어느 요청의 답인지"(key)를 붙여 둡니다.
  // 지금 요청과 key 가 다르면 아직 답이 안 온 것이므로 "불러오는 중"입니다. (상태를 따로 바꾸지 않아도 됨)
  const key = `${type}#${q}#${attempt}`;
  const [result, setResult] = useState<{ key: string; state: LiquorsState } | null>(null);
  const [loadingMore, setLoadingMore] = useState<string | null>(null); // 더 받는 중인 요청의 key

  useEffect(() => {
    // 종류를 빨리 바꾸면 앞 요청을 취소해, 늦게 온 옛 답이 화면을 덮지 않게 합니다.
    const controller = new AbortController();
    fetchLiquors(type, controller.signal, q)
      .then((data) => setResult({ key, state: { status: "ok", items: data.items, total: data.total, nextCursor: data.next_cursor } }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // 서버가 꺼져 있으면 fetch 자체가 실패합니다. 화면은 죽지 않고 안내를 보여 줍니다.
        const message = error instanceof Error ? error.message : String(error);
        setResult({ key, state: { status: "error", message } });
      });
    return () => controller.abort();
  }, [type, q, key]);

  const state: LiquorsState = result?.key === key ? result.state : { status: "loading" };
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  /** 커서 방식: 서버가 준 next_cursor 부터 이어서 받아 뒤에 붙입니다. 종류 · 검색어를 바꿨다면 옛 답은 버립니다. */
  const nextCursor = state.status === "ok" ? state.nextCursor : null;
  const loadMore = useCallback(async () => {
    if (nextCursor === null || loadingMore === key) return;
    setLoadingMore(key);
    try {
      const data = await fetchLiquors(type, undefined, q, nextCursor);
      setResult((prev) =>
        prev && prev.key === key && prev.state.status === "ok"
          ? { key, state: { status: "ok", items: [...prev.state.items, ...data.items], total: data.total, nextCursor: data.next_cursor } }
          : prev,
      );
    } catch {
      // 이어 받기가 실패해도 이미 받은 목록은 그대로 두고, 버튼을 다시 누를 수 있게 합니다.
    } finally {
      setLoadingMore((now) => (now === key ? null : now));
    }
  }, [nextCursor, loadingMore, key, type, q]);

  return { state, retry, loadMore, loadingMore: loadingMore === key };
}
