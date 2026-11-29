// Sports embeds refuse sandboxed or relayed players, so they load directly.
// The URL is limited to the validated provider embed by parseSportsFeed.
export function LiveSportsPlayer({ src, title }: { src: string; title: string }) {
  return <div data-player-wrapper className="relative aspect-video w-full overflow-hidden rounded-lg bg-background ring-1 ring-border">
    <iframe src={src} title={title} className="size-full border-0" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowFullScreen />
  </div>;
}
