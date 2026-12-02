// 한 페이지 소개. 세 언어(/, /en, /zh)가 같은 순서로 이 화면을 씁니다.
// 넓게 → 좁게 → 와 보기 순서입니다. 처음 온 관광객이 위에서부터 읽으면 자연스럽게 체험 · 문의까지 닿게 했습니다.
//   표지
//   [제주 술을 알리다]   제주 술의 역사 → 제주 술 이야기 · 퀴즈 · 전통주 도감
//   [탐라아라길 소개]    양조장 이야기 → 이름 → 꽃술(제품) → 기술
//   [와서 해 보기]       술 빚는 법 → 찾아가는 양조장 → 체험 프로그램
//   [회사 정보 · 문의]   회사(사명 · 개요 · 사업 영역 · 연혁, 짧게) → 문의
import { AgeGate } from "@/components/AgeGate";
import { CompanySection, NameSection } from "@/components/CompanySections";
import { FlowerShowcase } from "@/components/FlowerShowcase";
import { HeroSection } from "@/components/HeroSection";
import { HistorySection } from "@/components/HistorySection";
import { LiquorCatalog } from "@/components/LiquorCatalog";
import { ProcessSection } from "@/components/ProcessSection";
import { CraftSection } from "@/components/ProductSections";
import { ProgramSection } from "@/components/ProgramSection";
import { SiteHeader } from "@/components/SiteHeader";
import { StorySection } from "@/components/StorySection";
import { ExperienceSection, PartnerSection } from "@/components/VisitSections";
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
        <LiquorCatalog lang={lang} />

        <StorySection lang={lang} />
        <NameSection lang={lang} />
        <FlowerShowcase lang={lang} />
        <CraftSection lang={lang} />

        <ProcessSection lang={lang} />
        <ExperienceSection lang={lang} />
        <ProgramSection lang={lang} />

        <CompanySection lang={lang} />
        <PartnerSection lang={lang} />
      </main>
    </>
  );
}
