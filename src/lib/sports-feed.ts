import { type SportsFeed } from "./sports";
import { freeSportsFeed } from "./sports-channels";

// Public schedule only: never send account credentials to the provider.
export async function requestSportsFeed(): Promise<SportsFeed> {
  return freeSportsFeed();
}

export async function recoverSportsFeed(feed: SportsFeed): Promise<SportsFeed> {
  if (!feed.error || typeof window === "undefined") return feed;
  try {
    return await requestSportsFeed();
  } catch {
    // Retain any cached matches if both connections fail.
    return feed;
  }
}