import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { certs } from "@/mocks/certs";

/**
 * 검색 엔진에 알려 줄 화면 목록 (search-registration).
 * 누구나 바로 볼 수 있는 화면만 넣는다. 내 추천(D2)은 입력한 조건이 있어야 보이므로 넣지 않는다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/chat", ...certs.flatMap((cert) => [`/certs/${cert.id}`, `/certs/${cert.id}/plan`])];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
