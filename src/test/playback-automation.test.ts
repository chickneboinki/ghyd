import { describe, expect, it, vi } from "vitest";
import { computeNextEpisode, matchSkipButton, tryAutoSkipInDocument } from "@/lib/playback-automation";

describe("playback-automation", () => {
  it("matches skip intro and skip outro labels", () => {
    expect(matchSkipButton("Skip Intro")).toBe("intro");
    expect(matchSkipButton("Skip OP")).toBe("intro");
    expect(matchSkipButton("Skip Outro")).toBe("outro");
    expect(matchSkipButton("Skip Ending")).toBe("outro");
    expect(matchSkipButton("Play")).toBeNull();
  });

  it("auto-clicks matching skip buttons only when enabled", () => {
    const btn = document.createElement("button");
    btn.textContent = "Skip Intro";
    const onClick = vi.fn();
    btn.addEventListener("click", onClick);
    document.body.appendChild(btn);

    expect(tryAutoSkipInDocument(document, { autoSkipIntro: false, autoSkipOutro: true, autoNextEpisode: false })).toBeNull();
    expect(onClick).not.toHaveBeenCalled();

    expect(tryAutoSkipInDocument(document, { autoSkipIntro: true, autoSkipOutro: false, autoNextEpisode: false })).toBe("intro");
    expect(onClick).toHaveBeenCalledTimes(1);

    btn.remove();
  });

  it("computes next episode within season and across seasons", () => {
    const seasons = [
      { season_number: 1, episode_count: 10 },
      { season_number: 2, episode_count: 8 },
    ];
    expect(computeNextEpisode(seasons, 1, 3, 10)).toEqual({ s: 1, e: 4 });
    expect(computeNextEpisode(seasons, 1, 10, 10)).toEqual({ s: 2, e: 1 });
    expect(computeNextEpisode(seasons, 2, 8, 8)).toBeNull();
  });
});