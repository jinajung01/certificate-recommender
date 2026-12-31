import type { CertId, Schedule, Sourced } from "./types";

/**
 * 자격증별 일정·응시료·공부법 (P-05). 소프트 런칭 8개 + 리눅스마스터 2급 + 2026-12-28에 더한 국가기술자격 12개 + 2026-12-30에 더한 건축 6개 + 2026-12-31에 더한 4개 + 제외 예시 정보관리기술사.
 * - ok: 시행처 원문에서 확인한 값, 또는 자격핏이 시험 과목을 바탕으로 쓴 공부법
 * - pending: 시행처 원문과 대조하지 못한 값, 또는 운영자 검수 전 공부법 초안 → 화면에는 "확인 중"
 * 공부법 7개(SQLD, ADsP, 빅데이터분석기사 실기, 경영정보시각화능력, 사회조사분석사 2급, 서비스·경험디자인기사, 리눅스마스터 2급)는 2026-12-27 사용자가 승인했다.
 * 2026-12-28에 더한 12개와 2026-12-30에 더한 건축 6개, 2026-12-31에 더한 4개의 공부법 초안은 검수 전이라 pending이다.
 * 대조가 끝나면 pending을 ok로 바꾸면 화면에 나온다.
 * 정기시험은 2027년 첫 회차만 넣는다. TODO(확인 필요): 접수가 지난 뒤 다음 회차 표시 방식 미정 (Day 10 D4)
 * 응시료는 2026-12-22에 안내된 금액이다. TODO(확인 필요): 2027년 변경 여부
 */
