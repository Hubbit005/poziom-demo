import {useEffect, useRef} from 'react';
import {tour} from '../content';
import {onTourFrame, useAutoplay} from '../lib/autoplay';

/**
 * While the tour plays the screen holds only the film: a thin progress line
 * along the top, the "2×" badge under it while the film is held, and a small
 * "❚❚" in the middle while it is paused. No buttons: a click or tap on the
 * film pauses and resumes, a hold plays at 2×, Esc / wheel / swipe / scroll
 * keys end the tour. Progress is written straight to the DOM every frame.
 */
export function AutoplayControls() {
  const status = useAutoplay();
  const bar = useRef<HTMLDivElement>(null);
  const on = status === 'playing' || status === 'paused';

  useEffect(() => {
    if (!on) return;
    return onTourFrame(({progress}) => {
      if (bar.current) bar.current.style.transform = `scaleX(${progress.toFixed(4)})`;
    });
  }, [on]);

  if (!on) return null;

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px]">
        <div ref={bar} className="h-full origin-left bg-bone/80" style={{transform: 'scaleX(0)'}} />
      </div>
      <div aria-hidden className="tour-badge label pointer-events-none fixed top-4 left-1/2 z-[55] -translate-x-1/2 rounded-full bg-ink/55 px-3 py-1.5 text-[11px] text-bone backdrop-blur-md">
        {tour.fast} <span className="tracking-[-0.1em]">▸▸</span>
      </div>
      <div
        role="status"
        data-on={status === 'paused' || undefined}
        aria-label={status === 'paused' ? tour.paused : undefined}
        className="tour-paused pointer-events-none fixed top-1/2 left-1/2 z-[55] grid size-16 -translate-1/2 place-items-center rounded-full bg-ink/40 text-[20px] text-bone/85 backdrop-blur-sm"
      >
        <span aria-hidden>❚❚</span>
      </div>
    </>
  );
}
