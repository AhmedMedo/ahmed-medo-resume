import type { Track } from "./data/stations";

export interface Preview {
  trackName: string;
  artistName: string;
  previewUrl: string;
  trackViewUrl: string;
}

const PREVIEW_HOST = /^https:\/\/(?:[\w.-]+\.mzstatic\.com|audio-ssl\.itunes\.apple\.com)\//i;
const STORE_HOST = /^https:\/\/(?:music|itunes)\.apple\.com\//i;
const ALTERNATE_VERSION = /live at|remix|karaoke|instrumental/i;

const cache = new Map<Track, Preview>();

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

function findRecording(track: Track, results: Partial<Preview>[]): Preview | undefined {
  const matches = results.filter((item): item is Preview => {
    if (!item.trackName || !item.artistName || !item.previewUrl || !item.trackViewUrl) return false;
    const song = normalize(item.trackName.split(/[(\[]/)[0]);
    return (
      song === normalize(track.title) &&
      normalize(item.artistName) === normalize(track.artist) &&
      !ALTERNATE_VERSION.test(item.trackName) &&
      PREVIEW_HOST.test(item.previewUrl) &&
      STORE_HOST.test(item.trackViewUrl)
    );
  });
  return matches.find((item) => item.trackName === track.title) ?? matches[0];
}

async function search(url: string): Promise<{ results: Partial<Preview>[] }> {
  const controller = new AbortController();
  const deadline = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, { signal: controller.signal, credentials: "omit" });
    if (!response.ok) throw new Error("Catalog unavailable");
    return await response.json();
  } finally {
    clearTimeout(deadline);
  }
}

// The Search API also supports callbacks when a browser cannot use CORS. The
// script runs in a sandboxed frame, so it has no access to this page.
function searchWithCallback(url: string): Promise<{ results: Partial<Preview>[] }> {
  return new Promise((resolve, reject) => {
    const frame = document.createElement("iframe");
    const done = () => {
      clearTimeout(timeout);
      window.removeEventListener("message", receive);
      frame.remove();
    };
    const fail = () => {
      done();
      reject(new Error("No catalog response"));
    };
    const receive = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;
      if (event.data === "failed") return fail();
      if (!Array.isArray(event.data?.results)) return;
      done();
      resolve(event.data);
    };
    const timeout = setTimeout(fail, 4200);
    window.addEventListener("message", receive);
    frame.hidden = true;
    frame.setAttribute("sandbox", "allow-scripts");
    frame.srcdoc =
      '<script>function catalogResult(data){parent.postMessage(data,"*")}' +
      'function fail(){parent.postMessage("failed","*")}</script>' +
      `<script src="${url.replaceAll("&", "&amp;")}&amp;callback=catalogResult" onerror="fail()"></script>`;
    document.body.append(frame);
  });
}

/** Finds the track's 30-second preview. The audio is streamed by Apple, never saved. */
export async function findPreview(track: Track): Promise<Preview> {
  const cached = cache.get(track);
  if (cached) return cached;
  const params = new URLSearchParams({
    term: `${track.artist} ${track.title}`,
    media: "music",
    entity: "song",
    country: "US",
    limit: "20",
  });
  const url = `https://itunes.apple.com/search?${params}`;
  const data = await search(url).catch(() => searchWithCallback(url));
  const preview = findRecording(track, data.results);
  if (!preview) throw new Error("No exact match");
  cache.set(track, preview);
  return preview;
}
