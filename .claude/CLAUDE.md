# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint    # next lint (next/core-web-vitals)
npx tsc --noEmit
npm run build   # only when asked
```

There is no test suite. Verify changes with lint, `tsc`, and by operating the radio in a browser.

Don't run `npm run build` while `npm run dev` is running: both write to `.next`.

## Branches

`medo-fm` holds the Medo FM radio. `main` holds the earlier "classic" portfolio, which shares no components with it. Don't merge or deploy without Ahmed's approval. Each branch has its own dependencies, so run `npm install` after switching.

## Architecture

Single-page interactive résumé (Next.js 14 App Router, TypeScript, plain CSS). `app/page.tsx` renders `components/medo-fm/MedoFm.tsx`.

- `lib/data/resume.ts` is the source of truth for résumé content. `lib/data/stations.ts` adds each employer's display text, song and colors, keyed by company name.
- `lib/radio-player.ts` owns the channel, intro and audio state outside React. Components read it with `useSyncExternalStore`. It uses one `<audio>` element for the tuning signal and songs because WebKit grants autoplay per element. Calls that start sound after a tap must run inside the event handler, not an effect.
- `components/medo-fm/RadioFace.tsx` lays transparent controls and live text over `assets/radio.webp` by percentage. The name, company list and button labels are painted into the image. The title and tagline are live text.
- Station colors come from rotating the display's hue with `backdrop-filter` (`--tilt`) plus `--accent` and `--light`, set in `MedoFm.tsx`.
- `ResumePanel.tsx` keeps every view in the DOM and hides inactive ones, so the whole résumé is in the server-rendered HTML.
- Sound is opt-in. The radio starts muted and nothing may play until the visitor uses a sound control: the `#sound` button, a `PlayButton`, "Use local song" or the intro's "Turn sound on". Any new code that starts audio must check `muted` first. The track strip (`.radioStrip`) is rendered only while sound is on.
- The intro shows once per browser. Closing it sets `medo-fm:intro-seen` in localStorage (`lib/intro-seen.ts`); delete that key to see it again, or use "Replay intro".
- The intro is open in the server-rendered HTML to avoid a flash of the page before it. For returning visitors, an inline script in `app/layout.tsx` sets `data-intro="seen"` on `<html>` before the first paint, which hides it until the player closes it on mount. `app/layout.tsx` also hides it when JavaScript is off.

## Styling

`app/globals.css` is the only stylesheet. Sizes on the radio face use `cqw` so it scales as one piece. The layout stacks at 910px and below. Preserve the existing look.

## Deployment (GitHub Pages)

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with `STATIC_EXPORT=true` and `NEXT_PUBLIC_BASE_PATH=/<repo-name>`. `npm run deploy:pages` is the fallback and publishes the working folder from any branch. Raw URLs to files in `public/` must go through `asset()`.
