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
      <div aria-hidden className="tour-badge label pointer-events-none fixed inset-x-0 top-4 z-[55] mx-auto w-max rounded-full bg-ink/70 px-3 py-1.5 text-[11px] text-bone">
        {tour.fast} <span className="tracking-[-0.1em]">▸▸</span>
      </div>
      <div
        role="status"
        data-on={status === 'paused' || undefined}
        aria-label={status === 'paused' ? tour.paused : undefined}
        className="tour-paused pointer-events-none fixed inset-0 z-[55] m-auto grid size-16 place-items-center rounded-full bg-ink/55 text-[20px] text-bone/85"
      >
        <span aria-hidden>❚❚</span>
      </div>
    </>
  );
}
