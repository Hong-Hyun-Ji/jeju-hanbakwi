// 따로 떨어진 페이지(/brew 술 빚기 체험, /my 나의 도감)의 위 막대: 왼쪽 돌아가기, 오른쪽 언어 버튼.
// 메인 페이지의 긴 메뉴 대신 돌아가는 길만 둡니다.
import { BRAND } from "@/lib/brand";
import { getDict } from "@/lib/dict";
import { LANGS, LANG_LABEL, type Lang } from "@/lib/i18n";

export function SubPageHeader({
  lang,
  backHref,
  backLabel,
  pathFor,
}: {
  lang: Lang;
  backHref: string;
  backLabel: string;
  /** 언어를 바꿨을 때 갈 같은 페이지 주소 */
  pathFor: (l: Lang) => string;
}) {
  const t = getDict(lang);
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 md:px-8">
        <a href={backHref} className="flex items-center gap-2.5 font-serif text-sm hover:text-red">
          <span className="grid h-7 w-7 place-items-center bg-red font-serif text-sm font-bold text-white" aria-hidden>
            {BRAND.seal.slice(0, 1)}
          </span>
          ← {backLabel}
        </a>
        <div role="group" aria-label={t.ui.langLabel} className="flex items-center gap-1 text-xs">
          {LANGS.map((l) => (
            <a
              key={l}
              href={pathFor(l)}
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
  );
}
