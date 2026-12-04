// 세 언어가 함께 쓰는 <html> 틀. 언어마다 <html lang> 이 달라야 해서
// app/(ko) · (en) · (zh) 에 루트 레이아웃을 따로 두고, 내용은 이 파일 하나로 같게 맞춥니다.
import type { Metadata } from "next";
import { ChatBot } from "@/components/ChatBot";
import { GosoriCursor } from "@/components/GosoriCursor";
import { getDict } from "@/lib/dict";
import { HTML_LANG, LANGS, langPath, type Lang } from "@/lib/i18n";

// 한글 제목은 명조(Noto Serif KR), 본문은 고딕(Noto Sans KR), 영문 큰 제목은 Cormorant Garamond.
// 중국어 화면에서만 간체 글꼴(Noto Sans/Serif SC)을 더 받습니다.
const FONTS = "family=Cormorant+Garamond:wght@300;400&family=Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@400;600;700";
const FONTS_ZH = "&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@400;600;700";

// 링크를 공유할 때 미리보기 그림의 주소를 완전한 주소로 만들 기준. 다른 주소로 배포하면 환경변수로 바꿉니다.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tamra-aragil-brewery.vercel.app";
const OG_LOCALE: Record<Lang, string> = { ko: "ko_KR", en: "en_US", zh: "zh_CN" };

export function pageMetadata(lang: Lang): Metadata {
  const t = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: t.meta.title,
    description: t.meta.description,
    // 카카오톡 · 메신저 · SNS 에 링크를 붙였을 때 보이는 미리보기 (public/og.png, 1200×630)
    openGraph: {
      type: "website",
      siteName: t.brand.full,
      title: t.meta.title,
      description: t.meta.description,
      locale: OG_LOCALE[lang],
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t.brand.full }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/og.png"] },
    // 검색 엔진에 "같은 내용의 다른 언어 주소" 를 알려 줍니다.
    alternates: {
      canonical: langPath(lang),
      languages: Object.fromEntries(LANGS.map((l) => [HTML_LANG[l], langPath(l)])),
    },
  };
}

export function RootDocument({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const fonts = `https://fonts.googleapis.com/css2?${FONTS}${lang === "zh" ? FONTS_ZH : ""}&display=swap`;
  return (
    <html lang={HTML_LANG[lang]}>
      {/* 이 규칙은 옛 pages 방식용입니다. app 방식의 최상위 레이아웃에서는 <head> 에 글꼴 링크를 직접 두는 것이 맞습니다. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* 글꼴 파일 자체는 gstatic 에서 옵니다. 미리 연결해 두면 글자가 바뀌어 보이는 시간이 줄어듭니다. */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={fonts} />
      </head>
      <body className="antialiased">
        {children}
        {/* 마우스 커서를 고소리 모양으로 (마우스가 있는 기기만) */}
        <GosoriCursor />
        {/* 안내 챗봇 아라 (오른쪽 아래) */}
        <ChatBot lang={lang} />
      </body>
    </html>
  );
}
