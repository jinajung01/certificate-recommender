import { ExternalLinkDialog } from "@/components/external-link-dialog";
import { formatDate } from "@/lib/format";

export const ENGLISH_TITLE = "영어 시험도 궁금하다면";

/** ETS 공식 안내에서 확인한 내용만 적는다. 채용이나 가산점 효과, 국가공인 여부는 확인하지 않아 쓰지 않는다 */
const CHECKED_ON = "2026-12-31";
const tests = [
  { name: "토익", desc: "직장에서 쓰는 영어를 듣고 읽는 시험", url: "https://www.kr.ets.org/toeic/about/listening-reading.html" },
  { name: "토플", desc: "대학 공부에 쓰는 영어를 읽고, 듣고, 말하고, 쓰는 시험", url: "https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html" },
];

/**
 * 토익·토플 설명 칸 (more-recommendations, 사용자 테스트 T4 의견).
 * 자격증이 아니므로 추천 카드와 개수에 섞지 않는다. 빼려면 recommendation-result.tsx에서 <EnglishTests />만 지운다
 */
export function EnglishTests() {
  return (
    <section aria-labelledby="english-tests-title" className="rounded-2xl border border-border bg-card p-4 lg:p-5">
      <h2 id="english-tests-title" className="text-base font-bold text-foreground">
        {ENGLISH_TITLE}
      </h2>
      <p className="mt-1 text-sm leading-relaxed break-keep text-muted-foreground">
        자격증과 달리 합격·불합격이 없고, 영어 실력을 점수로 보여 줘요. 필요한 시험과 점수는 지원할 곳에서 확인해 주세요.
      </p>
      <ul className="mt-2 lg:grid lg:grid-cols-2 lg:gap-x-8">
        {tests.map((test) => (
          <li key={test.name} className="flex items-center gap-2 border-t border-border py-1.5 lg:border-t-0">
            <p className="flex-1 text-sm leading-relaxed break-keep text-foreground">
              <span className="font-semibold">{test.name}</span> · {test.desc}
            </p>
            <ExternalLinkDialog href={test.url} aria-label={`${test.name} 공식 안내 보기`} className="text-sm">
              공식 안내 ↗
            </ExternalLinkDialog>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-muted-foreground">확인일 {formatDate(CHECKED_ON)} · 출처 ETS(시험 주관 기관)</p>
    </section>
  );
}
