import type { Metadata } from "next";
import { MyPage } from "@/components/my/MyPage";
import { getDict } from "@/lib/dict";

// 나의 도감 (zh). 술 빚기 체험에서 담은 술을 모아 보는 화면입니다.
export const metadata: Metadata = { title: getDict("zh").my.metaTitle };

export default function Page() {
  return <MyPage lang="zh" />;
}
