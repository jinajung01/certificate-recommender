import type { CertId } from "./types";

/**
 * D0 바로 묻기 이름 사전 (cert-direct-ask design 1).
 * 목록에 있는 자격증의 정식 명칭과 줄임말. 띄어쓰기·대소문자는 찾을 때 무시하므로 한 번만 적는다. 실제 상위 20개 종목 목록이 생기면 이 파일만 바꾼다.
 * TODO(확인 필요): KAN-24 알아들을 이름 범위(정식 명칭·줄임말) 미정. 아래 줄임말은 예시
 */
export const certAliases: { certId: CertId; names: string[] }[] = [
  { certId: "info-processing-engineer", names: ["정보처리기사", "정처기"] },
  { certId: "bigdata-analysis-engineer", names: ["빅데이터분석기사", "빅분기"] },
  { certId: "computer-specialist-level-1", names: ["컴퓨터활용능력 1급", "컴활 1급"] },
  { certId: "info-management-pe", names: ["정보관리기술사"] },
  { certId: "info-security-engineer", names: ["정보보안기사"] },
  { certId: "sqld", names: ["SQLD", "SQL 개발자"] },
  { certId: "adsp", names: ["ADsP", "데이터분석 준전문가"] },
  { certId: "business-info-visualization", names: ["경영정보시각화능력", "경영정보시각화"] },
  { certId: "social-survey-analyst-level-2", names: ["사회조사분석사 2급", "사조사 2급"] },
  { certId: "service-experience-design-engineer", names: ["서비스·경험디자인기사", "서비스경험디자인기사", "서경디"] },
  { certId: "gtq", names: ["GTQ", "그래픽기술자격", "포토샵 자격증"] },
  { certId: "gtqi", names: ["GTQi", "일러스트 자격증"] },
  { certId: "linux-master-level-2", names: ["리눅스마스터 2급", "리눅스마스터"] },
  { certId: "network-administrator-level-2", names: ["네트워크관리사 2급", "네트워크관리사", "네관사"] },
  { certId: "sqlp", names: ["SQLP", "SQL 전문가"] },
  { certId: "adp", names: ["ADP", "데이터분석 전문가"] },
  { certId: "aice-associate", names: ["AICE Associate", "AICE", "에이스 어소시에이트"] },
];

/**
 * 국가기술자격도 국가공인 민간자격도 아닌 자격(어학·국가전문·등록민간 등) 예시. 이 이름을 찾으면 범위 밖 안내만 한다 (P-02).
 * 화면에는 이 이름이나 정보를 다시 보여 주지 않는다 (AI 명세 ②).
 * TODO(확인 필요): KAN-24 범위 밖으로 알아볼 이름 목록 미정. 아래는 예시
 */
export const outOfScopeNames: string[] = [
  "토익",
  "토플",
  "오픽",
  "한국사능력검정",
  "공인중개사",
  "변호사",
  "공인회계사",
  "세무사",
  "사회복지사",
  "DAsP",
];
