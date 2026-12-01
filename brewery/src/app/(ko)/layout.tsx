// 언어별 루트 레이아웃(ko). <html lang> 만 다르고 나머지는 RootDocument 가 같게 만듭니다.
import type { Viewport } from "next";
import "../globals.css";
import { RootDocument, pageMetadata } from "@/components/RootDocument";

export const metadata = pageMetadata("ko");
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="ko">{children}</RootDocument>;
}
