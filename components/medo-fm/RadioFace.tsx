import Image from "next/image";
import { useEffect, useRef } from "react";
import artwork from "@/assets/radio.webp";
import { asset } from "@/lib/asset";
import { profile } from "@/lib/data/resume";
import { stations } from "@/lib/data/stations";
import type { RadioPlayer, RadioState } from "@/lib/radio-player";
import { Dial } from "./Dial";
import { PlayButton } from "./PlayButton";
import type { View } from "./ResumePanel";

// Positions of the company rows printed on the artwork, in percent.
const ROW_HEIGHT = 3.32;
const ROWS_TOP = 74.22;
const POINTER_TOP = 75.18;
// Positions of the stations on the display's frequency scale.
const SCALE_START = 4.6;
const SCALE_STEP = 22.68;

interface RadioFaceProps {
  player: RadioPlayer;
  radio: RadioState;
  onTune: (channel: number, options?: { holdSong?: boolean }) => void;
  onOpenView: (view: View) => void;
}

/** The radio itself: one piece of artwork with live controls laid over it. */
export function RadioFace({ player, radio, onTune, onOpenView }: RadioFaceProps) {
  const { channel, tuneCount, muted, blocked } = radio;
  const station = stations[channel];
  const dates = `${station.startDate} — ${station.endDate}`;
  const soundOn = !muted && !blocked;
  const glass = useRef<HTMLDivElement>(null);

  // Restart the light sweep without remounting, so the color still fades.
  useEffect(() => {
    const element = glass.current!;
    element.classList.remove("on");
    void element.offsetWidth;
    element.classList.add("on");
  }, [tuneCount]);

  return (
    <main id="radio">
      <h1 className="sr-only">
        {profile.name}, {profile.title}
      </h1>
      <Image src={artwork} alt="" priority unoptimized draggable={false} />
      <span className="plate" id="plateTitle" aria-hidden="true">
        {profile.title}
      </span>
      <span className="plate" id="plateTagline">
        {profile.tagline}
      </span>
      <div aria-hidden="true" id="glass" ref={glass}>
        <svg viewBox="20 423 901 533" preserveAspectRatio="none">
          <path
            pathLength="100"
            d="M484 869L531 788 628 786 596 861 484 869 M563 720L631 582 752 566 807 717 718 720 687 635 636 718Z M616 570L702 436 769 561 617 570"
          />
          <path
            pathLength="100"
            d="M485 866L536 791 629 787 M582 760 C650 802 705 721 776 750 M757 788L822 787 866 852 772 860 733 791 M807 715L751 567 697 511 716 453"
          />
          <path
            pathLength="100"
            d="M615 570L702 436 766 560 M638 584L569 716 634 717 672 632 697 631 734 711 M586 755C690 790 700 724 779 749"
          />
        </svg>
      </div>

      <button
        id="sound"
        type="button"
        title="Toggle radio sound"
        aria-pressed={soundOn}
        aria-label={soundOn ? "Mute radio sound" : "Enable radio sound"}
        onClick={() => player.toggleSound()}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 9H7L12 5V19L7 15H3Z" />
          <path className="curves" d="M16 8Q20 12 16 16M19 5Q25 12 19 19" />
          <path className="cross" d="M16 10L21 15M21 10L16 15" />
        </svg>
        <span>{blocked ? "Listen" : muted ? "Off" : "On"}</span>
      </button>
      <button
        id="menu"
        type="button"
        aria-label="About and contact"
        title="About and contact"
        onClick={() => onOpenView("about")}
      />

      <button
        id="display"
        type="button"
        aria-live="polite"
        title="Read about this role"
        aria-label={`Read about ${station.company}, ${dates}, ${station.project}, ${station.tech}`}
        onClick={() => onOpenView("experience")}
      >
        <span id="number">
          CH 0{channel + 1} / 0{stations.length}
        </span>
        <span id="employer" style={{ fontSize: station.nameSize }}>
          {station.company}
        </span>
        <span id="role">{station.title}</span>
        <span id="dates">{dates}</span>
        <span id="project">{station.project}</span>
        <span id="tech">{station.tech}</span>
        <span id="details">
          View role{" "}
          <svg width=".85em" height=".85em" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 14L14 2M3 2H14V13" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        </span>
        <i id="needle" style={{ left: `${SCALE_START + SCALE_STEP * channel}%` }} />
      </button>

      <a id="mail" href={`mailto:${profile.email}`} aria-label="Email Ahmed" />
      <a id="cv" href={asset(profile.cvUrl)} download={profile.cvFileName} aria-label="Download CV" />

      <nav id="companies" aria-label="Experience">
        {stations.map(({ company }, index) => (
          <button
            key={company}
            type="button"
            aria-label={company}
            aria-pressed={index === channel}
            style={{ top: `${ROWS_TOP + ROW_HEIGHT * index}%` }}
            onClick={() => onTune(index)}
          />
        ))}
      </nav>
      <div id="pointer" style={{ top: `${POINTER_TOP + ROW_HEIGHT * channel}%` }} />
      <Dial player={player} channel={channel} onTune={onTune} />
      <button
        id="previous"
        type="button"
        aria-label="Previous employer"
        title="Previous role"
        onClick={() => onTune(channel - 1)}
      />
      <button
        id="next"
        type="button"
        aria-label="Next employer"
        title="Next role"
        onClick={() => onTune(channel + 1)}
      />

      <PlayButton id="quickPlay" player={player} radio={radio} compact />
      <a id="linkedin" href={profile.linkedinUrl} target="_blank" rel="noopener" aria-label="LinkedIn" />
      <a id="github" href={profile.githubUrl} target="_blank" rel="noopener" aria-label="GitHub" />
    </main>
  );
}
