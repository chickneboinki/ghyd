// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LiveSportsPlayer } from "@/components/fx/LiveSportsPlayer";

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });

it("releases the previous video source when a different sports channel is selected", () => {
  vi.spyOn(HTMLMediaElement.prototype, "canPlayType").mockReturnValue("probably");
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  const { rerender, unmount } = render(<LiveSportsPlayer src="https://example.com/first.m3u8" title="Sports" />);
  const video = screen.getByLabelText("Sports");
  expect(video.getAttribute("src")).toBe("https://example.com/first.m3u8");
  rerender(<LiveSportsPlayer src="https://example.com/second.m3u8" title="Sports" />);
  expect(pause).toHaveBeenCalledTimes(1);
  expect(video.getAttribute("src")).toBe("https://example.com/second.m3u8");
  fireEvent.playing(video);
  expect(screen.queryByRole("status")).toBeNull();
  unmount();
  expect(pause).toHaveBeenCalledTimes(2);
  expect(video.hasAttribute("src")).toBe(false);
});

it("reports a stalled connection after 25 seconds and permits a fresh retry", () => {
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype, "canPlayType").mockReturnValue("probably");
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  render(<LiveSportsPlayer src="https://example.com/live.m3u8" title="Sports" />);
  act(() => { vi.advanceTimersByTime(24_999); });
  expect(screen.queryByRole("alert")).toBeNull();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.getByRole("alert")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.queryByRole("alert")).toBeNull();
  expect(play).toHaveBeenCalledTimes(2);
});