const EXAMPLE_DATE = "2026-12-10";
const CHECKED_DATE = "2026-12-22";
const NOTICE_DATE = "2026-12-28";
const ARCH_DATE = "2026-12-30";
const SCIENCE_DATE = "2026-12-31";
const HRDK_NOTICE = "한국산업인력공단 공고 제2026-195호";
const NOTICE = "2027년 국가기술자격 검정시행계획 (고용노동부 공고 제2026-518호)";
const QNET = "Q-Net 종목 안내";
const KORCHAM = "대한상공회의소 자격평가사업단";
const KIDP = "한국디자인진흥원 2027년 시험 안내";
const KAIT = "한국정보통신진흥협회 2027년 시험 안내";
const DATAQ = "데이터자격검정";
const DATAQ_CALENDAR = "데이터자격검정 2026년 시험 일정";
const DATAQ_FEE = "데이터자격검정 검정수수료 안내";
const SECONDARY = "민간 사이트 정리 (시행처 원문 대조 전)";
const KGQ = "한국콘텐츠진흥원 게임국가기술자격검정";
const EXAMPLE = "예시 데이터";
const GUIDE = "자격핏 정리 (시험 과목 바탕)";
const GUIDE_DRAFT = "자격핏 정리 (검수 전)";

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
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET),
    practicalFee: ok(22600, QNET, NOTICE_DATE),
    writtenStudy: ok(
      {
        title: "기출 위주로 과목별로 고르게",
        desc: "2027년 필기는 4과목 80문항이에요. 예전 기출은 새 출제기준에 있는 내용만 골라 풀고, 과락(40점 미만)이 나지 않도록 약한 과목을 먼저 보완해요.",
      },
      "Q-Net 2027년 출제기준을 바탕으로 자격핏이 정리",
      ARCH_DATE,
    ),
    practicalStudy: ok(
      {
        title: "코드 읽기와 서술형 대비",
        desc: "C·Java·Python 코드 결과 문제와 SQL, 용어 서술 문제를 매일 조금씩 연습해요.",
      },
      GUIDE,
      ARCH_DATE,
    ),
  },
  {
    certId: "bigdata-analysis-engineer",
    baseDate: CHECKED_DATE,
    applyUrl: ok("https://www.dataq.or.kr/", DATAQ),
    writtenApply: ok({ start: "2027-03-08", end: "2027-03-12" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-05-24", end: "2027-05-28" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok("2027-04-10", NOTICE, NOTICE_DATE),
    practicalExamDate: ok("2027-06-26", NOTICE, NOTICE_DATE),
    writtenFee: ok(17800, DATAQ_FEE, NOTICE_DATE),
    practicalFee: ok(40800, DATAQ_FEE, NOTICE_DATE),
    writtenStudy: ok(
      {
        title: "통계 기초부터 차근차근",
        desc: "분석 기획·데이터 탐색·모델링·결과 해석 4과목 중 통계 개념을 먼저 잡아요.",
      },
      GUIDE,
      ARCH_DATE,
    ),
    practicalStudy: ok(
      {
        title: "파이썬이나 R 하나로 직접 짜 보기",
        desc: "데이터 정리부터 시작해, 배점이 가장 큰 예측 모델 만들기를 끝까지 짜 봐요. 그다음 가설검정 같은 통계 문제를 연습해요.",
      },
      GUIDE,
      "2026-12-27",
    ),
  },
  {
    certId: "computer-specialist-level-1",
    baseDate: CHECKED_DATE,
    applyUrl: ok("https://license.korcham.net/", KORCHAM),
    alwaysOpen: ok("시험장마다 열린 날짜를 골라 접수해요.", KORCHAM),
    writtenFee: ok(20500, KORCHAM),
    practicalFee: ok(25000, KORCHAM, NOTICE_DATE),
    writtenStudy: ok(
      { title: "기출 문제 반복", desc: "컴퓨터 일반·스프레드시트·데이터베이스 기출을 3회 이상 반복해요." },
      GUIDE,
      ARCH_DATE,
    ),
    practicalStudy: ok(
      { title: "엑셀 함수와 액세스 실습", desc: "자주 나오는 함수와 쿼리·폼·보고서 작업을 시간 재며 연습해요." },
      GUIDE,
      ARCH_DATE,
    ),
  },
  {
    certId: "sqld",
    baseDate: CHECKED_DATE,
    writtenOnly: true,
    applyUrl: ok("https://www.dataq.or.kr/", DATAQ),
    writtenApply: pending({ start: "2027-02-01", end: "2027-02-05" }),
    writtenExamDate: pending("2027-03-13"),
    // TODO(확인 필요): 제60회 시험일은 시행처 달력 캡처에서 가려져 있어 넣지 않았다
    previousRound: ok({ year: 2026, round: "제60회", apply: { start: "2026-02-02", end: "2026-02-06" } }, DATAQ_CALENDAR, ARCH_DATE),
    writtenFee: ok(50000, DATAQ_FEE, NOTICE_DATE),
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
    previousRound: ok(
      { year: 2026, round: "제48회", apply: { start: "2026-01-05", end: "2026-01-09" }, examDate: "2026-02-07" },
      DATAQ_CALENDAR,
      ARCH_DATE,
    ),
    writtenFee: ok(50000, DATAQ_FEE, NOTICE_DATE),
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
    // 상시검정이지만 시험일은 시행처가 따로 정한다. TODO(확인 필요): 2027년 첫 필기일(1월 23일로 알려짐)은 원문 대조 전이라 넣지 않았다
    alwaysOpen: ok("시험일 4일 전까지 접수해요.", NOTICE, NOTICE_DATE),
    alwaysOpenExam: ok("상공회의소가 정한 날짜에 봐요. 접수할 때 날짜를 확인해 주세요.", NOTICE, NOTICE_DATE),
    writtenFee: ok(22000, KORCHAM),
    practicalFee: ok(45000, KORCHAM, NOTICE_DATE),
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
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET),
    practicalFee: ok(33900, QNET, NOTICE_DATE),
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
    practicalExamDate: ok("2027-06-05", NOTICE, NOTICE_DATE),
    writtenFee: ok(22000, KIDP, "2026-12-27"),
    practicalFee: ok(35200, NOTICE, NOTICE_DATE),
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
    certId: "web-design-craftsman",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-01-05", end: "2027-01-08" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-02-02", end: "2027-02-05" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-01-19", end: "2027-01-23" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-03-13", end: "2027-03-31" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(14500, QNET, NOTICE_DATE),
    practicalFee: ok(20100, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "웹 기본 용어부터", desc: "웹페이지 구현과 제작 두 과목의 HTML, CSS 기본 용어를 먼저 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "공개문제를 시간 재며 만들기", desc: "Q-Net 공개문제로 웹페이지 하나를 처음부터 끝까지 만들어 봐요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "computer-graphics-craftsman",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-01-05", end: "2027-01-08" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-02-02", end: "2027-02-05" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-01-19", end: "2027-01-23" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-03-13", end: "2027-03-31" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(14500, QNET, NOTICE_DATE),
    practicalFee: ok(23700, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "디자인 이론과 색 정리", desc: "시각디자인 기본 이론과 색, 컴퓨터그래픽 용어를 묶어서 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "공개문제 따라 만들기", desc: "Q-Net 공개문제를 보고 같은 결과물을 시간 안에 만드는 연습을 해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "programming-craftsman",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-01-05", end: "2027-01-08" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-02-02", end: "2027-02-05" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-01-19", end: "2027-01-23" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-03-13", end: "2027-03-31" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(14500, QNET, NOTICE_DATE),
    practicalFee: ok(17200, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "프로그래밍 언어 기본부터", desc: "변수, 조건문, 반복문의 실행 결과를 손으로 따라가며 읽어요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "짧은 코드 직접 써 보기", desc: "기초 문법으로 짧은 프로그램을 짜고 결과를 확인하는 연습을 해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "info-processing-industrial-engineer",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET, NOTICE_DATE),
    practicalFee: ok(20800, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "세 과목 고르게", desc: "정보시스템, 프로그래밍 언어, 데이터베이스 중 약한 과목을 먼저 보완해 과락을 막아요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "답을 직접 써 보기", desc: "코드 결과와 SQL, 용어를 보지 않고 직접 써 보는 연습을 해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "visual-design-engineer",
    baseDate: NOTICE_DATE,
    // 2027년에는 정기 기사 제2회에만 시행한다
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-04-12", end: "2027-04-15" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-06-15", end: "2027-06-18" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-05-07", end: "2027-05-26" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-07-10", end: "2027-07-28" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET, NOTICE_DATE),
    practicalFee: ok(29900, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "기획부터 관리까지 흐름으로", desc: "시각디자인 기획, 전략, 제작, 관리 네 과목을 실제 작업 순서로 이어서 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "긴 작업 시간에 익숙해지기", desc: "실기가 6시간 정도라, 아이디어 정리부터 완성까지 시간을 나누는 연습을 해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "visual-design-industrial-engineer",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET, NOTICE_DATE),
    practicalFee: ok(30400, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "조사, 기획, 제작 순서로", desc: "시각디자인 조사·분석, 기획 구상, 제작 세 과목을 작업 순서로 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "시간 나눠 완성하기", desc: "실기가 5시간 30분 정도라, 단계마다 쓸 시간을 정해 두고 연습해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "colorist-engineer",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET, NOTICE_DATE),
    practicalFee: ok(34000, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "색채 용어부터", desc: "색채디자인 계획과 전략에 나오는 용어를 먼저 익히고, 조색과 색채관리를 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "조색 연습을 꾸준히", desc: "색을 보고 섞는 연습을 매일 조금씩 해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "quality-management-engineer",
    baseDate: SCIENCE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, SCIENCE_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, SCIENCE_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, SCIENCE_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, SCIENCE_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, SCIENCE_DATE),
    writtenFee: ok(19400, QNET, SCIENCE_DATE),
    practicalFee: ok(22600, QNET, SCIENCE_DATE),
    writtenStudy: pending({ title: "통계 기초부터", desc: "실험계획법과 통계적품질관리를 먼저 공부하고, 신뢰성관리와 품질경영으로 넓혀요." }, GUIDE_DRAFT, SCIENCE_DATE),
    practicalStudy: pending({ title: "계산 과정을 직접 써 보기", desc: "실기가 필답형이라, 계산 문제를 풀이까지 손으로 쓰며 연습해요." }, GUIDE_DRAFT, SCIENCE_DATE),
  },
  {
    certId: "human-factors-engineer",
    baseDate: SCIENCE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, SCIENCE_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, SCIENCE_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, SCIENCE_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, SCIENCE_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, SCIENCE_DATE),
    writtenFee: ok(19400, QNET, SCIENCE_DATE),
    practicalFee: ok(22600, QNET, SCIENCE_DATE),
    writtenStudy: pending({ title: "인간공학개론부터", desc: "인간공학개론으로 기본 개념을 잡고, 작업생리학과 산업심리학으로 넓혀요." }, GUIDE_DRAFT, SCIENCE_DATE),
    practicalStudy: pending({ title: "답을 직접 써 보기", desc: "실기가 필답형이라, 작업 평가 방법과 용어를 짧게 쓰는 연습을 해요." }, GUIDE_DRAFT, SCIENCE_DATE),
  },
  // 2027년에는 3회차만 시행한다
  {
    certId: "embedded-engineer",
    baseDate: SCIENCE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, SCIENCE_DATE),
    writtenApply: ok({ start: "2027-07-20", end: "2027-07-23" }, NOTICE, SCIENCE_DATE),
    practicalApply: ok({ start: "2027-09-21", end: "2027-09-24" }, NOTICE, SCIENCE_DATE),
    writtenExamDate: ok({ start: "2027-08-13", end: "2027-09-01" }, NOTICE, SCIENCE_DATE),
    practicalExamDate: ok({ start: "2027-10-30", end: "2027-11-19" }, NOTICE, SCIENCE_DATE),
    writtenFee: ok(19400, QNET, SCIENCE_DATE),
    practicalFee: ok(22600, QNET, SCIENCE_DATE),
    writtenStudy: pending({ title: "하드웨어와 펌웨어의 관계부터", desc: "기기가 켜지고 프로그램이 도는 순서를 먼저 이해해요." }, GUIDE_DRAFT, SCIENCE_DATE),
    practicalStudy: pending({ title: "작은 기기로 직접 해 보기", desc: "펌웨어와 응용 소프트웨어를 직접 짜서 돌려 봐요." }, GUIDE_DRAFT, SCIENCE_DATE),
  },
  {
    certId: "vocational-counselor-level-2",
    baseDate: SCIENCE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, SCIENCE_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, SCIENCE_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, SCIENCE_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, SCIENCE_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, SCIENCE_DATE),
    writtenFee: ok(19400, QNET, SCIENCE_DATE),
    practicalFee: ok(20800, QNET, SCIENCE_DATE),
    writtenStudy: pending({ title: "직업심리부터", desc: "직업심리와 직업상담 및 취업지원을 먼저 공부하고, 고용노동관계법규로 과락을 막아요." }, GUIDE_DRAFT, SCIENCE_DATE),
    practicalStudy: pending({ title: "답을 직접 써 보기", desc: "실기가 필답형이라, 상담 이론을 짧게 서술하는 연습을 해요." }, GUIDE_DRAFT, SCIENCE_DATE),
  },
  {
    certId: "architecture-engineer",
    baseDate: ARCH_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, ARCH_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, ARCH_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, ARCH_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, ARCH_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, ARCH_DATE),
    writtenFee: ok(19400, QNET, ARCH_DATE),
    practicalFee: ok(22600, QNET, ARCH_DATE),
    writtenStudy: pending({ title: "시공과 설비부터 용어 정리", desc: "건축계획, 시공, 구조, 설비, 법규의 기본 용어를 먼저 정리하고 과락이 걱정되는 과목을 보완해요." }, GUIDE_DRAFT, ARCH_DATE),
    practicalStudy: pending({ title: "답을 직접 써 보기", desc: "실기가 필답형이라, 시공 용어와 계산 문제를 손으로 쓰며 연습해요." }, GUIDE_DRAFT, ARCH_DATE),
  },
  {
    certId: "architecture-industrial-engineer",
    baseDate: ARCH_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, ARCH_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, ARCH_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, ARCH_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, ARCH_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, ARCH_DATE),
    writtenFee: ok(19400, QNET, ARCH_DATE),
    practicalFee: ok(20800, QNET, ARCH_DATE),
    writtenStudy: pending({ title: "기본 용어부터", desc: "건축계획, 시공, 구조, 설비, 법규의 기본 용어를 먼저 정리해요." }, GUIDE_DRAFT, ARCH_DATE),
    practicalStudy: pending({ title: "답을 직접 써 보기", desc: "실기가 필답형이라, 시공 용어와 계산 문제를 손으로 쓰며 연습해요." }, GUIDE_DRAFT, ARCH_DATE),
  },
  {
    certId: "interior-architecture-engineer",
    baseDate: ARCH_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, ARCH_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, ARCH_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, ARCH_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, ARCH_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, ARCH_DATE),
    writtenFee: ok(19400, QNET, ARCH_DATE),
    practicalFee: ok(28700, QNET, ARCH_DATE),
    writtenStudy: pending({ title: "계획부터 환경까지 흐름으로", desc: "실내디자인 계획, 색채와 행태 분석, 시공과 재료, 환경을 이어서 정리해요." }, GUIDE_DRAFT, ARCH_DATE),
    practicalStudy: pending({ title: "긴 작업 시간에 익숙해지기", desc: "작업형이 6시간 정도라, 도면마다 쓸 시간을 나누는 연습을 해요." }, GUIDE_DRAFT, ARCH_DATE),
  },
  {
    certId: "interior-architecture-industrial-engineer",
    baseDate: ARCH_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, ARCH_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, ARCH_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, ARCH_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, ARCH_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, ARCH_DATE),
    writtenFee: ok(19400, QNET, ARCH_DATE),
    practicalFee: ok(27900, QNET, ARCH_DATE),
    writtenStudy: pending({ title: "세 과목을 작업 순서로", desc: "실내디자인 계획, 시공과 재료, 환경을 작업 순서로 정리해요." }, GUIDE_DRAFT, ARCH_DATE),
    practicalStudy: pending({ title: "도면 시간 나누기", desc: "작업형이 5시간 정도라, 도면마다 쓸 시간을 정해 두고 연습해요." }, GUIDE_DRAFT, ARCH_DATE),
  },
  {
    certId: "interior-architecture-craftsman",
    baseDate: ARCH_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, ARCH_DATE),
    writtenApply: ok({ start: "2027-01-05", end: "2027-01-08" }, NOTICE, ARCH_DATE),
    practicalApply: ok({ start: "2027-02-02", end: "2027-02-05" }, NOTICE, ARCH_DATE),
    writtenExamDate: ok({ start: "2027-01-19", end: "2027-01-23" }, NOTICE, ARCH_DATE),
    practicalExamDate: ok({ start: "2027-03-13", end: "2027-03-31" }, NOTICE, ARCH_DATE),
    writtenFee: ok(14500, QNET, ARCH_DATE),
    practicalFee: ok(22100, QNET, ARCH_DATE),
    writtenStudy: pending({ title: "재료와 용어부터", desc: "실내디자인, 실내환경, 재료, 건축일반의 기본 용어를 정리해요." }, GUIDE_DRAFT, ARCH_DATE),
    practicalStudy: pending({ title: "도면 그리기 반복", desc: "평면도, 입면도, 투시도를 시간을 재며 그려요." }, GUIDE_DRAFT, ARCH_DATE),
  },
  {
    certId: "architectural-cad-craftsman",
    baseDate: ARCH_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, ARCH_DATE),
    writtenApply: ok({ start: "2027-01-05", end: "2027-01-08" }, NOTICE, ARCH_DATE),
    practicalApply: ok({ start: "2027-02-02", end: "2027-02-05" }, NOTICE, ARCH_DATE),
    writtenExamDate: ok({ start: "2027-01-19", end: "2027-01-23" }, NOTICE, ARCH_DATE),
    practicalExamDate: ok({ start: "2027-03-13", end: "2027-03-31" }, NOTICE, ARCH_DATE),
    writtenFee: ok(14500, QNET, ARCH_DATE),
    practicalFee: ok(21000, QNET, ARCH_DATE),
    writtenStudy: pending({ title: "도면 기호와 용어부터", desc: "건축계획과 설계도면 작성에 나오는 기호와 용어를 먼저 익혀요." }, GUIDE_DRAFT, ARCH_DATE),
    practicalStudy: pending({ title: "같은 도면 반복해서 그리기", desc: "공개문제 도면을 컴퓨터로 시간 안에 그리는 연습을 해요." }, GUIDE_DRAFT, ARCH_DATE),
  },
  {
    certId: "multimedia-content-expert",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-01-18", end: "2027-01-21" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-02-12", end: "2027-03-02" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-04-17", end: "2027-05-04" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET, NOTICE_DATE),
    practicalFee: ok(26300, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "네 과목 핵심 용어 정리", desc: "멀티미디어 개론, 기획·디자인, 저작, 제작 기술의 용어를 과목별로 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "결과물 하나를 끝까지 만들기", desc: "4시간 안에 콘텐츠 하나를 완성하는 연습을 해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "elearning-manager",
    baseDate: NOTICE_DATE,
    // 2027년에는 정기 기사 제2회에만 시행한다
    applyUrl: ok("https://www.q-net.or.kr/", QNET, NOTICE_DATE),
    writtenApply: ok({ start: "2027-04-12", end: "2027-04-15" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-06-15", end: "2027-06-18" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok({ start: "2027-05-07", end: "2027-05-26" }, NOTICE, NOTICE_DATE),
    practicalExamDate: ok({ start: "2027-07-10", end: "2027-07-28" }, NOTICE, NOTICE_DATE),
    writtenFee: ok(19400, QNET, NOTICE_DATE),
    practicalFee: ok(20800, QNET, NOTICE_DATE),
    writtenStudy: pending({ title: "운영 순서대로 이해하기", desc: "이러닝 운영 계획, 활동 지원, 운영 관리를 강의 하나를 여는 순서로 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "상황별로 답 써 보기", desc: "운영 중에 생기는 상황을 정하고 대응 방법을 짧게 써 봐요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "game-planning-expert",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://www.kgq.or.kr/", KGQ, NOTICE_DATE),
    writtenApply: ok({ start: "2027-03-31", end: "2027-04-09" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-07-28", end: "2027-08-06" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok("2027-05-29", NOTICE, NOTICE_DATE),
    practicalExamDate: ok("2027-09-11", NOTICE, NOTICE_DATE),
    writtenFee: ok(18800, KGQ, NOTICE_DATE),
    practicalFee: ok(24600, KGQ, NOTICE_DATE),
    writtenStudy: pending({ title: "시행처 기출로 범위 잡기", desc: "시행처가 공개한 기출문제를 먼저 보고 자주 나오는 개념을 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "기획서 직접 써 보기", desc: "좋아하는 게임 하나를 골라 규칙과 화면을 기획서로 정리해 봐요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "ecommerce-manager-level-2",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://license.korcham.net/", KORCHAM, NOTICE_DATE),
    writtenApply: ok({ start: "2027-05-20", end: "2027-05-26" }, NOTICE, NOTICE_DATE),
    practicalApply: ok({ start: "2027-09-30", end: "2027-10-06" }, NOTICE, NOTICE_DATE),
    writtenExamDate: ok("2027-06-12", NOTICE, NOTICE_DATE),
    practicalExamDate: ok("2027-10-23", NOTICE, NOTICE_DATE),
    writtenFee: ok(22000, KORCHAM, NOTICE_DATE),
    practicalFee: ok(38000, KORCHAM, NOTICE_DATE),
    writtenStudy: pending({ title: "기획과 운영부터", desc: "전자상거래 기획과 운영을 먼저 보고, 시스템과 법규는 용어 위주로 정리해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "손으로 답 써 보기", desc: "2027년부터 실기가 필답형이라, 핵심 개념을 짧게 쓰는 연습을 해요." }, GUIDE_DRAFT, NOTICE_DATE),
  },
  {
    certId: "computer-specialist-level-2",
    baseDate: NOTICE_DATE,
    applyUrl: ok("https://license.korcham.net/", KORCHAM, NOTICE_DATE),
    alwaysOpen: ok("시험장마다 열린 날짜를 골라 접수해요.", KORCHAM, NOTICE_DATE),
    writtenFee: ok(20500, KORCHAM, NOTICE_DATE),
    practicalFee: ok(25000, KORCHAM, NOTICE_DATE),
    writtenStudy: pending({ title: "두 과목만 집중", desc: "컴퓨터 일반과 스프레드시트 두 과목의 기출을 반복해요." }, GUIDE_DRAFT, NOTICE_DATE),
    practicalStudy: pending({ title: "엑셀 함수 손에 익히기", desc: "자주 나오는 함수와 차트 작업을 40분에 맞춰 연습해요." }, GUIDE_DRAFT, NOTICE_DATE),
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
    ? [s.alwaysOpen, ...(s.alwaysOpenExam ? [s.alwaysOpenExam] : [])]
    : [s.writtenApply, s.writtenExamDate, ...(s.writtenOnly ? [] : [s.practicalApply])];
  const practicalExtras = [s.practicalExamDate, s.practicalFee].filter((f) => f !== undefined);
  return [s.applyUrl, ...dates, ...practicalExtras, s.writtenFee, s.writtenStudy, ...(s.writtenOnly ? [] : [s.practicalStudy])];
}
