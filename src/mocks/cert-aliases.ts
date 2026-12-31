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
  { certId: "web-design-craftsman", names: ["웹디자인개발기능사", "웹디자인기능사", "웹디기능사"] },
  { certId: "computer-graphics-craftsman", names: ["컴퓨터그래픽기능사", "컴퓨터그래픽스운용기능사", "컴그기능사"] },
  { certId: "programming-craftsman", names: ["프로그래밍기능사", "정보처리기능사"] },
  { certId: "info-processing-industrial-engineer", names: ["정보처리산업기사", "정처산기"] },
  { certId: "visual-design-engineer", names: ["시각디자인기사", "시디기사"] },
  { certId: "visual-design-industrial-engineer", names: ["시각디자인산업기사", "시디산기"] },
  { certId: "colorist-engineer", names: ["컬러리스트기사"] },
  { certId: "multimedia-content-expert", names: ["멀티미디어콘텐츠제작전문가", "멀티미디어콘텐츠"] },
  { certId: "game-planning-expert", names: ["게임기획전문가"] },
  { certId: "elearning-manager", names: ["이러닝운영관리사", "이러닝 자격증"] },
  { certId: "computer-specialist-level-2", names: ["컴퓨터활용능력 2급", "컴활 2급"] },
  { certId: "ecommerce-manager-level-2", names: ["전자상거래관리사 2급", "전자상거래관리사"] },
  { certId: "itq", names: ["ITQ", "정보기술자격"] },
  { certId: "kbs-korean", names: ["KBS한국어능력시험", "KBS 한국어"] },
  { certId: "tesat", names: ["TESAT", "테샛"] },
  { certId: "architecture-engineer", names: ["건축기사"] },
  { certId: "architecture-industrial-engineer", names: ["건축산업기사", "건축산기"] },
  { certId: "interior-architecture-engineer", names: ["실내건축기사"] },
  { certId: "interior-architecture-industrial-engineer", names: ["실내건축산업기사"] },
  { certId: "interior-architecture-craftsman", names: ["실내건축기능사"] },
  { certId: "quality-management-engineer", names: ["품질경영기사", "품경기"] },
  { certId: "human-factors-engineer", names: ["인간공학기사"] },
  { certId: "embedded-engineer", names: ["임베디드기사"] },
  { certId: "vocational-counselor-level-2", names: ["직업상담사 2급", "직업상담사"] },
  { certId: "architectural-cad-craftsman", names: ["전산응용건축제도기능사", "건축제도기능사", "전산응용건축제도"] },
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
