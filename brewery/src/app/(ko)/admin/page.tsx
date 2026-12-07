import type { Metadata } from "next";
import { AdminPage } from "@/components/AdminPage";

// 관리자 화면(ko). 공개 메뉴에 없고, 검색엔진에도 올리지 않습니다.
export const metadata: Metadata = { title: "도감 관리", robots: { index: false, follow: false } };

export default function Page() {
  return <AdminPage />;
}
