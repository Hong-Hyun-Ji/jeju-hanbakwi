// 한 페이지 회사 소개. 회사소개서의 순서를 그대로 따릅니다.
// 표지 → 회사 개요 → 이름 → 사명 → 꽃술 3종 → 사업 → 제품 → 기술 → 체험 → 연혁 → 문의
import { MissionSection, NameSection, OverviewSection } from "@/components/CompanySections";
import { FlowerShowcase } from "@/components/FlowerShowcase";
import { HeroSection } from "@/components/HeroSection";
import { BusinessSection, CraftSection, LineupSection } from "@/components/ProductSections";
import { SiteHeader } from "@/components/SiteHeader";
import { ExperienceSection, MilestonesSection, PartnerSection } from "@/components/VisitSections";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <OverviewSection />
        <NameSection />
        <MissionSection />
        <FlowerShowcase />
        <BusinessSection />
        <LineupSection />
        <CraftSection />
        <ExperienceSection />
        <MilestonesSection />
        <PartnerSection />
      </main>
    </>
  );
}
