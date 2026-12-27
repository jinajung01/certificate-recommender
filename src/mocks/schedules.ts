import type { CertId, Schedule, Sourced } from "./types";

/**
 * 자격증별 일정·응시료·공부법 (P-05). 소프트 런칭 8개 + 리눅스마스터 2급 + 제외 예시 정보관리기술사.
 * - ok: 시행처 원문에서 확인한 값, 또는 이전부터 쓰던 공부법 예시
 * - pending: 시행처 원문과 대조하지 못한 값, 또는 운영자 검수 전 공부법 초안 → 화면에는 "확인 중"
 * 공부법 6개(SQLD, ADsP, 경영정보시각화능력, 사회조사분석사 2급, 서비스·경험디자인기사, 리눅스마스터 2급)는 2026-12-27 사용자가 승인했다.
 * 대조가 끝나면 pending을 ok로 바꾸면 화면에 나온다.
 * 정기시험은 2027년 첫 회차만 넣는다. TODO(확인 필요): 접수가 지난 뒤 다음 회차 표시 방식 미정 (Day 10 D4)
 * 응시료는 2026-12-22에 안내된 금액이다. TODO(확인 필요): 2027년 변경 여부
 */
const EXAMPLE_DATE = "2026-12-10";
const CHECKED_DATE = "2026-12-22";
const HRDK_NOTICE = "한국산업인력공단 공고 제2026-195호";
const QNET = "Q-Net 종목 안내";
const KORCHAM = "대한상공회의소 자격평가사업단";
const KIDP = "한국디자인진흥원 2027년 시험 안내";
const KAIT = "한국정보통신진흥협회 2027년 시험 안내";
const DATAQ = "데이터자격검정";
const SECONDARY = "민간 사이트 정리 (시행처 원문 대조 전)";
const EXAMPLE = "예시 데이터";
const DRAFT = "자격핏 초안 (검수 전)";
const GUIDE = "자격핏 정리 (시험 과목 바탕)";

function ok<T>(value: T, source: string, baseDate = CHECKED_DATE): Sourced<T> {
  return { value, baseDate, source, approved: true };
}

function pending<T>(value: T, source = SECONDARY, baseDate = CHECKED_DATE): Sourced<T> {
  return { value, baseDate, source, approved: false };
}

