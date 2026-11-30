type Season = { season_number: number; episode_count?: number };

export function absoluteAnimeEpisode(seasons: Season[], season: number, episode: number): number | null {
  const previous = seasons.filter(item => item.season_number > 0 && item.season_number < season);
  if (season > 1 && previous.length === 0) return null;
  if (previous.some(item => !item.episode_count || item.episode_count < 0)) return null;
  return previous.reduce((total, item) => total + (item.episode_count ?? 0), episode);
}

// TMDB seasons can be a single continuous AniList series or separate sequels.
// Walk only TV/ONA sequels when the absolute episode exceeds that series.
export async function resolveAnimePlayback(id: number, absoluteEpisode: number): Promise<{ id: number; episode: number } | null> {
  const seen = new Set<number>();
  let episode = absoluteEpisode;
  for (let step = 0; step < 12 && !seen.has(id); step++) {
    seen.add(id);
    const response = await fetch("https://graphql.anilist.co", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "query($id:Int){Media(id:$id,type:ANIME){id episodes relations{edges{relationType node{id format}}}}}", variables: { id } }),
    });
    if (!response.ok) throw new Error("Anime episode lookup unavailable.");
    const media = (await response.json())?.data?.Media;
    if (!media || media.id !== id) return null;
    const count = Number(media.episodes);
    if (!Number.isFinite(count) || count <= 0 || episode <= count) return { id, episode };
    const sequel = media.relations?.edges?.find((edge: { relationType?: string; node?: { id?: number; format?: string } }) =>
      edge.relationType === "SEQUEL" && ["TV", "ONA"].includes(edge.node?.format ?? ""));
    if (!Number.isInteger(sequel?.node?.id) || sequel.node.id <= 0) return null;
    episode -= count;
    id = sequel.node.id;
  }
  return null;
}