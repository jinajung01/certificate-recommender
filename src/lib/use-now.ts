import { useSyncExternalStore } from "react";

const MINUTE = 60_000;
const subscribeMinute = (onChange: () => void) => {
  const timer = setInterval(onChange, MINUTE);
  return () => clearInterval(timer);
};
const currentMinute = () => Math.floor(Date.now() / MINUTE);

/** 페이지는 배포할 때 미리 그려지므로, 날짜 계산은 브라우저 시각으로 한다. 미리 그릴 때는 undefined */
export function useNow(): Date | undefined {
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, () => undefined);
  return minute === undefined ? undefined : new Date(minute * MINUTE);
}
