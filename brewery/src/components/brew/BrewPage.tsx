// 술 빚기 체험 페이지(/brew)의 틀: 위 막대(돌아가기 · 언어) + 나이 확인 + 체험 화면.
import { AgeGate } from "@/components/AgeGate";
import { BrewSimulator } from "@/components/brew/BrewSimulator";
import { SubPageHeader } from "@/components/SubPageHeader";
import { getDict } from "@/lib/dict";
import { brewPath, langPath, type Lang } from "@/lib/i18n";

export function BrewPage({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <>
      <AgeGate lang={lang} />
      <SubPageHeader lang={lang} backHref={langPath(lang, "process")} backLabel={t.brew.back} pathFor={brewPath} />
      <main className="min-h-[calc(100svh-3.5rem)] bg-paper">
        <BrewSimulator lang={lang} />
      </main>
    </>
  );
}
