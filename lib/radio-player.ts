import { asset } from "./asset";
import { stations } from "./data/stations";
import { hasSeenIntro, markIntroSeen } from "./intro-seen";
import { findPreview, type Preview } from "./itunes";

const TUNING_SOUND = asset("/audio/tuning.wav");
const TAP_FOR_SIGNAL = "Tap to hear the radio signal.";

export interface RadioState {
  channel: number;
  /** Increases on every tune, including to the same channel. */
  tuneCount: number;
  introOpen: boolean;
  muted: boolean;
  /** The browser refused to start audio without a tap. */
  blocked: boolean;
  loading: boolean;
  playing: boolean;
  status: string;
  showPlayer: boolean;
  showAudio: boolean;
  storeUrl: string | null;
  /** Name of the visitor's own file for this channel. */
  localSong: string | null;
}

export const initialRadioState: RadioState = {
  channel: 0,
  tuneCount: 0,
  introOpen: true,
  // Silent until the visitor uses a sound control.
  muted: true,
  blocked: false,
  loading: false,
  playing: false,
  status: "",
  showPlayer: false,
  showAudio: false,
  storeUrl: null,
  localSong: null,
};

const isBlocked = (error: unknown) => (error as Error)?.name === "NotAllowedError";

/**
 * Owns the channel and everything audible. One <audio> element plays both the
 * tuning signal and the songs, because WebKit grants autoplay per element.
 */
export class RadioPlayer {
  private state = initialRadioState;
  private listeners = new Set<() => void>();
  private audio!: HTMLAudioElement;
  private click!: HTMLAudioElement;
  private files = new Map<number, { url: string; name: string }>();
  private firstPreview: Promise<Preview | null> | null = null;
  // Bumped to ignore the results of outdated async work.
  private songTicket = 0;
  private signalTicket = 0;
  // Whether songs follow the dial. Turning sound on starts that, and an
  // explicit pause stops it. A preview that merely finished does not.
  private musicOn = false;
  // The opening signal was refused and is still owed to the visitor.
  private pendingSignal = false;
  // The signal is playing outside the intro, with the song to follow.
  private playingSignal = false;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  getState = () => this.state;