export const schedules: Schedule[] = [
  {
    certId: "info-processing-engineer",
    baseDate: CHECKED_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, HRDK_NOTICE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, HRDK_NOTICE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, HRDK_NOTICE),
    writtenFee: ok(19400, QNET),
    writtenStudy: ok(
      {
        title: "기출 위주로 과목별로 고르게",
        desc: "최근 기출을 과목별로 풀고, 과락(40점 미만)이 나지 않도록 약한 과목을 먼저 보완해요.",
      },
      EXAMPLE,
      EXAMPLE_DATE,
    ),
    practicalStudy: ok(
      {
        title: "코드 읽기와 서술형 대비",
        desc: "C·Java·Python 코드 결과 문제와 SQL, 용어 서술 문제를 매일 조금씩 연습해요.",
      },
      EXAMPLE,
      EXAMPLE_DATE,
    ),
  },
  {
    certId: "bigdata-analysis-engineer",
    baseDate: CHECKED_DATE,
    applyUrl: ok("https://www.dataq.or.kr/", DATAQ),
    writtenApply: pending({ start: "2027-03-08", end: "2027-03-12" }),
    practicalApply: pending({ start: "2027-05-24", end: "2027-05-28" }),
    writtenExamDate: pending("2027-04-10"),
    writtenFee: pending(17800),
    writtenStudy: ok(
      {
        title: "통계 기초부터 차근차근",
        desc: "분석 기획·데이터 탐색·모델링·결과 해석 4과목 중 통계 개념을 먼저 잡아요.",
      },
      EXAMPLE,
      EXAMPLE_DATE,
    ),
    practicalStudy: pending(
      {
        title: "파이썬이나 R 하나로 직접 짜 보기",
        desc: "데이터 정리부터 시작해, 배점이 가장 큰 예측 모델 만들기를 끝까지 짜 봐요. 그다음 가설검정 같은 통계 문제를 연습해요.",
      },
      DRAFT,
      "2026-12-27",
    ),
  },
  {
    certId: "computer-specialist-level-1",
    baseDate: CHECKED_DATE,
    applyUrl: ok("https://license.korcham.net/", KORCHAM),
    alwaysOpen: ok("시험장마다 열린 날짜를 골라 접수해요.", KORCHAM),
    writtenFee: ok(20500, KORCHAM),
    writtenStudy: ok(
      { title: "기출 문제 반복", desc: "컴퓨터 일반·스프레드시트·데이터베이스 기출을 3회 이상 반복해요." },
      EXAMPLE,
      EXAMPLE_DATE,
    ),
    practicalStudy: ok(
      { title: "엑셀 함수와 액세스 실습", desc: "자주 나오는 함수와 쿼리·폼·보고서 작업을 시간 재며 연습해요." },
      EXAMPLE,
      EXAMPLE_DATE,
    ),
  },
  {
    certId: "sqld",
    baseDate: CHECKED_DATE,
    writtenOnly: true,
    applyUrl: ok("https://www.dataq.or.kr/", DATAQ),
    writtenApply: pending({ start: "2027-02-01", end: "2027-02-05" }),
    writtenExamDate: pending("2027-03-13"),
    writtenFee: pending(50000),
    writtenStudy: ok(
      {
        title: "SQL 기본 및 활용부터",
        desc: "문항이 많은 SQL 기본 및 활용을 먼저 공부하고, 쿼리를 직접 실행해 결과를 맞혀 봐요. 데이터 모델링은 용어를 정리해 과락을 막아요.",
      },
      GUIDE,
      "2026-12-27",
    ),
  },
  {
    certId: "adsp",
    baseDate: CHECKED_DATE,
    writtenOnly: true,
    applyUrl: ok("https://www.dataq.or.kr/", DATAQ),
    writtenApply: pending({ start: "2027-01-25", end: "2027-01-29" }),
    writtenExamDate: pending("2027-02-27"),
    writtenFee: pending(50000),
    writtenStudy: ok(
      {
        title: "데이터분석 과목에 시간 집중",
        desc: "50문항 중 30문항이 나오는 데이터분석 과목에 시간을 가장 많이 쓰고, 나머지 두 과목은 핵심 개념을 정리해요.",
      },
      GUIDE,
      "2026-12-27",
    ),
  },
  {
    certId: "business-info-visualization",
    baseDate: CHECKED_DATE,
    applyUrl: ok("https://license.korcham.net/", KORCHAM),
    // 접수 시작일은 자료를 찾지 못했다. 접수는 시험일 4일 전까지 (대한상공회의소)
    writtenApply: undefined,
    practicalApply: undefined,
    writtenExamDate: pending("2027-01-23"),
    writtenFee: ok(22000, KORCHAM),
    writtenStudy: ok(
      { title: "경영 지표와 차트 고르는 기준", desc: "경영 지표 용어를 먼저 익히고, 상황에 맞는 차트를 고르는 기준을 정리해요." },
      GUIDE,
      "2026-12-27",
    ),
    practicalStudy: ok(
      { title: "도구 하나로 대시보드 연습", desc: "파워BI와 태블로 중 하나만 정해, 70분을 재며 대시보드를 만들어요." },
      GUIDE,
      "2026-12-27",
    ),
  },
  {
    certId: "social-survey-analyst-level-2",
    baseDate: CHECKED_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, HRDK_NOTICE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, HRDK_NOTICE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, HRDK_NOTICE),
    writtenFee: ok(19400, QNET),
    writtenStudy: ok(
      { title: "통계부터 먼저", desc: "통계분석과 활용을 먼저 시작하고, 조사방법과 자료처리는 핵심 개념을 정리해요." },
      GUIDE,
      "2026-12-27",
    ),
    practicalStudy: ok(
      { title: "설문지 작성과 통계 프로그램", desc: "설문지를 직접 써 보고, 통계 프로그램으로 분석하는 연습을 해요." },
      GUIDE,
      "2026-12-27",
    ),
  },
  {
    certId: "service-experience-design-engineer",
    baseDate: "2026-12-27",
    applyUrl: ok("https://designq.kidp.or.kr/", KIDP, "2026-12-27"),
    writtenApply: ok({ start: "2027-02-22", end: "2027-02-26" }, KIDP, "2026-12-27"),
    practicalApply: ok({ start: "2027-04-26", end: "2027-04-30" }, KIDP, "2026-12-27"),
    writtenExamDate: ok("2027-03-20", KIDP, "2026-12-27"),
    writtenFee: ok(22000, KIDP, "2026-12-27"),
    writtenStudy: ok(
      { title: "조사 방법과 디자인 과정부터", desc: "사용자 조사 방법과 서비스 디자인 과정의 용어를 먼저 정리하고, 과목별로 고르게 공부해요." },
      GUIDE,
      "2026-12-27",
    ),
    practicalStudy: ok(
      { title: "답을 직접 써 보기", desc: "여정 지도, 페르소나 같은 도구를 언제 쓰는지 짧게 서술하는 연습을 해요." },
      GUIDE,
      "2026-12-27",
    ),
  },
  {
    certId: "linux-master-level-2",
    baseDate: "2026-12-27",
    stageLabels: { written: "1차", practical: "2차" },
    applyUrl: ok("https://www.ihd.or.kr/", KAIT, "2026-12-27"),
    // 제2701회. 응시료도 이 회차 1차 접수부터 적용되는 금액이다
    writtenApply: ok({ start: "2026-12-28", end: "2027-01-08" }, KAIT, "2026-12-27"),
    practicalApply: ok({ start: "2027-02-01", end: "2027-02-12" }, KAIT, "2026-12-27"),
    writtenExamDate: ok("2027-01-30", KAIT, "2026-12-27"),
    practicalExamDate: ok("2027-03-13", KAIT, "2026-12-27"),
    writtenFee: ok(33000, KAIT, "2026-12-27"),
    practicalFee: ok(55000, KAIT, "2026-12-27"),
    writtenStudy: ok(
      { title: "기본 명령어부터", desc: "파일과 권한, 사용자 관리 명령어를 직접 입력해 보며 익혀요." },
      GUIDE,
      "2026-12-27",
    ),
    practicalStudy: ok(
      { title: "운영 및 관리에 시간 집중", desc: "셸, 프로세스, 소프트웨어 설치를 실습하고 과목별 과락이 나지 않게 고르게 공부해요." },
      GUIDE,
      "2026-12-27",
    ),
  },
  {
    certId: "info-management-pe",
    baseDate: EXAMPLE_DATE,
    applyUrl: pending("https://www.q-net.or.kr/", EXAMPLE, EXAMPLE_DATE),
    writtenApply: pending({ start: "2027-01-25", end: "2027-01-28" }, EXAMPLE, EXAMPLE_DATE),
    practicalApply: pending({ start: "2027-03-22", end: "2027-03-25" }, EXAMPLE, EXAMPLE_DATE),
    writtenExamDate: pending("2027-02-08", EXAMPLE, EXAMPLE_DATE),
    writtenFee: pending(67800, EXAMPLE, EXAMPLE_DATE),
    writtenStudy: pending(
      { title: "답안 구조 연습", desc: "토픽별 답안 틀을 만들어 손으로 써 보는 연습을 해요." },
      EXAMPLE,
      EXAMPLE_DATE,
    ),
    practicalStudy: pending(
      { title: "면접 대비", desc: "실무 경험을 기술 토픽과 연결해 말하는 연습을 해요." },
      EXAMPLE,
      EXAMPLE_DATE,
    ),
  },
];

export function getSchedule(certId: CertId): Schedule | undefined {
  return schedules.find((s) => s.certId === certId);
}

/** 이 시험에 있어야 하는 칸만 모은다. 실기 없는 시험의 실기 칸, 상시시험의 날짜 칸은 뺀다 */
export function scheduleFields(s: Schedule): (Sourced<unknown> | undefined)[] {
  const dates = s.alwaysOpen
    ? [s.alwaysOpen]
    : [s.writtenApply, s.writtenExamDate, ...(s.writtenOnly ? [] : [s.practicalApply])];
  const practicalExtras = [s.practicalExamDate, s.practicalFee].filter((f) => f !== undefined);
  return [s.applyUrl, ...dates, ...practicalExtras, s.writtenFee, s.writtenStudy, ...(s.writtenOnly ? [] : [s.practicalStudy])];
}
