"use client";

// 관리자 화면의 "AI 에게 시키기": 말로 시키면 AI 가 "이렇게 바꾸자" 고 제안하고, 관리자가 체크한 것만 반영합니다.
// AI 는 틀릴 수 있어서 DB 를 직접 바꾸지 못합니다. 지우기는 직접 체크해야 하고, 문제가 있는 제안은 체크할 수 없습니다.
import { useState } from "react";
import { useAdminAi } from "@/hooks/useAdminAi";
import { FIELD_LABEL, formatValue, OP_LABEL } from "@/lib/adminAi";
import type { AiAction } from "@/lib/api";

const EXAMPLES = [
  "새 술 추가: 이름 ○○, 양조장 ○○, 탁주, 도수 6도, 750ml, 원료는 쌀·누룩, 지역은 제주시",
  "번역이 비어 있는 술이 있으면 영어 · 중국어 번역을 채워 줘",
  "원료 표기를 정리해 줘 (같은 재료는 같은 이름으로)",
];

const OP_STYLE = { create: "bg-dark text-white", update: "border border-ink/70", delete: "bg-red text-white" } as const;

export function AdminAiPanel({ token, onApplied }: { token: string; onApplied: () => void }) {
  const ai = useAdminAi(token, onApplied);
  const [text, setText] = useState("");
  const pick = ai.plan ? ai.checked.filter(Boolean).length : 0;

  return (
    <section className="mt-8 border border-line bg-card p-5" aria-label="AI 에게 시키기">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-lg font-semibold">AI 에게 시키기</h2>
        {(ai.history.length > 0 || ai.plan) && (
          <button type="button" onClick={ai.reset} className="text-xs text-muted underline">대화 지우기</button>
        )}
      </div>
      <p className="mt-1 text-xs text-muted">
        말로 시키면 AI(Gemini)가 어떻게 바꿀지 제안만 합니다. 아래 미리보기를 직접 확인하고 체크한 것만 도감에 반영돼요. AI 는 틀리거나 지어낼 수 있으니 이름 · 도수 · 용량 · 양조장을 꼭 확인하세요. (말은 외부 AI 서비스로 보내집니다)
      </p>

      {ai.history.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm" aria-live="polite">
          {ai.history.map((m, i) => (
            <li key={i} className={m.role === "user" ? "text-right" : ""}>
              <span className={`inline-block max-w-[90%] whitespace-pre-wrap px-3 py-2 text-left ${m.role === "user" ? "bg-mist" : "border border-line"}`}>
                {m.content}
              </span>
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ai.ask(text);
          setText("");
        }}
        className="mt-4 space-y-2"
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={1000}
          rows={3}
          aria-label="AI 에게 시킬 말"
          placeholder="예: 이름 '한라 오메기술', 양조장 '탐라 양조장', 탁주, 도수 6도, 750ml 추가해 줘"
          className="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-ink"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button disabled={!text.trim() || ai.busy !== null} className="bg-dark px-5 py-2 text-sm font-bold text-white disabled:opacity-50">
            {ai.busy === "ask" ? "AI 가 생각하는 중…" : "보내기"}
          </button>
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" onClick={() => setText(ex)} className="border border-line px-2 py-1 text-xs text-muted hover:border-ink hover:text-ink">
              {ex.slice(0, 14)}…
            </button>
          ))}
        </div>
      </form>

      {ai.error && <p role="alert" className="mt-3 text-sm text-red">{ai.error}</p>}

      {ai.plan && (
        <div className="mt-5">
          {ai.plan.actions.length === 0 ? (
            <p className="text-sm text-muted">바꿀 것이 없어요. (위 답을 읽고 말을 이어 주세요)</p>
          ) : (
            <>
              <p className="text-sm font-bold">AI 의 제안 {ai.plan.actions.length}개 — 반영할 것에 체크하세요</p>
              <ul className="mt-2 space-y-2">
                {ai.plan.actions.map((a, i) => (
                  <ActionCard key={i} action={a} checked={ai.checked[i] ?? false} onToggle={() => ai.toggle(i)} />
                ))}
              </ul>
              <button
                type="button"
                onClick={ai.apply}
                disabled={pick === 0 || ai.busy !== null}
                className="mt-4 bg-red px-5 py-2 text-sm font-bold text-white disabled:opacity-50"
              >
                {ai.busy === "apply" ? "반영하는 중…" : `선택한 ${pick}개 도감에 반영`}
              </button>
            </>
          )}
        </div>
      )}

      {ai.results && (
        <div className="mt-5 border-t border-line pt-4" aria-live="polite">
          <p className="text-sm font-bold">반영 결과</p>
          <ul className="mt-2 space-y-1 text-sm">
            {ai.results.map((r, i) => (
              <li key={i} className={r.ok ? "" : "text-red"}>
                {r.ok ? "✓" : "✗"} {OP_LABEL[r.op]}
                {r.liquor ? ` — ${r.liquor.name}` : r.id ? ` — 번호 ${r.id}` : ""}
                {r.problem ? ` (${r.problem})` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ActionCard({ action, checked, onToggle }: { action: AiAction; checked: boolean; onToggle: () => void }) {
  const blocked = Boolean(action.problem);
  return (
    <li className={`border p-3 text-sm ${blocked ? "border-red/40 bg-red/5" : "border-line bg-white"}`}>
      <label className="flex items-start gap-3">
        <input type="checkbox" checked={checked} disabled={blocked} onChange={onToggle} className="mt-1" aria-label={`${OP_LABEL[action.op]} ${action.name} 선택`} />
        <div className="min-w-0 flex-1">
          <p>
            <span className={`mr-2 inline-block px-2 py-0.5 text-xs font-bold ${OP_STYLE[action.op]}`}>{OP_LABEL[action.op]}</span>
            <span className="font-serif font-semibold">{action.name || "(이름 없음)"}</span>
            {action.id !== null && <span className="ml-2 text-xs text-muted">번호 {action.id}</span>}
          </p>
          {action.problem && <p className="mt-1 text-xs text-red">반영할 수 없어요: {action.problem}</p>}
          {action.op === "delete" && !blocked && <p className="mt-1 text-xs text-red">체크하면 이 술이 도감에서 완전히 지워져요.</p>}
          {action.op === "create" && action.data && <NewSummary data={action.data} />}
          {action.changes.length > 0 && (
            <ul className="mt-1 space-y-0.5 text-xs">
              {action.changes.map((c) => (
                <li key={c.field}>
                  <span className="text-muted">{FIELD_LABEL[c.field] ?? c.field}: </span>
                  <span className="text-muted line-through">{formatValue(c.before)}</span> → <span className="font-bold">{formatValue(c.after)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </label>
    </li>
  );
}

function NewSummary({ data }: { data: NonNullable<AiAction["data"]> }) {
  const rows: [string, unknown][] = [
    ["양조장", data.brewery], ["종류", data.type], ["도수(%)", data.abv], ["용량(ml)", data.volume_ml], ["원료", data.ingredients],
    ["지역", data.area], ["가격(원)", data.price], ["맛 설명", data.tasting_note], ["어울리는 음식", data.pairing],
    ["출처", data.source], ["샘플(가짜) 데이터", data.is_sample], ["영어 · 중국어 번역", data.i18n],
  ];
  return (
    <ul className="mt-1 grid gap-x-4 gap-y-0.5 text-xs sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <li key={label}>
          <span className="text-muted">{label}: </span>
          {formatValue(value)}
        </li>
      ))}
    </ul>
  );
}