  private set(patch: Partial<RadioState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  /** Connects the page's audio elements. Returns a cleanup function. */
  attach(audio: HTMLAudioElement, click: HTMLAudioElement) {
    this.audio = audio;
    this.click = click;
    const events = { playing: this.onPlaying, pause: this.onPause, ended: this.onEnded, error: this.onError };
    for (const [name, handler] of Object.entries(events)) audio.addEventListener(name, handler);
    return () => {
      for (const [name, handler] of Object.entries(events)) audio.removeEventListener(name, handler);
      this.signalTicket++;
      this.stop();
      this.files.forEach((file) => URL.revokeObjectURL(file.url));
      this.files.clear();
    };
  }

  // Intro

  /** Closes the intro before it starts if this browser has already shown it. */
  skipSeenIntro() {
    if (this.state.introOpen && hasSeenIntro()) this.set({ introOpen: false });
  }

  openIntro() {
    this.stop();
    this.silenceClick();
    this.musicOn = !this.state.muted;
    this.set({ introOpen: true });
  }

  playSignal() {
    const ticket = ++this.signalTicket;
    this.pendingSignal = false;
    this.set({ blocked: false });
    if (this.state.muted) return;
    this.audio.src = TUNING_SOUND;
    this.audio.play().catch((error) => {
      if (ticket !== this.signalTicket || this.state.muted || !isBlocked(error)) return;
      this.pendingSignal = true;
      this.set({ blocked: true });
    });
    // Look the song up early so it can start as soon as the intro ends.
    if (!this.files.has(this.state.channel) && !this.firstPreview) {
      this.firstPreview = findPreview(stations[this.state.channel].track).catch(() => null);
    }
  }

  closeIntro() {
    if (!this.state.introOpen) return;
    markIntroSeen();
    this.signalTicket++;
    this.stop();
    this.set({ introOpen: false });
    if (this.pendingSignal) this.set({ status: TAP_FOR_SIGNAL, showPlayer: true });
    else if (!this.state.muted && this.musicOn) this.playSong(this.firstPreview);
    this.firstPreview = null;
  }

  // Controls

  /** Changes channel, wrapping at both ends. `holdSong` waits for the dial's release. */
  tune(channel: number, { holdSong = false } = {}) {
    this.stop();
    const next = (channel + stations.length) % stations.length;
    this.set({
      channel: next,
      tuneCount: this.state.tuneCount + 1,
      localSong: this.files.get(next)?.name ?? null,
    });
    if (this.state.muted) return;
    if (!this.pendingSignal) {
      this.click.currentTime = 0;
      this.click.play().catch(() => {});
    }
    if (!holdSong) this.playSelected();
  }

  playSelected() {
    if (!this.state.muted && this.musicOn) this.playSong();
  }

  setMuted(muted: boolean) {
    this.musicOn = !muted;
    this.set({ muted, blocked: false });
    if (muted) {
      this.pendingSignal = false;
      this.silenceClick();
      this.stop();
    }
  }

  toggleSound() {
    if (this.state.muted || this.state.blocked) this.playSong();
    else this.setMuted(true);
  }

  togglePlay() {
    if (this.state.loading) {
      this.pendingSignal = false;
      this.musicOn = false;
      this.stop();
    } else if (!this.audio.paused) {
      this.musicOn = false;
      this.audio.pause();
    } else {
      this.playSong();
    }
  }

  /** Lets any ordinary click start audio the visitor asked for but the browser blocked. */
  unlock() {
    const { blocked, muted, introOpen } = this.state;
    if (blocked && !muted && !introOpen) this.playSong();
  }

  useFile(file: File) {
    const { channel } = this.state;
    this.stop();
    this.revokeFile(channel);
    this.files.set(channel, { url: URL.createObjectURL(file), name: file.name });
    this.set({ localSong: file.name });
    this.playSong();
  }

  forgetFile() {
    this.stop();
    this.revokeFile(this.state.channel);
    this.set({ localSong: null });
  }

  // Playback

  private revokeFile(channel: number) {
    const file = this.files.get(channel);
    if (file) URL.revokeObjectURL(file.url);
    this.files.delete(channel);
  }

  private silenceClick() {
    this.click.pause();
    this.click.currentTime = 0;
  }

  private stop() {
    this.songTicket++;
    this.playingSignal = false;
    this.audio.pause();
    this.audio.removeAttribute("src");
    this.audio.load();
    this.set({ loading: false, playing: false, showPlayer: false, showAudio: false, storeUrl: null, status: "" });
  }

  private async playSong(prepared?: Promise<Preview | null> | null) {
    const ticket = ++this.songTicket;
    const { channel } = this.state;
    this.musicOn = true;
    this.set({ loading: true, blocked: false, muted: false });

    // If the opening sound was denied, play it on the first gesture before the
    // song. This still works when the catalog is slow or unavailable.
    if (this.pendingSignal) return this.playOwedSignal(ticket);

    if (!this.audio.hasAttribute("src") || this.audio.error) {
      const file = this.files.get(channel);
      this.set({ showAudio: false });
      if (file) {
        this.audio.src = file.url;
        this.set({ storeUrl: null });
      } else {
        this.set({ status: "Finding the Apple Music preview…", showPlayer: true });
        const { track } = stations[channel];
        const preview = await (prepared ?? findPreview(track).catch(() => null));
        if (ticket !== this.songTicket) return;
        if (!preview) {
          this.set({
            loading: false,
            status: "Preview unavailable here. Choose a local song to play it in this tab.",
          });
          return;
        }
        this.audio.src = preview.previewUrl;
        this.set({ storeUrl: preview.trackViewUrl });
      }
    }

    this.set({ showAudio: true, showPlayer: true, status: "Loading audio…" });
    try {
      await this.audio.play();
    } catch (error) {
      if (ticket !== this.songTicket || (error as Error).name === "AbortError") return;
      if (isBlocked(error)) this.set({ loading: false, blocked: true, status: "Tap to enable sound." });
      else this.fail();
    }
  }

  private async playOwedSignal(ticket: number) {
    this.playingSignal = true;
    this.set({ status: "Tuning in to Medo FM…", showPlayer: true });
    this.audio.src = TUNING_SOUND;
    try {
      await this.audio.play();
    } catch (error) {
      if (ticket !== this.songTicket) return;
      this.playingSignal = false;
      if (isBlocked(error)) {
        this.set({ loading: false, blocked: true, status: TAP_FOR_SIGNAL });
      } else {
        this.pendingSignal = false;
        this.stop();
        this.playSong();
      }
    }
  }

  private fail() {
    this.set({
      loading: false,
      playing: false,
      showAudio: false,
      status: "Can’t load this audio. Retry or choose a local MP3 for this channel.",
    });
  }

  private onPlaying = () => {
    if (this.state.introOpen || this.state.muted || this.audio.paused) return;
    if (this.playingSignal) {
      this.pendingSignal = false;
      return;
    }
    this.musicOn = true;
    this.set({
      blocked: false,
      loading: false,
      playing: true,
      status: this.state.localSong ? "Playing from this device" : "Song preview provided by iTunes",
    });
  };

  private onPause = () => {
    const { introOpen, loading } = this.state;
    if (introOpen || loading || !this.audio.hasAttribute("src") || this.audio.error || !this.audio.paused) return;
    if (!this.audio.ended) this.musicOn = false;
    this.set({ playing: false, status: this.audio.ended ? "Finished" : "Paused" });
  };

  private onEnded = () => {
    if (this.state.introOpen || !this.audio.ended) return;
    if (this.playingSignal) {
      this.stop();
      this.playSelected();
      return;
    }
    this.set({ playing: false, status: "Finished" });
  };

  private onError = () => {
    if (!this.state.introOpen && this.audio.hasAttribute("src") && this.audio.error) this.fail();
  };
}
