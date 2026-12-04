"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChatError, postChat } from "@/lib/api";
import { errorKind, withQuestion, type ChatErrorKind, type ChatMessage } from "@/lib/chat";
import type { Lang } from "@/lib/i18n";

// 화면이 그릴 상태: 기다림(idle) · 답을 기다리는 중(sending) · 오류(error, 다시 시도 가능)
export type ChatStatus = { kind: "idle" } | { kind: "sending" } | { kind: "error"; error: ChatErrorKind };

/** 아라와의 대화. 서버는 대화를 저장하지 않으므로 이전 대화를 매번 함께 보냅니다. */
export function useChat(lang: Lang, onConsentRequired?: () => void) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>({ kind: "idle" });
  const controller = useRef<AbortController | null>(null);
  const consentCallback = useRef(onConsentRequired);
  useEffect(() => {
    consentCallback.current = onConsentRequired;
  });

  const request = useCallback(
    async (conversation: ChatMessage[]) => {
      controller.current?.abort();
      const mine = new AbortController();
      controller.current = mine;
      setMessages(conversation);
      setStatus({ kind: "sending" });
      try {
        const reply = await postChat(conversation, lang, mine.signal);
        if (mine.signal.aborted) return;
        setMessages([...conversation, { role: "assistant", content: reply }]);
        setStatus({ kind: "idle" });
      } catch (error) {
        if (mine.signal.aborted) return; // 새 대화로 바꾸거나 창을 닫아 취소한 것
        const kind = errorKind(error instanceof ChatError ? error.status : null);
        if (kind === "consent") {
          // 동의한 처리방침 버전이 서버와 다름: 대화를 비우고 화면이 동의를 다시 받게 알립니다.
          setMessages([]);
          setStatus({ kind: "idle" });
          consentCallback.current?.();
          return;
        }
        setStatus({ kind: "error", error: kind });
      }
    },
    [lang],
  );

  const send = useCallback((text: string) => void request(withQuestion(messages, text)), [messages, request]);
  /** 오류 뒤 같은 질문을 다시 보냅니다. (질문은 이미 messages 의 마지막에 있음) */
  const retry = useCallback(() => void request(messages), [messages, request]);
  const reset = useCallback(() => {
    controller.current?.abort();
    setMessages([]);
    setStatus({ kind: "idle" });
  }, []);

  return { messages, status, send, retry, reset };
}
