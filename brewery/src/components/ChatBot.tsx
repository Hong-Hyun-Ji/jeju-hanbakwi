"use client";
// 오른쪽 아래에 떠 있는 안내 챗봇 "아라". 글은 getDict(lang).chat, 서버 호출은 hooks/useChat → lib/api.ts.
// 상태 세 가지(기다림 · 답을 기다리는 중 · 오류)를 모두 그립니다. 서버가 꺼져 있어도 화면은 죽지 않습니다.
import { useEffect, useRef, useState } from "react";
import { ChatMascot } from "@/components/ChatMascot";
import { useChat } from "@/hooks/useChat";
import { checkInput, MAX_CHARS } from "@/lib/chat";
import { getDict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";

export function ChatBot({ lang }: { lang: Lang }) {
  const t = getDict(lang).chat;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [inputError, setInputError] = useState(false);
  const { messages, status, send, retry, reset } = useChat(lang);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // 새 글이 오면 맨 아래로
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [messages, status]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function submit(raw: string) {
    if (status.kind === "sending") return;
    const checked = checkInput(raw);
    if (!checked.ok) {
      setInputError(checked.reason === "tooLong");
      return;
    }
    setInputError(false);
    setDraft("");
    send(checked.text);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-4 shadow-lg transition-transform hover:-translate-y-0.5"
        aria-label={t.open}
      >
        <span className="grid size-14 place-items-center rounded-full bg-mist">
          <ChatMascot size={44} />
        </span>
        <span className="font-serif text-sm text-ink">{t.open}</span>
      </button>
    );
  }

  const asked = messages.some((m) => m.role === "user");
  return (
    <section
      role="dialog"
      aria-label={t.title}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      className="fixed bottom-0 right-0 z-40 flex h-[min(100dvh,600px)] w-full flex-col border border-line bg-paper shadow-2xl sm:bottom-4 sm:right-4 sm:w-[390px]"
    >
      <header className="flex items-center gap-3 bg-dark px-4 py-3 text-white">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mist">
          <ChatMascot size={38} talking={status.kind === "sending"} label={t.imageAlt} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-base">{t.title}</p>
          <p className="truncate text-xs text-white/70">{t.subtitle}</p>
        </div>
        {asked && (
          <button type="button" onClick={reset} className="shrink-0 text-xs text-white/80 underline underline-offset-4 hover:text-white">
            {t.reset}
          </button>
        )}
        <button type="button" onClick={() => setOpen(false)} aria-label={t.close} className="shrink-0 px-2 text-xl leading-none text-white/80 hover:text-white">
          ×
        </button>
      </header>

      <div ref={logRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <Bubble from="assistant">{t.greeting}</Bubble>
        {!asked && (
          <div className="flex flex-wrap gap-2 pt-1">
            {t.suggestions.map((s) => (
              <button key={s} type="button" onClick={() => submit(s)} className="border border-red px-3 py-1.5 text-left text-sm text-red hover:bg-red hover:text-white">
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <Bubble key={i} from={m.role}>
            {m.content}
          </Bubble>
        ))}
        {status.kind === "sending" && <p className="text-sm text-muted">{t.thinking}</p>}
        {status.kind === "error" && (
          <div className="border border-red/40 bg-mist p-3 text-sm" role="alert">
            <p>{t.errors[status.error]}</p>
            {status.error !== "notReady" && (
              <button type="button" onClick={retry} className="mt-2 border border-dark px-3 py-1 font-serif hover:bg-dark hover:text-white">
                {t.retry}
              </button>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(draft);
        }}
        className="border-t border-line px-3 pb-2 pt-3"
      >
        {inputError && <p className="mb-1 text-xs text-red">{t.errors.tooLong}</p>}
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={draft}
            rows={1}
            maxLength={MAX_CHARS + 50}
            onChange={(e) => {
              setDraft(e.target.value);
              setInputError(false);
            }}
            onKeyDown={(e) => {
              // 엔터로 보내고, Shift+엔터는 줄바꿈. 한글 조합 중의 엔터는 보내지 않습니다.
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit(draft);
              }
            }}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            className="max-h-24 min-h-11 flex-1 resize-none border border-line bg-paper px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
          <button type="submit" disabled={status.kind === "sending"} className="bg-red px-4 font-serif text-sm text-white hover:bg-dark disabled:opacity-40">
            {t.send}
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-muted">{t.note}</p>
      </form>
    </section>
  );
}

function Bubble({ from, children }: { from: "user" | "assistant"; children: React.ReactNode }) {
  const mine = from === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <p className={`max-w-[85%] whitespace-pre-wrap px-3 py-2 text-sm leading-relaxed ${mine ? "bg-dark text-white" : "bg-mist text-ink"}`}>{children}</p>
    </div>
  );
}
