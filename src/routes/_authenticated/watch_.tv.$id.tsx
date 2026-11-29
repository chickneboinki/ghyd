import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { tmdb } from "@/lib/tmdb.functions";
import { computeNextEpisode } from "@/lib/playback-automation";
import { WatchView } from "@/components/fx/WatchView";

export const Route = createFileRoute("/_authenticated/watch_/tv/$id")({
  validateSearch: (s: Record<string, unknown>) => ({ s: Number(s["s"]) || 1, e: Number(s["e"]) || 1 }),
  head: () => ({ meta: [{ title: "Watch Series — BirchOS TV" }, { name: "description", content: "Stream TV episodes in HD on BirchOS TV." }, { property: "og:title", content: "Watch Series — BirchOS TV" }, { property: "og:description", content: "Stream TV episodes in HD on BirchOS TV." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: WatchTv,
});

function WatchTv() {
  const { id } = Route.useParams();
  const { s, e } = Route.useSearch();
  const navigate = useNavigate();
  const show = useQuery({ queryKey: ["detail", "tv", id], queryFn: () => tmdb({ data: { path: `/tv/${id}`, params: { append_to_response: "credits,videos,recommendations" } } }) });
  const season = useQuery({ queryKey: ["season", id, s], queryFn: () => tmdb({ data: { path: `/tv/${id}/season/${s}` } }) });
  const seasons = (show.data?.seasons ?? []).filter((x: any) => x.season_number > 0);
  const nextEpisode = computeNextEpisode(seasons, s, e, season.data?.episodes?.length);
  return (
    <WatchView id={id} type="tv" s={s} e={e} sub={`S${s} · E${e}`} nextEpisode={nextEpisode} src={`https://framextv.cc/embed/tv/${id}/${s}/${e}?season=${s}&episode=${e}&autoplay=1`}>
        {seasons.length > 0 && (
          <div className="mt-8 flex items-center gap-3">
            <label htmlFor="season-select" className="text-sm font-semibold text-muted-foreground">Season</label>
            <select
              id="season-select"
              value={s}
              onChange={ev => navigate({ to: "/watch/tv/$id", params: { id }, search: { s: Number(ev.target.value), e: 1 } })}
              className="h-10 min-w-44 rounded-full border border-border bg-secondary px-4 pr-8 text-sm font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {seasons.map((x: any) => (
                <option key={x.id} value={x.season_number} className="bg-background text-foreground">
                  {x.name || `Season ${x.season_number}`}{x.episode_count ? ` (${x.episode_count} eps)` : ""}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
          {(season.data?.episodes ?? []).map((ep: any) => (
            <Link key={ep.id} to="/watch/tv/$id" params={{ id }} search={{ s, e: ep.episode_number }} className={`flex gap-3 p-2 rounded-2xl ${ep.episode_number === e ? "bg-secondary" : "hover:bg-secondary/60"}`}>
              <div className="w-32 aspect-video rounded-xl overflow-hidden bg-muted shrink-0">{ep.still_path && <img src={`https://image.tmdb.org/t/p/w300${ep.still_path}`} alt="" className="w-full h-full object-cover" loading="lazy" />}</div>
              <div className="min-w-0"><p className="text-sm font-semibold truncate">{ep.episode_number}. {ep.name}</p><p className="text-xs text-muted-foreground line-clamp-2">{ep.overview}</p></div>
            </Link>
          ))}
        </div>
    </WatchView>
  );
}
