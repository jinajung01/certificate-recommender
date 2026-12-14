import { scenarios, type MockScenario } from "./aiResponses";

/**
 * 시연용 [예시 데이터 채우기] 문장 (demo-controls DEMO-01, CLAUDE.md 4).
 * 시나리오의 전공·학력·경력·희망 직무만 문장으로 만든다 (P-08). 이름·학교 이름·연락처는 넣지 않는다.
 */
export function scenarioToText(s: MockScenario): string {
  const { major, target_job, education_level, career } = s.input;
  return `${major} 전공, ${target_job} 직무 희망, ${education_level}, 경력 ${career}`;
}

export const demoScenarios = scenarios;
