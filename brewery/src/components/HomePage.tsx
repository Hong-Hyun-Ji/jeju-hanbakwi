// 한 페이지 회사 소개. 세 언어(/, /en, /zh)가 같은 순서로 이 화면을 씁니다.
// 표지 → 제주 술의 역사 → 양조장 이야기 → 회사 개요 → 이름 → 사명 → 꽃술(제품) → 사업 → 제주 술 이야기 · 전통주 도감
// → 기술 → 술 빚는 법 → 찾아가는 양조장 → 체험 프로그램 → 연혁 → 문의
import { AgeGate } from "@/components/AgeGate";
import { MissionSection, NameSection, OverviewSection } from "@/components/CompanySections";
import { FlowerShowcase } from "@/components/FlowerShowcase";
import { HeroSection } from "@/components/HeroSection";
import { HistorySection } from "@/components/HistorySection";
import { LiquorCatalog } from "@/components/LiquorCatalog";
import { ProcessSection } from "@/components/ProcessSection";
import { BusinessSection, CraftSection } from "@/components/ProductSections";
import { ProgramSection } from "@/components/ProgramSection";
import { SiteHeader } from "@/components/SiteHeader";
import { StorySection } from "@/components/StorySection";
import { ExperienceSection, MilestonesSection, PartnerSection } from "@/components/VisitSections";
import type { Lang } from "@/lib/i18n";

export function HomePage({ lang }: { lang: Lang }) {
  return (
    <>
      {/* 처음 들어오면 19세 이상인지 묻습니다. '예' 를 눌러야 아래 화면을 볼 수 있습니다. */}
      <AgeGate lang={lang} />
      <SiteHeader lang={lang} />
      <main>
        <HeroSection lang={lang} />
        <HistorySection lang={lang} />
        <StorySection lang={lang} />
        <OverviewSection lang={lang} />
        <NameSection lang={lang} />
        <MissionSection lang={lang} />
        <FlowerShowcase lang={lang} />
        <BusinessSection lang={lang} />
        <LiquorCatalog lang={lang} />
        <CraftSection lang={lang} />
        <ProcessSection lang={lang} />
        <ExperienceSection lang={lang} />
        <ProgramSection lang={lang} />
        <MilestonesSection lang={lang} />
        <PartnerSection lang={lang} />
      </main>
    </>
  );
}
