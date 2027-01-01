import { useEffect, useRef, useState } from "react";
import type { RadioPlayer } from "@/lib/radio-player";

const TUNING_MS = 1480;
const LOCKED_MS = 420;
const FADE_MS = 230;
const SNOW_FRAME_MS = 65;

interface IntroProps {
  player: RadioPlayer;
  /** The audio elements are connected. */
  ready: boolean;
  muted: boolean;
  blocked: boolean;
}

export function Intro({ player, ready, muted, blocked }: IntroProps) {
  // Each run replays the tuning sequence. 0 means it hasn't started.
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState<"tuning" | "locked" | "fading">("tuning");
  const snow = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ready) return;
    const start = () => {
      player.playSignal();
      setRun((current) => current + 1);
    };
    if (!document.hidden) {
      start();
      return;
    }
    // Don't use up the signal while the page is opening in a background tab.
    const onVisible = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", onVisible);
      start();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [player, ready]);

  // The sequence must finish even when autoplay is denied or the network is slow.
  useEffect(() => {
    if (!run) return;
    setPhase("tuning");
    const timers = [
      setTimeout(() => setPhase("locked"), TUNING_MS),
      setTimeout(() => setPhase("fading"), TUNING_MS + LOCKED_MS),
      setTimeout(() => player.closeIntro(), TUNING_MS + LOCKED_MS + FADE_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [player, run]);

  useEffect(() => {
    const canvas = snow.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.width = Math.min(680, Math.ceil(innerWidth * 0.54));
    canvas.height = Math.min(540, Math.ceil(innerHeight * 0.54));
    const noise = context.createImageData(canvas.width, canvas.height);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = -Infinity;
    let frame = 0;
    const draw = (now: number) => {
      if (now - last > SNOW_FRAME_MS) {
        for (let i = 0; i < noise.data.length; i += 4) {
          const value = 90 + Math.random() * 165;
          noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = value;
          noise.data[i + 3] = 255;
        }
        context.putImageData(noise, 0, 0);
        last = now;
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Runs inside the tap itself, which is what lets the browser play sound.
  const replayWithSound = () => {
    player.setMuted(false);
    player.playSignal();
    setRun((current) => current + 1);
  };

  return (
    <div
      id="shutter"
      className={run ? "active" : undefined}
      style={{ opacity: phase === "fading" ? 0 : 1 }}
      onClick={(event) => {
        if (blocked && !(event.target as Element).closest("button")) replayWithSound();
      }}
    >
      <canvas id="snow" ref={snow} aria-hidden="true" />
      <div className="id">
        <small>AHMED ALAA &nbsp; / &nbsp; ON AIR</small>
        <p role="status">{phase === "tuning" ? "Tuning in to Medo FM…" : "Signal locked."}</p>
        <div className="scale" key={run} />
        <div className="actions">
          <button
            id="hear"
            type="button"
            onClick={() => (muted || blocked ? replayWithSound() : player.setMuted(true))}
          >
            {muted ? "Turn sound on" : blocked ? "Tap for sound" : "Mute"}
          </button>
          <button
            id="skip"
            type="button"
            onClick={() => {
              if (blocked) player.setMuted(true);
              player.closeIntro();
            }}
          >
            {blocked ? "Stay muted" : "Skip intro"}
          </button>
        </div>
      </div>
    </div>
  );
}
