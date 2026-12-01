import type { Metadata } from "next";
import { BrewPage } from "@/components/brew/BrewPage";
import { getDict } from "@/lib/dict";

// 술 빚기 체험 (zh). 메인 페이지와 따로 둔 화면입니다.
export const metadata: Metadata = { title: getDict("zh").brew.metaTitle };

export default function Page() {
  return <BrewPage lang="zh" />;
}
