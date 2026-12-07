import type { MetadataRoute } from "next";

// 검색 로봇 안내: 관리자 화면은 검색 결과에 나오지 않게 막습니다.
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tamra-aragil-brewery.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin" }, host: SITE_URL };
}
