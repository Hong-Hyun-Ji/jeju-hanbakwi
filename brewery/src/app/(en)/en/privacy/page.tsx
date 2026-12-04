import type { Metadata } from "next";
import { PrivacyPage } from "@/components/PrivacyPage";
import { getDict } from "@/lib/dict";

// 개인정보 처리방침 (en)
export const metadata: Metadata = { title: getDict("en").privacy.metaTitle };

export default function Page() {
  return <PrivacyPage lang="en" />;
}
