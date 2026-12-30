import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";

/** 검색 로봇 안내. 모든 화면을 읽어도 되고, 화면 목록은 사이트맵에 있다 (search-registration) */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
