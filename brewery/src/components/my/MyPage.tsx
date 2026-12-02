// 나의 도감 페이지(/my)의 틀: 위 막대(돌아가기 · 언어) + 나이 확인 + 나의 도감.
import { AgeGate } from "@/components/AgeGate";
import { MyCollection } from "@/components/my/MyCollection";
import { SubPageHeader } from "@/components/SubPageHeader";
import { getDict } from "@/lib/dict";
import { langPath, myPath, type Lang } from "@/lib/i18n";

export function MyPage({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  return (
    <>
      <AgeGate lang={lang} />
      <SubPageHeader lang={lang} backHref={langPath(lang, "liquors")} backLabel={t.my.back} pathFor={myPath} />
      <main className="min-h-[calc(100svh-3.5rem)] bg-paper">
        <MyCollection lang={lang} />
      </main>
    </>
  );
}
