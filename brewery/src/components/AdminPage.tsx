"use client";

// 관리자 화면(/admin): 도감의 술을 찾고 · 추가하고 · 고치고 · 지웁니다. 공개 메뉴에는 연결하지 않습니다.
// 비밀번호는 서버가 확인하고(ADMIN_TOKEN), 이 화면은 메모리에만 들고 있습니다. 안내 글은 관리자용이라 한국어뿐입니다.
import { useState } from "react";
import { AdminAiPanel } from "@/components/AdminAiPanel";
import { useAdmin } from "@/hooks/useAdmin";
import { emptyForm, TEXT_FIELDS, toForm, toInput, type FormErrors, type LiquorForm, type TextField } from "@/lib/adminForm";
import type { Liquor, LiquorFilter, LiquorInput } from "@/lib/api";
import { LIQUOR_TYPES } from "@/lib/liquor";

const FILTERS: LiquorFilter[] = ["전체", ...LIQUOR_TYPES];
const FIELD_LABEL: Record<TextField, string> = { name: "이름", brewery: "양조장", area: "지역", tasting_note: "맛 설명", pairing: "어울리는 음식" };
const box = "w-full border border-line bg-card px-3 py-2 text-sm outline-none focus:border-ink";

export function AdminPage() {
  const admin = useAdmin();
  const [editing, setEditing] = useState<{ id?: number; form: LiquorForm } | null>(null);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  if (!admin.loggedIn) return <Login onLogin={admin.login} error={admin.loginError} />;

  const total = admin.list.status === "ok" ? admin.list.total : 0;
  const nextCursor = admin.list.status === "ok" ? admin.list.nextCursor : null;

  async function onDelete(liquor: Liquor) {
    setNotice((await admin.remove(liquor.id)) ?? `'${liquor.name}' 을(를) 지웠어요.`);
  }

  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 pt-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-semibold">도감 관리</h1>
        <div className="flex gap-2">
          <button onClick={() => { setNotice(""); setEditing({ form: emptyForm() }); }} className="bg-dark px-4 py-2 text-sm font-bold text-white">새 술 추가</button>
          <button onClick={admin.logout} className="border border-ink/70 px-4 py-2 text-sm">나가기</button>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">여기서 고친 내용은 데이터베이스에 바로 저장되어 도감 · 챗봇에 반영됩니다. (supabase/jeju_liquors.json 은 바뀌지 않으니, 처음부터 다시 넣으면 이 변경이 덮어써져요.)</p>

      <AdminAiPanel token={admin.token} onApplied={admin.refresh} />

      {editing && (
        <Editor
          key={editing.id ?? "new"}
          initial={editing.form}
          id={editing.id}
          onCancel={() => setEditing(null)}
          onSave={async (data, id) => {
            const err = await admin.save(data, id);
            if (!err) {
              setEditing(null);
              setNotice(id ? "고쳤어요." : "추가했어요.");
            }
            return err;
          }}
        />
      )}

      <form role="search" onSubmit={(e) => { e.preventDefault(); admin.setQ(search); }} className="mt-8 flex flex-wrap gap-2">
        <input value={search} maxLength={50} onChange={(e) => setSearch(e.target.value)} aria-label="술 찾기" placeholder="이름 · 양조장 · 지역 · 맛으로 찾기" className={`${box} max-w-sm`} />
        <button className="border border-ink/70 px-4 py-2 text-sm">찾기</button>
        <select value={admin.type} onChange={(e) => admin.setType(e.target.value as LiquorFilter)} aria-label="종류" className="border border-line bg-card px-3 py-2 text-sm">
          {FILTERS.map((f) => <option key={f}>{f}</option>)}
        </select>
      </form>

      <div aria-live="polite" className="mt-3 min-h-5 text-sm text-red">{notice}</div>

      {admin.list.status === "loading" && <p className="mt-6 text-sm text-muted">불러오는 중입니다…</p>}
      {admin.list.status === "error" && (
        <div className="mt-6 border border-line bg-card p-5 text-sm">
          <p className="font-bold">목록을 불러오지 못했어요.</p>
          <p className="mt-1 text-xs text-muted">({admin.list.message}) 서버(api)가 켜져 있는지 확인해 주세요.</p>
          <button onClick={admin.refresh} className="mt-3 bg-dark px-4 py-2 font-bold text-white">다시 시도</button>
        </div>
      )}
      {admin.list.status === "ok" && admin.list.items.length === 0 && (
        <p className="mt-6 border border-line bg-card p-5 text-sm text-muted">{admin.q ? `'${admin.q}' 에 맞는 술이 없어요.` : "술이 없어요. [새 술 추가]로 넣어 보세요."}</p>
      )}
      {admin.list.status === "ok" && admin.list.items.length > 0 && (
        <>
          <p className="mt-4 text-xs text-muted">모두 {total}개 · {admin.pageNo}쪽</p>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {admin.list.items.map((l) => (
              <LiquorRow
                key={l.id}
                liquor={l}
                onEdit={() => { setNotice(""); setEditing({ id: l.id, form: toForm(l) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                onDelete={() => onDelete(l)}
              />
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-center gap-3 text-sm">
            <button disabled={!admin.hasPrev} onClick={admin.prev} className="border border-ink/70 px-3 py-1 disabled:border-line disabled:text-line">이전</button>
            <button disabled={nextCursor === null} onClick={() => nextCursor !== null && admin.next(nextCursor)} className="border border-ink/70 px-3 py-1 disabled:border-line disabled:text-line">다음</button>
          </div>
        </>
      )}
    </main>
  );
}

function Login({ onLogin, error }: { onLogin: (pw: string) => Promise<void>; error: string }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="mx-auto max-w-sm px-5 pb-24 pt-32">
      <h1 className="font-serif text-2xl font-semibold">관리자 로그인</h1>
      <form
        onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onLogin(pw); setBusy(false); }}
        className="mt-6 space-y-3"
      >
        <label className="block text-sm">관리자 비밀번호
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" className={`${box} mt-1`} />
        </label>
        {error && <p role="alert" className="text-sm text-red">{error}</p>}
        <button disabled={busy || !pw} className="bg-dark px-5 py-2 text-sm font-bold text-white disabled:opacity-50">{busy ? "확인 중…" : "들어가기"}</button>
      </form>
    </main>
  );
}

function LiquorRow({ liquor, onEdit, onDelete }: { liquor: Liquor; onEdit: () => void; onDelete: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="font-serif font-semibold">{liquor.name} <span className="text-xs font-normal text-muted">{liquor.type} · {liquor.abv}° · {liquor.volume_ml}ml</span></p>
        <p className="text-xs text-muted">{[liquor.brewery, liquor.area, liquor.code].filter(Boolean).join(" · ")}</p>
      </div>
      <div className="flex gap-2 text-sm">
        <button onClick={onEdit} className="border border-ink/70 px-3 py-1">수정</button>
        {confirm ? (
          <>
            <button onClick={onDelete} className="bg-red px-3 py-1 font-bold text-white">정말 지우기</button>
            <button onClick={() => setConfirm(false)} className="border border-line px-3 py-1">취소</button>
          </>
        ) : (
          <button onClick={() => setConfirm(true)} className="border border-red px-3 py-1 text-red">삭제</button>
        )}
      </div>
    </li>
  );
}

function Editor({ initial, id, onSave, onCancel }: { initial: LiquorForm; id?: number; onSave: (data: LiquorInput, id?: number) => Promise<string | null>; onCancel: () => void }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof LiquorForm>(k: K, v: LiquorForm[K]) => setForm((f) => ({ ...f, [k]: v }));
  const setTr = (lang: "en" | "zh", f: TextField, v: string) => setForm((x) => ({ ...x, [lang]: { ...x[lang], [f]: v } }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = toInput(form);
    if (!r.ok) {
      setErrors(r.errors);
      setServerError("");
      return;
    }
    setErrors({});
    setBusy(true);
    setServerError((await onSave(r.input, id)) ?? "");
    setBusy(false);
  }

  const field = (label: string, key: keyof FormErrors, el: React.ReactNode) => (
    <label className="block text-sm">
      {label}
      {el}
      {errors[key] && <span role="alert" className="mt-1 block text-xs text-red">{errors[key]}</span>}
    </label>
  );
  const text = (label: string, key: "area" | "ingredients" | "source" | "code") => (
    <label className="block text-sm">{label}<input value={form[key]} onChange={(e) => set(key, e.target.value)} className={`${box} mt-1`} /></label>
  );

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 border border-line bg-card p-5">
      <h2 className="font-serif text-lg font-semibold">{id ? `술 고치기 (id ${id})` : "새 술 추가"}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("이름 *", "name", <input value={form.name} maxLength={80} onChange={(e) => set("name", e.target.value)} className={`${box} mt-1`} />)}
        {field("양조장 *", "brewery", <input value={form.brewery} maxLength={80} onChange={(e) => set("brewery", e.target.value)} className={`${box} mt-1`} />)}
        <label className="block text-sm">종류
          <select value={form.type} onChange={(e) => set("type", e.target.value as LiquorForm["type"])} className={`${box} mt-1`}>
            {LIQUOR_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        {field("도수(%) *", "abv", <input inputMode="decimal" value={form.abv} onChange={(e) => set("abv", e.target.value)} className={`${box} mt-1`} />)}
        {field("용량(ml) *", "volume_ml", <input inputMode="numeric" value={form.volume_ml} onChange={(e) => set("volume_ml", e.target.value)} className={`${box} mt-1`} />)}
        {field("가격(원, 모르면 비우기)", "price", <input inputMode="numeric" value={form.price} onChange={(e) => set("price", e.target.value)} className={`${box} mt-1`} />)}
        {text("원료 (쉼표로 구분)", "ingredients")}
        {text("지역", "area")}
        <label className="block text-sm sm:col-span-2">맛 설명<textarea rows={2} value={form.tasting_note} onChange={(e) => set("tasting_note", e.target.value)} className={`${box} mt-1`} /></label>
        <label className="block text-sm sm:col-span-2">어울리는 음식<input value={form.pairing} onChange={(e) => set("pairing", e.target.value)} className={`${box} mt-1`} /></label>
        {text("출처 이름", "source")}
        {field("출처 주소 (http…)", "source_url", <input value={form.source_url} onChange={(e) => set("source_url", e.target.value)} className={`${box} mt-1`} />)}
        {text("code (비우면 자동)", "code")}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_sample} onChange={(e) => set("is_sample", e.target.checked)} />샘플(가짜) 데이터</label>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer">영어 · 중국어 번역 (넣으려면 두 언어 모두, 안 넣으려면 모두 비우기)</summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          {(["en", "zh"] as const).map((lang) => (
            <fieldset key={lang} className="space-y-2">
              <legend className="font-bold">{lang === "en" ? "English" : "中文"}</legend>
              {TEXT_FIELDS.map((f) => (
                <label key={f} className="block text-xs">{FIELD_LABEL[f]}<input value={form[lang][f]} onChange={(e) => setTr(lang, f, e.target.value)} className={`${box} mt-1`} /></label>
              ))}
            </fieldset>
          ))}
        </div>
      </details>
      {serverError && <p role="alert" className="text-sm text-red">{serverError}</p>}
      <div className="flex gap-2">
        <button disabled={busy} className="bg-dark px-5 py-2 text-sm font-bold text-white disabled:opacity-50">{busy ? "저장 중…" : "저장"}</button>
        <button type="button" onClick={onCancel} className="border border-ink/70 px-5 py-2 text-sm">닫기</button>
      </div>
    </form>
  );
}
