import { parseSportsFeed, type SportsFeed } from "./sports";

let cached: SportsFeed | undefined;
let pending: Promise<SportsFeed> | undefined;
export async function fetchSportsFeed(): Promise<SportsFeed> {
  if (cached && Date.now() - cached.updatedAt < 60_000) return cached;
  if (pending) return pending;
  pending = (async () => {
    try {
      const response = await fetch("https://api.ppv.st/api/streams", { headers: { Accept: "application/json" }, redirect: "manual", signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`Sports feed returned ${response.status}`);
      const events = parseSportsFeed(await response.json());
      cached = { events, updatedAt: Date.now(), error: null };
      return cached;
    } catch {
      return { events: cached?.events ?? [], updatedAt: cached?.updatedAt ?? Date.now(), error: "The sports provider is unavailable right now. Please try again shortly." };
    } finally { pending = undefined; }
  })();
  return pending;
}