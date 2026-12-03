import {useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';

type Props = {before: string; after: string; alt: [before: string, after: string]};

/**
 * Before/after slider. Drag with mouse or finger anywhere on the photo
 * (vertical swipes still scroll the page), or focus the handle and use the
 * arrow keys. The handle is a level vial.
 */
export function BeforeAfter({before, after, alt}: Props) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const fromX = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)));
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    fromX(e.clientX);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => dragging.current && fromX(e.clientX);
  const up = () => {
    dragging.current = false;
  };

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    const next =
      e.key === 'ArrowLeft' || e.key === 'ArrowDown'
        ? pos - step
        : e.key === 'ArrowRight' || e.key === 'ArrowUp'
          ? pos + step
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? 100
              : e.key === 'PageDown'
                ? pos - 10
                : e.key === 'PageUp'
                  ? pos + 10
                  : null;
    if (next === null) return;
    e.preventDefault();
    setPos(Math.min(100, Math.max(0, next)));
  };

  return (
    <div
      ref={box}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className="relative aspect-[1600/905] cursor-ew-resize touch-pan-y overflow-hidden rounded-[clamp(18px,2vw,28px)] bg-stone select-none max-md:aspect-[4/3.4]"
    >
      <img src={after} alt={alt[1]} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={before}
        alt={alt[0]}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{clipPath: `inset(0 ${100 - pos}% 0 0)`}}
      />

      <span className="label pointer-events-none absolute top-4 left-4 rounded-full bg-ink/75 px-3 py-1.5 text-bone">Przed</span>
      <span className="label pointer-events-none absolute top-4 right-4 rounded-full bg-level px-3 py-1.5 text-ink">Po</span>

      {/* Divider + vial handle */}
      <div className="pointer-events-none absolute inset-y-0 w-0" style={{left: `${pos}%`}}>
        <span className="absolute inset-y-0 -left-px w-0.5 bg-level shadow-[0_0_12px_rgb(0_0_0/0.35)]" />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Porównanie przed i po remoncie"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% zdjęcia przed remontem`}
          onKeyDown={key}
          className="pointer-events-auto absolute top-1/2 left-0 grid h-11 w-[88px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-level shadow-[0_10px_30px_-8px_rgb(0_0_0/0.55)] ring-4 ring-ink/15 outline-none focus-visible:ring-ink"
        >
          <span className="relative block h-[18px] w-[60px] rounded-full border-[1.5px] border-ink/60 bg-[#fff6c2]/70">
            <span className="absolute top-0 bottom-0 left-[calc(50%-11px)] w-px bg-ink/50" />
            <span className="absolute top-0 bottom-0 left-[calc(50%+11px)] w-px bg-ink/50" />
            <span className="absolute top-1/2 left-1/2 h-2.5 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[inset_0_-1px_2px_rgb(0_0_0/0.25)]" />
          </span>
          <span className="pointer-events-none absolute -left-4 text-[12px] text-bone drop-shadow" aria-hidden>
            ◂
          </span>
          <span className="pointer-events-none absolute -right-4 text-[12px] text-bone drop-shadow" aria-hidden>
            ▸
          </span>
        </div>
      </div>
    </div>
  );
}
