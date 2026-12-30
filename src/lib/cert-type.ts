import type { Cert } from "@/mocks/types";

const NATIONAL = "국가기술자격";
const CERTIFIED_PRIVATE = "국가공인 민간자격";

/** 급수마다 공인 여부가 다를 수 있는 시험. 이름에 급수가 없어 공인된 급수(grade)를 함께 적어야 한다 (GTQ, GTQi, ITQ, KBS한국어능력시험, TESAT) */
export const hasCertifiedGrades = (cert: Cert) => cert.certType === CERTIFIED_PRIVATE && /[·~]/.test(cert.grade);

/** 종류 딱지 글자. 확인된 두 종류가 아니면 붙이지 않는다 */
export function certTypeLabel(cert: Cert): string | null {
  if (cert.certType === NATIONAL) return NATIONAL;
  if (cert.certType !== CERTIFIED_PRIVATE) return null;
  return hasCertifiedGrades(cert) ? `${CERTIFIED_PRIVATE} (${cert.grade})` : CERTIFIED_PRIVATE;
}
