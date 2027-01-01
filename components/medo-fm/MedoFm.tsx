"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { asset } from "@/lib/asset";
import { stations } from "@/lib/data/stations";
import { initialRadioState, RadioPlayer } from "@/lib/radio-player";
import { Intro } from "./Intro";
import { RadioFace } from "./RadioFace";
import { ResumePanel, type View } from "./ResumePanel";

// Controls that start, stop or change audio themselves.
const HANDLES_OWN_AUDIO =
  "#shutter,#sound,#quickPlay,#replay,#restart,#choose,#file,#forget,audio,a,#companies,#previous,#next,#dial,.flip";

const scrollBehavior = (): ScrollBehavior =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

export function MedoFm() {
  const [player] = useState(() => new RadioPlayer());
  const radio = useSyncExternalStore(player.subscribe, player.getState, () => initialRadioState);
  const [view, setView] = useState<View>("about");
  const [ready, setReady] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const click = useRef<HTMLAudioElement>(null);
  const readout = useRef<HTMLDivElement>(null);
  const restart = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  const { channel, introOpen } = radio;
  const station = stations[channel];

  // Child effects run first, so the intro waits for `ready` before playing.
  useEffect(() => {
    const detach = player.attach(audio.current!, click.current!);
    player.skipSeenIntro();
    setReady(true);
    return detach;
  }, [player]);

  useEffect(() => {
    shell.current!.inert = introOpen;
    // The inline script in app/layout.tsx hid the intro until now. Replay needs it visible.
    if (!introOpen) delete document.documentElement.dataset.intro;
    if (!introOpen && returnFocus.current) {
      returnFocus.current = false;
      restart.current?.focus({ preventScroll: true });
    }
  }, [introOpen]);

  const openView = useCallback((next: View) => {
    setView(next);
    readout.current?.focus({ preventScroll: true });
    if (matchMedia("(max-width: 910px)").matches) {
      document.querySelector(".tabbar")?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    }
  }, []);

  const tune = useCallback(
    (next: number, options?: { holdSong?: boolean }) => {
      player.tune(next, options);
      setView("experience");
    },
    [player],
  );

  const tuneAndRead = (next: number) => {
    player.tune(next);
    openView("experience");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (player.getState().introOpen) {
        if (event.key === "Escape") player.closeIntro();
        return;
      }
      const target = event.target as Element;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (target.closest("summary,audio,input,textarea,.tabbar")) return;
      const back = event.key === "ArrowUp" || event.key === "ArrowLeft";
      if (!back && event.key !== "ArrowDown" && event.key !== "ArrowRight") return;
      // Up and down scroll the résumé while it has focus.
      if (target.closest("#readout") && (event.key === "ArrowUp" || event.key === "ArrowDown")) return;
      event.preventDefault();
      tune(player.getState().channel + (back ? -1 : 1));
    };
    // A regular interaction can enable denied autoplay without an extra Play tap.
    const onClick = (event: MouseEvent) => {
      if (event.isTrusted && !(event.target as Element).closest(HANDLES_OWN_AUDIO)) player.unlock();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("click", onClick, true);
    };
  }, [player, tune]);

  const colors = {
    "--accent": station.accent,
    "--light": station.light,
    "--tilt": `${station.hue}deg`,
  } as CSSProperties;

  return (
    <div className="station" style={colors}>
      <div className="shell" ref={shell}>
        <RadioFace player={player} radio={radio} onTune={tune} onOpenView={openView} />
        <ResumePanel
          player={player}
          radio={radio}
          view={view}
          audioRef={audio}
          readoutRef={readout}
          restartRef={restart}
          onOpenView={openView}
          onTune={tuneAndRead}
          onBackToRadio={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
          onReplayIntro={() => {
            returnFocus.current = true;
            player.openIntro();
          }}
        />
      </div>
      <audio ref={click} preload="auto" src={asset("/audio/switch.wav")} />
      {introOpen && <Intro player={player} ready={ready} muted={radio.muted} blocked={radio.blocked} />}
    </div>
  );
}
