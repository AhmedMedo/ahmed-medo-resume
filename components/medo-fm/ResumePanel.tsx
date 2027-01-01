import { useEffect, useRef, type RefObject } from "react";
import { asset } from "@/lib/asset";
import { profile } from "@/lib/data/resume";
import { stations } from "@/lib/data/stations";
import type { RadioPlayer, RadioState } from "@/lib/radio-player";
import { AskView } from "./AskView";
import { PlayButton } from "./PlayButton";
import { AboutView, ExperienceView, ProjectsView, SkillsView } from "./views";

const VIEWS = {
  about: "About",
  experience: "Experience",
  skills: "Skills",
  projects: "Projects",
  ask: "Ask",
} as const;

export type View = keyof typeof VIEWS;

// The chat needs a server, so the static GitHub Pages build leaves it out.
const CHAT_ENABLED = process.env.NEXT_PUBLIC_CHAT_ENABLED === "true";
const TABS = (Object.keys(VIEWS) as View[]).filter((name) => name !== "ask" || CHAT_ENABLED);

interface ResumePanelProps {
  player: RadioPlayer;
  radio: RadioState;
  view: View;
  audioRef: RefObject<HTMLAudioElement>;
  readoutRef: RefObject<HTMLDivElement>;
  restartRef: RefObject<HTMLButtonElement>;
  onOpenView: (view: View) => void;
  onTune: (channel: number) => void;
  onBackToRadio: () => void;
  onReplayIntro: () => void;
}

export function ResumePanel({
  player,
  radio,
  view,
  audioRef,
  readoutRef,
  restartRef,
  onOpenView,
  onTune,
  onBackToRadio,
  onReplayIntro,
}: ResumePanelProps) {
  const { channel, tuneCount, localSong } = radio;
  const { track } = stations[channel];
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    readoutRef.current!.scrollTop = 0;
  }, [readoutRef, view, tuneCount]);

  return (
    <section className="rack" aria-label="Résumé">
      <header className="mast">
        <strong className="brand">
          Medo <b>FM</b>
        </strong>
        <PlayButton id="replay" player={player} radio={radio} />
      </header>

      {/* A silent visitor gets the space for the résumé instead. */}
      {!radio.muted && (
        <div className="radioStrip">
          <div aria-live="polite">
            <strong>
              0{channel + 1} / {localSong ? "Local song" : track.title}
            </strong>
            <span id="artist">{localSong ?? track.artist}</span>
          </div>
          <div className="tools">
            <button
              id="choose"
              type="button"
              title="Pick a file to play from this device. It is never uploaded."
              onClick={() => fileInput.current!.click()}
            >
              {localSong ? "Change file" : "Use local song"}
            </button>
            {localSong && (
              <button id="forget" type="button" onClick={() => player.forgetFile()}>
                Remove
              </button>
            )}
            <input
              id="file"
              ref={fileInput}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav"
              aria-label="Local song"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) player.useFile(file);
                event.target.value = "";
              }}
            />
          </div>
        </div>
      )}

      <div id="player" hidden={!radio.showPlayer}>
        <div className="feedback">
          <span role="status">{radio.status}</span>
          {radio.storeUrl && (
            <a id="store" href={radio.storeUrl} target="_blank" rel="noopener">
              Listen on Apple Music
            </a>
          )}
        </div>
        <audio
          id="songAudio"
          ref={audioRef}
          controls
          preload="none"
          controlsList="nodownload"
          hidden={!radio.showAudio}
        />
      </div>

      <nav className="tabbar" aria-label="Résumé sections">
        {TABS.map((name) => (
          <button key={name} type="button" aria-pressed={name === view} onClick={() => onOpenView(name)}>
            {VIEWS[name]}
          </button>
        ))}
      </nav>

      {/* Every view stays in the page, so search engines can read the whole résumé. */}
      <div tabIndex={0} id="readout" ref={readoutRef} role="region" aria-label="Résumé details">
        <div hidden={view !== "about"}>
          <AboutView
            onExplore={() => onOpenView("experience")}
            onReadCaseStudies={() => onOpenView("projects")}
          />
        </div>
        {stations.map((station, index) => (
          <div key={station.company} hidden={view !== "experience" || index !== channel}>
            <ExperienceView index={index} onTune={onTune} />
          </div>
        ))}
        <div hidden={view !== "skills"}>
          <SkillsView />
        </div>
        <div hidden={view !== "projects"}>
          <ProjectsView />
        </div>
        {CHAT_ENABLED && (
          <div hidden={view !== "ask"}>
            <AskView />
          </div>
        )}
        <div className="flip">
          <button type="button" onClick={onBackToRadio}>
            ↑ Back to the radio
          </button>
        </div>
      </div>

      <footer className="bottom">
        <a href={`mailto:${profile.email}`}>Email Ahmed</a>
        <a href={asset(profile.cvUrl)} download={profile.cvFileName}>
          Download CV
        </a>
        <button id="restart" ref={restartRef} type="button" onClick={onReplayIntro}>
          Replay intro
        </button>
      </footer>
    </section>
  );
}
