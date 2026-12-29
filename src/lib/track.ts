/**
 * 버튼 측정 (study-plan-button). layout.tsx의 Google 태그 관리자(dataLayer)로 이벤트만 보낸다.
 * 전공·학력·경력·희망 직무나 추천된 자격증 이름은 넣지 않는다 (P-08). 그래서 값을 함께 받는 인자를 두지 않는다.
 */
export const EVENT_VIEW_RECOMMENDATIONS = "view_recommendations";
export const EVENT_CLICK_RECOMMENDATION = "click_recommendation";
export const EVENT_VIEW_CERT_DETAIL = "view_cert_detail";
export const EVENT_CLICK_STUDY_PLAN = "click_study_plan";

type EventName =
  | typeof EVENT_VIEW_RECOMMENDATIONS
  | typeof EVENT_CLICK_RECOMMENDATION
  | typeof EVENT_VIEW_CERT_DETAIL
  | typeof EVENT_CLICK_STUDY_PLAN;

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
