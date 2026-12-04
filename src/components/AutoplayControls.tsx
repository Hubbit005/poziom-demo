import {useEffect, useRef} from 'react';
import {tour} from '../content';
import {onTourFrame, pause, resume, stop, useAutoplay} from '../lib/autoplay';
import {END} from '../lib/timeline';

const dayAt = (filmTime: number) => 1 + Math.round(Math.min(1, filmTime / END) * (tour.days - 1));
const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * While the tour plays: a thin progress line along the top, the "2×" badge
 * under it while the film is held, and bottom left a day counter with pause /
 * resume and close (on phones just above the call bar). Progress and the
 * counter are written straight to the DOM every frame, no re-render.
 * `data-autoplay-ui` keeps presses here from counting as the user taking over.
 */
export function AutoplayControls() {
  const status = useAutoplay();
  const bar = useRef<HTMLDivElement>(null);
  const day = useRef<HTMLSpanElement>(null);
  const on = status === 'playing' || status === 'paused';

  useEffect(() => {
    if (!on) return;
    let shown = -1;
    return onTourFrame(({progress, filmTime}) => {
      if (bar.current) bar.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      const d = dayAt(filmTime);
      if (d !== shown && day.current) {
        shown = d;
        day.current.textContent = pad2(d);
      }
    });
  }, [on]);

  if (!on) return null;
  const paused = status === 'paused';

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px]">
        <div ref={bar} className="h-full origin-left bg-bone/80" style={{transform: 'scaleX(0)'}} />
      </div>
      <div aria-hidden className="tour-badge label pointer-events-none fixed top-4 left-1/2 z-[55] -translate-x-1/2 rounded-full bg-ink/55 px-3 py-1.5 text-[11px] text-bone backdrop-blur-md">
        {tour.fast} <span className="tracking-[-0.1em]">▸▸</span>
      </div>

      <div
        data-autoplay-ui
        role="group"
        aria-label="Automatyczne odtwarzanie. Przytrzymaj Shift albo przycisk myszy na filmie, aby przyspieszyć dwukrotnie; krótkie kliknięcie filmu wstrzymuje i wznawia."
        className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-3 max-md:bottom-[calc(5.25rem+env(safe-area-inset-bottom))] max-md:left-4"
      >
        <p className="label rounded-full bg-ink/55 px-3 py-1.5 text-[11px] text-bone tabular-nums backdrop-blur-md" aria-hidden>
          {tour.day} <span ref={day}>01</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (paused ? resume() : pause())}
            aria-pressed={paused}
            className="label flex h-10 items-center gap-2 rounded-full border border-bone/25 bg-ink/55 px-4 text-bone backdrop-blur-md transition-colors hover:bg-ink/75"
          >
            <span aria-hidden>{paused ? '▶' : '❚❚'}</span>
            {paused ? 'Wznów' : 'Pauza'}
          </button>
          <button
            type="button"
            onClick={() => stop()}
            aria-label="Zakończ automatyczne odtwarzanie"
            className="grid size-10 place-items-center rounded-full border border-bone/25 bg-ink/55 text-[14px] text-bone backdrop-blur-md transition-colors hover:bg-ink/75"
          >
            ✕
          </button>
        </div>
      </div>
    </>
  );
}
