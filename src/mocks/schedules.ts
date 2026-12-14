import type { CertId, Schedule, Sourced } from "./types";

/**
 * 자격증별 일정·응시료·공부법 예시 (P-05). 값은 예시이며 실제 시행 일정이 아니다.
 * 승인 여부로 D4 상태를 재현한다: 정보처리기사·컴퓨터활용능력 1급 전부 승인(D4) /
 * 빅데이터분석기사 응시료·실기 공부법 승인 전(D4P) / 정보관리기술사 전부 승인 전(D4N) /
 * 정보보안기사 일정 없음(D4 Error 처리 확인용).
 * TODO(확인 필요): Figma 프로토타입 값과 대조. 응시료·날짜는 시행처 공고로 검수 전까지 예시로만 쓴다
 */
const BASE_DATE = "2026-12-10";
const QNET = "Q-Net 시행일정 (예시 데이터)";

function ok<T>(value: T, source = QNET): Sourced<T> {
  return { value, baseDate: BASE_DATE, source, approved: true };
}

function pending<T>(value: T, source = QNET): Sourced<T> {
  return { value, baseDate: BASE_DATE, source, approved: false };
}

export const schedules: Schedule[] = [
  {
    certId: "info-processing-engineer",
    baseDate: BASE_DATE,
    applyUrl: ok("https://www.q-net.or.kr/"),
    writtenApply: ok({ start: "2027-01-25", end: "2027-01-28" }),
    practicalApply: ok({ start: "2027-03-22", end: "2027-03-25" }),
    writtenExamDate: ok("2027-02-15"),
    writtenFee: ok(19400),
    writtenStudy: ok({
      title: "기출 위주로 5과목 고르게",
      desc: "최근 기출을 과목별로 풀고, 과락(40점 미만)이 나지 않도록 약한 과목을 먼저 보완해요.",
    }),
    practicalStudy: ok({
      title: "코드 읽기와 서술형 대비",
      desc: "C·Java·Python 코드 결과 문제와 SQL, 용어 서술 문제를 매일 조금씩 연습해요.",
    }),
  },
  {
    certId: "bigdata-analysis-engineer",
    baseDate: BASE_DATE,
    applyUrl: ok("https://www.dataq.or.kr/", "데이터자격검정 (예시 데이터)"),
    writtenApply: ok({ start: "2027-03-02", end: "2027-03-08" }, "데이터자격검정 (예시 데이터)"),
    practicalApply: ok({ start: "2027-05-24", end: "2027-05-28" }, "데이터자격검정 (예시 데이터)"),
    writtenExamDate: ok("2027-04-19", "데이터자격검정 (예시 데이터)"),
    writtenFee: pending(17800, "데이터자격검정 (예시 데이터)"),
    writtenStudy: ok(
      {
        title: "통계 기초부터 차근차근",
        desc: "분석 기획·데이터 탐색·모델링·결과 해석 4과목 중 통계 개념을 먼저 잡아요.",
      },
      "데이터자격검정 (예시 데이터)",
    ),
    practicalStudy: pending(
      { title: "R 또는 Python으로 작업형 연습", desc: "전처리부터 모델 평가까지 한 번에 짜 보는 연습을 해요." },
      "데이터자격검정 (예시 데이터)",
    ),
  },
  {
    certId: "computer-specialist-level-1",
    baseDate: BASE_DATE,
    applyUrl: ok("https://license.korcham.net/", "대한상공회의소 (예시 데이터)"),
    writtenApply: ok({ start: "2027-01-04", end: "2027-01-10" }, "대한상공회의소 (예시 데이터)"),
    practicalApply: ok({ start: "2027-02-01", end: "2027-02-07" }, "대한상공회의소 (예시 데이터)"),
    writtenExamDate: ok("2027-01-23", "대한상공회의소 (예시 데이터)"),
    writtenFee: ok(19500, "대한상공회의소 (예시 데이터)"),
    writtenStudy: ok(
      { title: "기출 문제 반복", desc: "컴퓨터 일반·스프레드시트·데이터베이스 기출을 3회 이상 반복해요." },
      "대한상공회의소 (예시 데이터)",
    ),
    practicalStudy: ok(
      { title: "엑셀 함수와 액세스 실습", desc: "자주 나오는 함수와 쿼리·폼·보고서 작업을 시간 재며 연습해요." },
      "대한상공회의소 (예시 데이터)",
    ),
  },
  {
    certId: "info-management-pe",
    baseDate: BASE_DATE,
    applyUrl: pending("https://www.q-net.or.kr/"),
    writtenApply: pending({ start: "2027-01-25", end: "2027-01-28" }),
    practicalApply: pending({ start: "2027-03-22", end: "2027-03-25" }),
    writtenExamDate: pending("2027-02-08"),
    writtenFee: pending(67800),
    writtenStudy: pending({ title: "답안 구조 연습", desc: "토픽별 답안 틀을 만들어 손으로 써 보는 연습을 해요." }),
    practicalStudy: pending({ title: "면접 대비", desc: "실무 경험을 기술 토픽과 연결해 말하는 연습을 해요." }),
  },
];

export function getSchedule(certId: CertId): Schedule | undefined {
  return schedules.find((s) => s.certId === certId);
}
