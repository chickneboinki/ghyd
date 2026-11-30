import { afterEach, expect, it, vi } from "vitest";
import { absoluteAnimeEpisode, resolveAnimePlayback } from "@/lib/anime-playback";

afterEach(() => vi.unstubAllGlobals());
it("uses episode 13, not episode 1, after a 12-episode anime season", () => {
  expect(absoluteAnimeEpisode([{ season_number: 0, episode_count: 3 }, { season_number: 1, episode_count: 12 }], 2, 1)).toBe(13);
});
it("keeps episode 13 in a continuous anime entry", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { Media: { id: 21, episodes: 1000 } } }))));
  expect(await resolveAnimePlayback(21, 13)).toEqual({ id: 21, episode: 13 });
});
it("maps the next season to the anime sequel rather than replaying the original premiere", async () => {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ data: { Media: { id: 100, episodes: 12, relations: { edges: [{ relationType: "SEQUEL", node: { id: 200, format: "TV" } }] } } } })))
    .mockResolvedValueOnce(new Response(JSON.stringify({ data: { Media: { id: 200, episodes: 12 } } }))));
  expect(await resolveAnimePlayback(100, 14)).toEqual({ id: 200, episode: 2 });
});