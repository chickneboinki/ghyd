import { afterEach, describe, expect, it, vi } from "vitest";
import { recoverSportsFeed, requestSportsFeed } from "@/lib/sports-feed";
import { type SportsFeed } from "@/lib/sports";

const failed: SportsFeed = { events: [], updatedAt: 1, error: "unavailable" };

afterEach(() => vi.unstubAllGlobals());
describe("sports connection recovery", () => {
  it("recovers with free sports channels without contacting the blocked embed provider", async () => {
    vi.stubGlobal("window", {});
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const result = await recoverSportsFeed(failed);
    expect(result.error).toBeNull();
    expect(result.events.map(event => event.id)).toEqual(["red-bull-tv", "fuel-tv"]);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("does not request another feed after successful server loading", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    const success = { ...failed, error: null };
    expect(await recoverSportsFeed(success)).toBe(success);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("does not perform browser fallback during server rendering", async () => {
    vi.stubGlobal("window", undefined);
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    expect(await recoverSportsFeed(failed)).toBe(failed);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("only offers direct HTTPS broadcaster playlists, not scripts or embedded players", async () => {
    vi.stubGlobal("window", {});
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new SyntaxError("HTML challenge"); } }));
    const feed = await requestSportsFeed();
    expect(feed.events).toHaveLength(2);
    for (const event of feed.events) {
      expect(event.channel).toBe(true);
      expect(event.sources[0]?.url).toMatch(/^https:\/\/.*\/master\.m3u8$/);
    }
  });
  it("does not require provider access or credentials to list the channels", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    expect((await requestSportsFeed()).error).toBeNull();
  });
});