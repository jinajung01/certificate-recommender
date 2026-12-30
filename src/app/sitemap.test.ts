import { describe, expect, it } from "vitest";
import { certs } from "@/mocks/certs";
import robots from "./robots";
import sitemap from "./sitemap";

const BASE = "https://jagyeok-fit.vercel.app";

describe("사이트맵과 robots.txt (search-registration)", () => {
  const urls = sitemap().map((entry) => entry.url);

  it("홈, 추천받기, 모든 자격증의 상세와 공부 계획을 겹치지 않게 담는다", () => {
    expect(urls).toContain(`${BASE}/`);
    expect(urls).toContain(`${BASE}/chat`);
    for (const cert of certs) {
      expect(urls).toContain(`${BASE}/certs/${cert.id}`);
      expect(urls).toContain(`${BASE}/certs/${cert.id}/plan`);
    }
    expect(new Set(urls).size).toBe(2 + certs.length * 2);
    expect(urls).toHaveLength(2 + certs.length * 2);
  });

  it("개인 조건이 있어야 보이는 내 추천은 담지 않는다", () => {
    expect(urls.some((url) => url.includes("/recommendations"))).toBe(false);
  });

  it("robots.txt가 사이트맵 주소를 알려 준다", () => {
    expect(robots().sitemap).toBe(`${BASE}/sitemap.xml`);
  });
});
