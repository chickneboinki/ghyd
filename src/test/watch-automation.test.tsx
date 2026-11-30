import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { WatchView } from "@/components/fx/WatchView";

const { navigate, detail } = vi.hoisted(() => ({ navigate: vi.fn(), detail: { name: "Anime", original_name: "Anime", original_language: "ja", genres: [{ id: 16 }], seasons: [{ season_number: 1, episode_count: 12 }] } }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate, Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));
vi.mock("@tanstack/react-query", () => ({ useQuery: ({ queryKey }: { queryKey: unknown[] }) => ({ data: queryKey[0] === "detail" ? detail : queryKey[0] === "anilist" ? 100 : { id: 100, episode: queryKey[2] }, isFetched: true }) }));
vi.mock("@/lib/party", () => ({ createParty: vi.fn() }));
vi.mock("@/lib/tmdb.functions", () => ({ tmdb: vi.fn() }));
vi.mock("@/lib/progress", () => ({ getProgress: () => null, saveProgress: vi.fn(), fmt: String, parsePlayerMessage: (value: unknown) => value }));
vi.mock("@/components/fx/Shell", () => ({
  img: () => "", Rail: () => null,
  Shell: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Player: ({ src, frameRef }: { src: string; frameRef: { current: HTMLIFrameElement | null } }) => <iframe title="Test player" data-stream={src} ref={element => { frameRef.current = element; }} />,
}));

it("advances only once to the following episode and keeps DUB on episode changes", () => {
  localStorage.setItem("birchos_playback_auto", JSON.stringify({ autoNextEpisode: true }));
  const view = render(<WatchView id="1" type="tv" s={1} e={5} nextEpisode={{ s: 1, e: 6 }} src="https://framextv.cc/embed/tv/1/1/5" />);
  fireEvent.click(screen.getByRole("button", { name: "dub" }));
  const player = screen.getByTitle("Test player");
  expect(player.getAttribute("data-stream")).toBe("https://megaplay.buzz/stream/ani/100/5/dub");
  const emit = (stream: string) => fireEvent(window, new CustomEvent("birchos-playback", { detail: { stream, time: 1200, duration: 1200, ended: true } }));
  emit("https://megaplay.buzz/stream/ani/100/4/dub");
  expect(navigate).not.toHaveBeenCalled();
  emit("https://megaplay.buzz/stream/ani/100/5/dub");
  emit("https://megaplay.buzz/stream/ani/100/5/dub");
  expect(navigate).toHaveBeenCalledTimes(1);
  expect(navigate).toHaveBeenCalledWith({ to: "/watch/tv/$id", params: { id: "1" }, search: { s: 1, e: 6 } });
  view.rerender(<WatchView id="1" type="tv" s={1} e={6} nextEpisode={{ s: 1, e: 7 }} src="https://framextv.cc/embed/tv/1/1/6" />);
  expect(screen.getByTitle("Test player").getAttribute("data-stream")).toBe("https://megaplay.buzz/stream/ani/100/6/dub");
  view.unmount();
  localStorage.removeItem("birchos_playback_auto");
});