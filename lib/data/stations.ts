import { experience, type ExperienceEntry } from "./resume";

export interface Track {
  title: string;
  artist: string;
}

interface StationPreset {
  /** Short copy for the radio display, where space is tight. */
  project: string;
  tech: string;
  /** Font size for a name too wide for the display at the default size. */
  nameSize?: string;
  track: Track;
  accent: string;
  light: string;
  /** Degrees to rotate the orange artwork's hue. */
  hue: number;
}

export type Station = ExperienceEntry & StationPreset;

// Keyed by `company` in resume.ts. The company names are also part of the radio
// artwork (assets/radio.webp), so adding or renaming one needs new artwork.
const presets: Record<string, StationPreset> = {
  "Baltic Exchange": {
    project: "Baltic Data Platform",
    tech: "Python · FastAPI · React",
    track: { title: "Wellerman", artist: "Nathan Evans" },
    accent: "#ff882e",
    light: "#ffab62",
    hue: 0,
  },
  XM: {
    project: "Promotions Engine",
    tech: "Symfony · React · AWS",
    track: { title: "Money, Money, Money", artist: "ABBA" },
    accent: "#4acfff",
    light: "#76deff",
    hue: 174,
  },
  Sulfah: {
    project: "Microfinance Portal",
    tech: "Laravel · Vue.js · OAuth2",
    track: { title: "Count on Me", artist: "Bruno Mars" },
    accent: "#3ed6ac",
    light: "#76f5cb",
    hue: 119,
  },
  Pentavalue: {
    project: "MEDawi & ServU",
    tech: "Symfony · Firebase",
    track: { title: "Fix You", artist: "Coldplay" },
    accent: "#dc96ff",
    light: "#e4b2ff",
    hue: 255,
  },
  "Fekra Computers": {
    project: "Khabar News Platform",
    tech: "PHP · Laravel · MySQL",
    nameSize: "5.4cqw",
    track: { title: "Video Killed the Radio Star", artist: "The Buggles" },
    accent: "#ffd358",
    light: "#ffe596",
    hue: 30,
  },
};

export const stations: Station[] = experience.map((entry) => {
  const preset = presets[entry.company];
  if (!preset) throw new Error(`No radio station preset for "${entry.company}"`);
  return { ...entry, ...preset };
});
