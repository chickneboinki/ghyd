import type { SportsEvent, SportsFeed } from "./sports";

// Public broadcaster streams with cross-origin playback enabled; no embed,
// extraction, account tokens, ad filtering, or third-party scripts required.
const channels = [
  { id: "red-bull-tv", title: "Red Bull TV", category: "Action sports", url: "https://rbmn-live.akamaized.net/hls/live/590964/BoRB-AT/master.m3u8" },
  { id: "fuel-tv", title: "FUEL TV", category: "Action sports", url: "https://amg01074-fueltv-fueltvemeaen-rakuten-b6j62.amagi.tv/hls/amagi_hls_data_rakutenAA-fueltvemeaen/CDN/master.m3u8" },
] as const;

export function freeSportsFeed(): SportsFeed {
  const events: SportsEvent[] = channels.map(channel => ({
    id: channel.id, title: channel.title, category: channel.category,
    league: "Free sports channel", startsAt: 0, endsAt: 0, channel: true,
    sources: [{ id: channel.id, label: "Live", language: "en", url: channel.url }],
  }));
  return { events, updatedAt: Date.now(), error: null };
}