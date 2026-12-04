import {type Ref} from 'react';
import {brand, hero, tour} from '../content';
import {start as startTour, useAutoplay} from '../lib/autoplay';
import {scrollToY} from '../lib/scroll';
import {QuoteCta} from './QuoteCta';

/** Outline twin of the quote button: starts the time-lapse tour. */
function TourButton() {
  const status = useAutoplay();
  const loading = status === 'loading';
  return (
    <button type="button" data-autoplay-ui onClick={() => startTour()} aria-busy={loading} className="btn-s btn-glass btn-ghost btn-fx pointer-events-auto">
      {loading ? tour.loading : hero.tour}
    </button>
  );
}

/** A thin arrow that glows on a loop; one screen down through Lenis, the film moves as with the wheel. */
function DownArrow() {
  return (
    <button
      type="button"
      aria-label={hero.down}
      onClick={() => scrollToY(window.scrollY + window.innerHeight, false)}
      className="hero-down pointer-events-auto grid h-6 w-8 place-items-center"
    >
      <svg width="10" height="24" viewBox="0 0 10 24" fill="none" aria-hidden>
        <path d="M5 1v21M1.5 18.5 5 22l3.5-3.5" stroke="#f7f5f1" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/**
 * The hero frame's type over a clean wall (no dimming).
 * - Top right, on the back wall: a level-yellow bar and the owner's name in
 *   white HTML; under it the headline, painted on the plaster by the Stage
 *   (canvas). The Stage sizes and places `[data-name]` from frame coordinates.
 * - Bottom centre: the tour and quote buttons either side of the screen's
 *   axis, and under the gap an arrow down. On phones: the tour button alone.
 * Every `[data-out]` node is blurred away by the Stage as the camera moves.
 */
export function HeroCopy({ref}: {ref?: Ref<HTMLDivElement>}) {
  const [first, last] = brand.owner.split(' ');
  return (
    <div ref={ref} className="hero-copy pointer-events-none absolute inset-0 z-10">
      <h1 className="sr-only">{hero.headline}</h1>

      <div data-name className="absolute top-0 left-0 w-max" style={{visibility: 'hidden'}}>
        <span data-out aria-hidden className="hero-bar block" />
        <p data-out className="hero-name">
          <span className="block">{first}</span>
          <span className="block">{last}</span>
        </p>
      </div>

      <div
        data-out
        className="absolute inset-x-0 bottom-[round(3.5vh,1px)] grid grid-cols-1 justify-items-center gap-y-3 max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom)+round(3.5vh,1px))] md:grid-cols-2 md:gap-x-2"
      >
        <div className="md:justify-self-end">
          <TourButton />
        </div>
        <div className="max-md:hidden md:justify-self-start">
          <QuoteCta variant="hero" />
        </div>
        <div className="md:col-span-2">
          <DownArrow />
        </div>
      </div>
    </div>
  );
}
