import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "기업 주제",
  description: "기업이 낸 세 가지 질문을 제주 데이터로 풀어 본 샘플 기능입니다.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
