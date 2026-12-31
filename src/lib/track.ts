/**
 * 버튼 측정 (study-plan-button). layout.tsx의 Google 태그 관리자(dataLayer)로 이벤트만 보낸다.
 * 전공·학력·경력·희망 직무나 추천된 자격증 이름은 넣지 않는다 (P-08). 그래서 값을 함께 받는 인자를 두지 않는다.
 */
export const EVENT_VIEW_RECOMMENDATIONS = "view_recommendations";
export const EVENT_CLICK_RECOMMENDATION = "click_recommendation";
/** 추천 결과에서 [다른 추천 더 보기]를 누름 */
export const EVENT_CLICK_MORE_RECOMMENDATIONS = "click_more_recommendations";
export const EVENT_VIEW_CERT_DETAIL = "view_cert_detail";
export const EVENT_CLICK_STUDY_PLAN = "click_study_plan";
/** 같은 자리의 버튼이지만 공부법이 없어 일정·응시료만 보는 경우. 공부 계획 수요와 섞이지 않게 따로 센다 */
export const EVENT_CLICK_EXAM_INFO = "click_exam_info";
/** 상세에서 [추천 교재·강의 보기]를 누름 */
export const EVENT_CLICK_MATERIALS = "click_materials";
/** 목록에서 항목의 [자세히 보기]를 누름 */
export const EVENT_CLICK_MATERIAL_ITEM = "click_material_item";
/** 안내에서 [이동하기]를 눌러 판매처로 실제로 나감 */
export const EVENT_CLICK_MATERIAL_STORE = "click_material_store";

type EventName =
  | typeof EVENT_VIEW_RECOMMENDATIONS
  | typeof EVENT_CLICK_RECOMMENDATION
  | typeof EVENT_CLICK_MORE_RECOMMENDATIONS
  | typeof EVENT_VIEW_CERT_DETAIL
  | typeof EVENT_CLICK_STUDY_PLAN
  | typeof EVENT_CLICK_EXAM_INFO
  | typeof EVENT_CLICK_MATERIALS
  | typeof EVENT_CLICK_MATERIAL_ITEM
  | typeof EVENT_CLICK_MATERIAL_STORE;

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** gtag('event', 이름)과 같은 모양. Google 태그는 배열이 아니라 arguments 객체만 명령으로 읽는다 */
function gtag(...args: [command: "event", name: EventName]): void;
function gtag() {
  // eslint-disable-next-line prefer-rest-params
  (window.dataLayer ??= []).push(arguments);
}

export function track(name: EventName): void {
  gtag("event", name);
}
