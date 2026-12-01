// 한 페이지 회사 소개. 제품보다 "제주 술의 역사" 를 먼저 들려준 뒤 회사와 술을 소개합니다.
// 표지 → 역사 → 회사 개요 → 이름 → 사명 → 꽃술 3종 → 사업 → 제품 → 전통주 도감 → 기술 → 체험 → 연혁 → 문의
import { MissionSection, NameSection, OverviewSection } from "@/components/CompanySections";
import { FlowerShowcase } from "@/components/FlowerShowcase";
import { HeroSection } from "@/components/HeroSection";
import { HistorySection } from "@/components/HistorySection";
import { LiquorCatalog } from "@/components/LiquorCatalog";
import { BusinessSection, CraftSection, LineupSection } from "@/components/ProductSections";
import { SiteHeader } from "@/components/SiteHeader";
import { ExperienceSection, MilestonesSection, PartnerSection } from "@/components/VisitSections";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <HistorySection />
        <OverviewSection />
        <NameSection />
        <MissionSection />
        <FlowerShowcase />
        <BusinessSection />
        <LineupSection />
        <LiquorCatalog />
        <CraftSection />
        <ExperienceSection />
        <MilestonesSection />
        <PartnerSection />
      </main>
    </>
  );
}
