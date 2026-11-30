export type PlaybackAutoPrefs = {
  autoSkipIntro: boolean;
  autoSkipOutro: boolean;
  autoNextEpisode: boolean;
};

const STORAGE_KEY = "birchos_playback_auto";
const DEFAULT_PREFS: PlaybackAutoPrefs = {
  autoSkipIntro: false,
  autoSkipOutro: false,
  autoNextEpisode: false,
};

export function getPlaybackAutoPrefs(): PlaybackAutoPrefs {
  if (typeof window === "undefined") return { ...DEFAULT_PREFS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<PlaybackAutoPrefs>;
    return {
      autoSkipIntro: Boolean(parsed.autoSkipIntro),
      autoSkipOutro: Boolean(parsed.autoSkipOutro),
      autoNextEpisode: Boolean(parsed.autoNextEpisode),
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function setPlaybackAutoPrefs(patch: Partial<PlaybackAutoPrefs>): PlaybackAutoPrefs {
  const next = { ...getPlaybackAutoPrefs(), ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch { /* ignore */ }
  return next;
}

const INTRO_RE = /\bskip\s*(intro|opening|op|recap)\b/i;
const OUTRO_RE = /\bskip\s*(outro|ending|ed|credits)\b/i;

export function matchSkipButton(label: string): "intro" | "outro" | null {
  const text = label.trim();
  if (!text || text.length > 48) return null;
  if (INTRO_RE.test(text)) return "intro";
  if (OUTRO_RE.test(text)) return "outro";
  return null;
}

const clickedAt = new WeakMap<Element, number>();

export function tryAutoSkipInDocument(doc: Document | null, prefs: PlaybackAutoPrefs): "intro" | "outro" | null {
  if (!doc || (!prefs.autoSkipIntro && !prefs.autoSkipOutro)) return null;
  const now = Date.now();
  const candidates = doc.querySelectorAll<HTMLElement>(
    'button, [role="button"], a, div[class*="skip" i], span[class*="skip" i]'
  );
  for (const el of candidates) {
    const last = clickedAt.get(el) ?? 0;
    if (now - last < 4000) continue;
    const label = el.textContent || el.getAttribute("aria-label") || el.getAttribute("title") || "";
    const kind = matchSkipButton(label);
    if (!kind) continue;
    if (kind === "intro" && !prefs.autoSkipIntro) continue;
    if (kind === "outro" && !prefs.autoSkipOutro) continue;
    const style = doc.defaultView?.getComputedStyle?.(el);
    if (style && (style.display === "none" || style.visibility === "hidden" || style.opacity === "0")) continue;
    // Never synthesize a provider click: its handler can open an ad or replace
    // the player, especially in Silk. Only seek to an explicit skip timestamp.
    const raw = el.getAttribute("data-skip-to") ?? el.getAttribute("data-end") ??
      el.getAttribute("onclick")?.match(/(?:\.seek\(|currentTime\s*=\s*)(\d+(?:\.\d+)?)/)?.[1];
    const target = raw == null ? NaN : Number(raw);
    const video = doc.querySelector<HTMLVideoElement>("video");
    if (!video || !Number.isFinite(target) || target <= video.currentTime ||
        !Number.isFinite(video.duration) || target > video.duration) continue;
    clickedAt.set(el, now);
    video.currentTime = target;
    return kind;
  }
  return null;
}

export function computeNextEpisode(
  seasons: Array<{ season_number: number; episode_count?: number }>,
  currentSeason: number,
  currentEpisode: number,
  currentSeasonEpisodeCount?: number,
): { s: number; e: number } | null {
  const seasonInfo = seasons.find(x => x.season_number === currentSeason);
  const total = currentSeasonEpisodeCount && currentSeasonEpisodeCount > 0
    ? currentSeasonEpisodeCount : seasonInfo?.episode_count ?? 0;
  // Missing metadata is not proof that this season has ended.
  if (total <= 0 || currentEpisode > total) return null;
  if (total > 0 && currentEpisode < total) {
    return { s: currentSeason, e: currentEpisode + 1 };
  }
  const nextSeason = seasons
    .filter(x => x.season_number > currentSeason && (x.episode_count ?? 0) > 0)
    .sort((a, b) => a.season_number - b.season_number)[0];
  if (nextSeason) {
    return { s: nextSeason.season_number, e: 1 };
  }
  return null;
}