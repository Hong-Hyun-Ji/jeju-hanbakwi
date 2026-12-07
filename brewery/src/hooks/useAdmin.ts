"use client";

import { useCallback, useEffect, useState } from "react";
import { adminCheck, adminDeleteLiquor, adminSaveLiquor, AdminError, fetchLiquors, type Liquor, type LiquorFilter, type LiquorInput } from "@/lib/api";
import { adminErrorMessage, passwordProblem } from "@/lib/adminForm";

export const ADMIN_PAGE_SIZE = 20;

const statusOf = (e: unknown) => (e instanceof AdminError ? e.status : null);

export type AdminList = { status: "loading" } | { status: "ok"; items: Liquor[]; total: number; nextCursor: number | null } | { status: "error"; message: string };

/** 관리자 화면의 상태. 비밀번호는 이 화면의 메모리에만 두고(저장 안 함) 새로고침하면 다시 묻습니다. */
export function useAdmin() {
  const [token, setToken] = useState<string | null>(null);
  const [loginError, setLoginError] = useState("");
  const [type, setType] = useState<LiquorFilter>("전체");
  const [q, setQ] = useState("");
  // 커서 방식: 지나온 쪽의 시작 커서를 쌓아 두면 [이전] 도 됩니다. (처음 쪽의 커서는 null)
  const [cursors, setCursors] = useState<(number | null)[]>([null]);
  const cursor = cursors[cursors.length - 1];
  const [reload, setReload] = useState(0);
  const key = `${type}#${q}#${cursor}#${reload}`;
  const [result, setResult] = useState<{ key: string; state: AdminList } | null>(null);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    fetchLiquors(type, controller.signal, q, cursor, ADMIN_PAGE_SIZE)
      .then((d) => setResult({ key, state: { status: "ok", items: d.items, total: d.total, nextCursor: d.next_cursor } }))
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setResult({ key, state: { status: "error", message: e instanceof Error ? e.message : String(e) } });
      });
    return () => controller.abort();
  }, [token, type, q, cursor, key]);

  const list: AdminList = result?.key === key ? result.state : { status: "loading" };
  const refresh = useCallback(() => setReload((n) => n + 1), []);

  async function login(password: string) {
    const problem = passwordProblem(password);
    if (problem) return setLoginError(problem);
    setLoginError("");
    try {
      await adminCheck(password);
      setToken(password);
    } catch (e) {
      setLoginError(adminErrorMessage(statusOf(e)));
    }
  }

  /** 저장(추가 · 고치기). 성공하면 null, 실패하면 안내 글을 돌려줍니다. */
  async function save(input: LiquorInput, id?: number): Promise<string | null> {
    try {
      await adminSaveLiquor(token ?? "", input, id);
      refresh();
      return null;
    } catch (e) {
      return adminErrorMessage(statusOf(e));
    }
  }

  async function remove(id: number): Promise<string | null> {
    try {
      await adminDeleteLiquor(token ?? "", id);
      refresh();
      return null;
    } catch (e) {
      return adminErrorMessage(statusOf(e));
    }
  }

  return {
    loggedIn: token !== null, token: token ?? "", login, loginError, logout: () => setToken(null),
    list, type, q, refresh, save, remove,
    pageNo: cursors.length,
    hasPrev: cursors.length > 1,
    prev: () => setCursors((c) => (c.length > 1 ? c.slice(0, -1) : c)),
    next: (nextCursor: number) => setCursors((c) => [...c, nextCursor]),
    setType: (t: LiquorFilter) => { setType(t); setCursors([null]); },
    setQ: (v: string) => { setQ(v.trim()); setCursors([null]); },
  };
}
