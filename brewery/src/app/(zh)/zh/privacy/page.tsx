import type { Metadata } from "next";
import { PrivacyPage } from "@/components/PrivacyPage";
import { getDict } from "@/lib/dict";

// 개인정보 처리방침 (zh)
export const metadata: Metadata = { title: getDict("zh").privacy.metaTitle };

export default function Page() {
  return <PrivacyPage lang="zh" />;
}
