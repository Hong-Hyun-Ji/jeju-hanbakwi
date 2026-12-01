// 술 빚기 체험 페이지(/brew)의 틀: 위 막대(돌아가기 · 언어) + 나이 확인 + 체험 화면.
// 메인 페이지와 따로 둔 화면이라, 메인의 긴 메뉴 대신 돌아가는 길만 둡니다.
import { AgeGate } from "@/components/AgeGate";
import { BrewSimulator } from "@/components/brew/BrewSimulator";
import { BRAND } from "@/lib/brand";
import { getDict } from "@/lib/dict";
import { LANGS, LANG_LABEL, brewPath, langPath, type Lang } from "@/lib/i18n";

export function BrewPage({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <>
      <AgeGate lang={lang} />
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
          <a href={langPath(lang, "process")} className="flex items-center gap-2.5 font-serif text-sm hover:text-red">
            <span className="grid h-7 w-7 place-items-center bg-red font-serif text-sm font-bold text-white" aria-hidden>
              {BRAND.seal.slice(0, 1)}
            </span>
            ← {t.brew.back}
          </a>
          <div role="group" aria-label={t.ui.langLabel} className="flex items-center gap-1 text-xs">
            {LANGS.map((l) => (
              <a
                key={l}
                href={brewPath(l)}
                hrefLang={l}
                lang={l}
                aria-current={l === lang ? "true" : undefined}
                className={`px-2 py-1 ${l === lang ? "bg-dark text-white" : "text-muted hover:text-ink"}`}
              >
                {LANG_LABEL[l]}
              </a>
            ))}
          </div>
        </div>
      </header>
      <main className="min-h-[calc(100svh-3.5rem)] bg-paper">
        <BrewSimulator lang={lang} />
      </main>
    </>
  );
}
