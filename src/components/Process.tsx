import {useEffect, useRef, type CSSProperties} from 'react';
import {howWeWork} from '../content';
import {clamp} from '../lib/math';
import {onFrame} from '../lib/scroll';

/**
 * Five steps on a vertical line; a yellow vial bubble travels down the line
 * with the scroll and lights each step as it passes. Written per frame from
 * the shared rAF loop, like the Stage.
 */
export function Process() {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    let last = -1;
    return onFrame(() => {
      const el = list.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // The bubble sits at the 55% line of the viewport while the list passes it.
      const p = clamp((vh * 0.55 - r.top) / Math.max(1, r.height));
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      el.style.setProperty('--p', p.toFixed(4));
      el.querySelectorAll<HTMLElement>('[data-step]').forEach((n) => {
        n.toggleAttribute('data-on', n.offsetTop + 14 <= p * r.height);
      });
    });
  }, []);

  return (
    <ol ref={list} className="relative ml-1 [--p:0]" style={{'--p': 0} as CSSProperties}>
      {/* Track, fill and the travelling bubble */}
      <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-0.5 rounded-full bg-(--card-line)" />
      <span aria-hidden className="absolute top-2 bottom-2 left-[11px] w-0.5 origin-top rounded-full bg-level [transform:scaleY(var(--p))]" />
      <span
        aria-hidden
        className="absolute left-[12px] h-[54px] w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-(--card-muted) bg-(--card-surface) shadow-[0_6px_18px_-8px_rgb(0_0_0/0.4)]"
        style={{top: 'calc(8px + (100% - 16px) * var(--p))'}}
      >
        <span className="absolute top-1/2 left-1/2 h-5 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-level" />
        <span className="absolute top-[calc(50%-13px)] left-1 right-1 h-px bg-(--card-muted)" />
        <span className="absolute top-[calc(50%+12px)] left-1 right-1 h-px bg-(--card-muted)" />
      </span>

      {howWeWork.steps.map(([title, body], i) => (
        <li key={title} data-step className="group relative pb-[clamp(28px,5vh,52px)] pl-14 last:pb-0">
          <span className="label absolute top-1 left-0 grid size-6 place-items-center rounded-full bg-(--card-bg) text-[9px] text-(--card-muted) ring-1 ring-(--card-line) transition-colors duration-500 group-data-[on]:bg-level group-data-[on]:text-ink group-data-[on]:ring-level">
            {i + 1}
          </span>
          <p className="heading text-[clamp(22px,2.1vw,32px)] text-(--card-muted) transition-colors duration-500 group-data-[on]:text-(--card-text)">{title}</p>
          <p className="mt-2 max-w-[48ch] text-[15px] leading-[1.6] text-(--card-muted) md:text-[16px]">{body}</p>
        </li>
      ))}
    </ol>
  );
}
