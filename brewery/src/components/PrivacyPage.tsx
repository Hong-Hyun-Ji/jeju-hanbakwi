"use client";
// 개인정보 처리방침 페이지(/privacy). 글은 getDict(lang).privacy, 철회 버튼은 챗봇과 같은 동의 기록을 지웁니다.
import { useState } from "react";
import { SubPageHeader } from "@/components/SubPageHeader";
import { useChatConsent } from "@/hooks/useChatConsent";
import { BRAND } from "@/lib/brand";
import { getDict } from "@/lib/dict";
import { langPath, privacyPath, type Lang } from "@/lib/i18n";

export function PrivacyPage({ lang }: { lang: Lang }) {
  const t = getDict(lang).privacy;
  const { withdraw } = useChatConsent();
  const [message, setMessage] = useState<string | null>(null);
  const fill = (text: string) => text.replace("{phone}", BRAND.phone).replace("{email}", BRAND.email);

  return (
    <>
      <SubPageHeader lang={lang} backHref={langPath(lang)} backLabel={t.back} pathFor={privacyPath} />
      <main className="min-h-[calc(100svh-3.5rem)] bg-paper">
        <article className="mx-auto max-w-3xl px-5 py-12 md:px-8">
          <h1 className="font-serif text-3xl font-semibold">{t.title}</h1>
          <p className="mt-2 text-sm text-muted">{t.effective}</p>
          <p className="mt-4 border border-line bg-mist p-3 text-sm leading-relaxed">{t.draftNote}</p>

          {t.sections.map((s) => (
            <section key={s.heading} className="mt-8">
              <h2 className="font-serif text-lg font-semibold">{s.heading}</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                {s.items.map((item) => (
                  <li key={item}>{fill(item)}</li>
                ))}
              </ul>
            </section>
          ))}

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="font-serif text-lg font-semibold">{t.withdrawTitle}</h2>
            <p className="mt-2 text-sm">{t.withdrawBody}</p>
            <button
              type="button"
              onClick={() => setMessage(withdraw() ? t.withdrawDone : t.withdrawNone)}
              className="mt-3 border border-dark px-4 py-2 font-serif text-sm hover:bg-dark hover:text-white"
            >
              {t.withdrawButton}
            </button>
            {message && (
              <p role="status" className="mt-3 text-sm text-red">
                {message}
              </p>
            )}
          </section>
        </article>
      </main>
    </>
  );
}
