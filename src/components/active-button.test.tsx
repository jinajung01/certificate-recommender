import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ActiveButton } from "./active-button";

function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("ActiveButton (app-shell: Active 중복 클릭 방지)", () => {
  it("빠르게 두 번 눌러도 처리 함수는 한 번만 실행되고, 처리 중에는 비활성이다", async () => {
    const task = deferred();
    const onClick = vi.fn(() => task.promise);
    render(<ActiveButton onClick={onClick}>전송</ActiveButton>);
    const button = screen.getByRole("button", { name: "전송" });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");

    await act(async () => task.resolve());
    expect(button).toBeEnabled();
  });

  it("처리가 실패해도 다시 누를 수 있는 상태로 돌아온다", async () => {
    const task = deferred();
    const onClick = vi.fn(() => task.promise);
    render(<ActiveButton onClick={onClick}>다시 시도</ActiveButton>);
    const button = screen.getByRole("button", { name: "다시 시도" });

    fireEvent.click(button);
    await act(async () => task.reject(new Error("실패")));

    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("처리 중 글자를 주면 처리하는 동안 그 글자를 보여 준다", async () => {
    const task = deferred();
    render(
      <ActiveButton onClick={() => task.promise} pendingLabel="보내는 중">
        전송
      </ActiveButton>,
    );
    fireEvent.click(screen.getByRole("button", { name: "전송" }));
    expect(screen.getByRole("button")).toHaveTextContent("보내는 중");
    await act(async () => task.resolve());
    expect(screen.getByRole("button")).toHaveTextContent("전송");
  });
});
