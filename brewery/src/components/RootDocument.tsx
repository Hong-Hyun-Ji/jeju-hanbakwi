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

export function pageMetadata(lang: Lang): Metadata {
  const t = getDict(lang);
  return {
    title: t.meta.title,
    description: t.meta.description,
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
