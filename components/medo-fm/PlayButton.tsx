import type { RadioPlayer, RadioState } from "@/lib/radio-player";
import { stations } from "@/lib/data/stations";

interface PlayButtonProps {
  id: "quickPlay" | "replay";
  player: RadioPlayer;
  radio: RadioState;
  /** Shorter label for the button on the radio face. */
  compact?: boolean;
}

export function PlayButton({ id, player, radio, compact }: PlayButtonProps) {
  const { channel, loading, playing, blocked, localSong } = radio;
  const label = loading
    ? "Cancel"
    : playing
      ? "Pause"
      : blocked
        ? "Listen"
        : localSong
          ? "Play song"
          : "Play preview";

  return (
    <button
      id={id}
      type="button"
      className={loading ? "loading" : playing ? "playing" : undefined}
      aria-label={`${label} · ${localSong ?? stations[channel].track.title}`}
      onClick={() => player.togglePlay()}
    >
      <i aria-hidden="true" />
      <span>{compact && label === "Play preview" ? "Preview" : label}</span>
    </button>
  );
}
