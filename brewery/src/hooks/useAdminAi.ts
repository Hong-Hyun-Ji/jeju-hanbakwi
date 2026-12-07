"use client";

import { useState } from "react";
import { aiErrorMessage, initialChecked, toApplyItems } from "@/lib/adminAi";
import { adminAiApply, adminAiPlan, AdminError, type AiMessage, type AiPlan, type AiResult } from "@/lib/api";

const MAX_MESSAGES = 10; // 서버 한도
const statusOf = (e: unknown) => (e instanceof AdminError ? e.status : null);

/** 관리자 AI 의 상태: 대화 · AI 의 제안 · 체크 · 반영 결과.
 * AI 는 제안만 하고(plan), 관리자가 체크한 것만 반영(apply)합니다. */
export function useAdminAi(token: string, onApplied: () => void) {
  const [history, setHistory] = useState<AiMessage[]>([]);
  const [plan, setPlan] = useState<AiPlan | null>(null);
  const [checked, setChecked] = useState<boolean[]>([]);
  const [results, setResults] = useState<AiResult[] | null>(null);
  const [busy, setBusy] = useState<"ask" | "apply" | null>(null);
  const [error, setError] = useState("");

  async function ask(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: AiMessage[] = [...history, { role: "user" as const, content: content.slice(0, 1000) }].slice(-MAX_MESSAGES);
    setBusy("ask");
    setError("");
    setResults(null);
    try {
      const got = await adminAiPlan(token, next);
      // AI 가 되물은 말도 대화에 남겨야 다음 말이 이어집니다. (비면 서버가 거절하므로 대신 글을 둠)
      setHistory([...next, { role: "assistant" as const, content: got.reply || "제안을 만들었어요." }].slice(-MAX_MESSAGES));
      setPlan(got);
      setChecked(initialChecked(got.actions));
    } catch (e) {
      setHistory(next);
      setError(aiErrorMessage(statusOf(e)));
    }
    setBusy(null);
  }

  async function apply() {
    if (!plan || busy) return;
    const items = toApplyItems(plan.actions, checked);
    if (items.length === 0) return;
    setBusy("apply");
    setError("");
    try {
      setResults(await adminAiApply(token, items));
      setPlan(null);
      setHistory([]); // 반영했으니 새 일은 새 대화로 (옛 제안을 다시 하지 않게)
      onApplied();
    } catch (e) {
      setError(aiErrorMessage(statusOf(e)));
    }
    setBusy(null);
  }

  function reset() {
    setHistory([]);
    setPlan(null);
    setResults(null);
    setError("");
  }

  return {
    history, plan, checked, results, busy, error, ask, apply, reset,
    toggle: (i: number) => setChecked((c) => c.map((v, j) => (j === i ? !v : v))),
  };
}
