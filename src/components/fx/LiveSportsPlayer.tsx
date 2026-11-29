import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LiveSportsPlayer({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<"loading" | "playing" | "error">("loading");
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let active = true;
    let destroy: (() => void) | undefined;
    setState("loading");
    const timer = setTimeout(() => { if (active) setState("error"); }, 25_000);
    const playing = () => { if (active) { clearTimeout(timer); setState("playing"); } };
    const fail = () => { if (active) { clearTimeout(timer); setState("error"); } };
    const play = () => { if (active) void video.play().catch(() => { /* Native controls allow unmuted playback. */ }); };
    video.addEventListener("playing", playing);
    video.addEventListener("error", fail);
    video.addEventListener("loadedmetadata", play);
    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      play();
    } else {
      void import("hls.js").then(({ default: Hls }) => {
        if (!active) return;
        if (!Hls.isSupported()) { fail(); return; }
        const hls = new Hls({ maxBufferLength: 20, capLevelToPlayerSize: true });
        destroy = () => hls.destroy();
        let networkRetry = false;
        let mediaRetry = false;
        hls.on(Hls.Events.MANIFEST_PARSED, play);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (!active || !data.fatal) return;
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR && !networkRetry) { networkRetry = true; hls.startLoad(); }
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !mediaRetry) { mediaRetry = true; hls.recoverMediaError(); }
          else { hls.destroy(); fail(); }
        });
        hls.loadSource(src);
        hls.attachMedia(video);
      }).catch(fail);
    }
    return () => {
      active = false; clearTimeout(timer); destroy?.();
      video.removeEventListener("playing", playing);
      video.removeEventListener("error", fail);
      video.removeEventListener("loadedmetadata", play);
      video.pause(); video.removeAttribute("src"); video.load();
    };
  }, [src, attempt]);
  return <div data-player-wrapper className="relative aspect-video w-full overflow-hidden rounded-lg bg-background ring-1 ring-border">
    <video ref={ref} aria-label={title} className="size-full" controls autoPlay muted playsInline />
    {state === "loading" && <p role="status" className="pointer-events-none absolute inset-x-0 top-4 text-center text-sm text-foreground">Connecting to live channel…</p>}
    {state === "error" && <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background p-5 text-center"><p>This channel couldn’t start. It may be unavailable in your region.</p><Button variant="outline" onClick={() => setAttempt(value => value + 1)}><RefreshCw />Try again</Button></div>}
  </div>;
}