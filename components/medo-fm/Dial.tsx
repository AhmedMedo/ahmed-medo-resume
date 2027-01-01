import { useEffect, useRef, type PointerEvent } from "react";
import { stations } from "@/lib/data/stations";
import type { RadioPlayer } from "@/lib/radio-player";

const DEGREES_PER_STATION = 27;
const WHEEL_COOLDOWN_MS = 170;
const DRAG_THRESHOLD_PX = 5;
const LAST = stations.length - 1;
const CENTER = LAST / 2;

const clamp = (channel: number) => Math.max(0, Math.min(LAST, channel));

interface DialProps {
  player: RadioPlayer;
  channel: number;
  onTune: (channel: number, options?: { holdSong?: boolean }) => void;
}

export function Dial({ player, channel, onTune }: DialProps) {
  const dial = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number; channel: number } | null>(null);
  const moved = useRef(false);

  // React's wheel listeners are passive, so they can't stop the page scrolling.
  useEffect(() => {
    const element = dial.current!;
    let last = 0;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (!event.deltaY || Date.now() - last <= WHEEL_COOLDOWN_MS) return;
      last = Date.now();
      onTune(player.getState().channel + Math.sign(event.deltaY));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, [player, onTune]);

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY, channel };
    moved.current = false;
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!start.current || !event.isPrimary) return;
    const dx = event.clientX - start.current.x;
    const dy = start.current.y - event.clientY;
    if (!moved.current && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    moved.current = true;

    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    // Around the top the marker follows the pointer. Elsewhere, count the distance dragged.
    const onArc = y < 0 && Math.hypot(x, y) > box.width * 0.22;
    const next = onArc
      ? clamp(Math.round((Math.atan2(x, -y) * 180) / Math.PI / DEGREES_PER_STATION) + CENTER)
      : clamp(start.current.channel + Math.round((Math.abs(dx) > Math.abs(dy) ? dx : dy) / (box.width * 0.21)));
    if (next !== player.getState().channel) onTune(next, { holdSong: true });
  };

  return (
    <button
      id="dial"
      ref={dial}
      type="button"
      aria-label="Tune experience, drag or click to change employer"
      title="Turn, scroll or click to tune"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => {
        start.current = null;
        if (moved.current) player.playSelected();
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
      onClick={(event) => {
        // A drag also ends in a click. Keyboard clicks have no detail.
        if (!moved.current || event.detail === 0) onTune(channel + 1);
        moved.current = false;
      }}
    >
      <i style={{ transform: `rotate(${(channel - CENTER) * DEGREES_PER_STATION}deg)` }} />
    </button>
  );
}
