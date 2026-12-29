import { toDisplayable } from "@/lib/catalog";
import { selectMaterials } from "@/lib/materials";
import type { NextExam } from "@/lib/next-exam";
import type { Cert, Schedule } from "@/mocks/types";

export const STUDY_PLAN_LABEL = "시험일까지 공부 계획 받기";
/** 시험일이 확인 중이거나 접수할 때 고르는 시험 */
export const STUDY_PLAN_LABEL_NO_DATE = "공부 계획 받기";

/** 공부 계획을 받는 버튼인지. 아니면 일정이나 응시료만 보는 버튼이라 따로 센다 */
export const isStudyPlanLabel = (label: string | null) => label === STUDY_PLAN_LABEL || label === STUDY_PLAN_LABEL_NO_DATE;

/**
 * 공부 계획 화면에 실제로 보여 줄 것에 맞춘 버튼 문구 (plan-page).
 * "공부 계획"은 공부법이 있거나, 시험일과 교재가 모두 있을 때만 쓴다. "시험일까지"는 시험일을 알 때만 붙인다. 보여 줄 것이 없으면 null이고 버튼을 두지 않는다.
 */
export function planButtonLabel(cert: Cert, schedule: Schedule | undefined, exam: NextExam): string | null {
  const hasMaterials = selectMaterials(cert.id).state !== "D5N";
  const hasGuide = [schedule?.writtenStudy, schedule?.practicalStudy].some((g) => toDisplayable(g).status === "shown");
  if (hasGuide || hasMaterials) {
    if (exam.kind === "date") return STUDY_PLAN_LABEL;
    return hasGuide ? STUDY_PLAN_LABEL_NO_DATE : "교재·강의 보기";
  }
  if (exam.kind === "date" || exam.kind === "closed") return "시험 일정 보기";
  const hasFee = Boolean(cert.fee) || toDisplayable(schedule?.writtenFee).status === "shown";
  if (!hasFee) return null;
  return exam.kind === "always" ? "접수 방법과 응시료 보기" : "응시료와 공식 사이트 보기";
}
