import {type Ref} from 'react';
import {hero, tour} from '../content';
import {start as startTour, useAutoplay} from '../lib/autoplay';
import {scrollToY} from '../lib/scroll';
import {QuoteCta} from './QuoteCta';

/** Text link with a play mark: starts the time-lapse tour. */
function TourLink() {
  const status = useAutoplay();
  const loading = status === 'loading';
  return (
    <button type="button" data-autoplay-ui onClick={() => startTour()} aria-busy={loading} className="hero-tour pointer-events-auto">
      <span aria-hidden className="play">▶</span>
      {loading ? (
        tour.loading
      ) : (
        <>
          <span className="max-md:hidden">{hero.tour}</span>
          <span className="md:hidden">{hero.tourShort}</span>
        </>
      )}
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
 * Hero, version A. Desktop: a dark band over the left 58% of the frame, the
 * copy in it centred on the height (eyebrow, h1, lead, quote button and tour
 * link), the arrow down at the band's bottom edge; the right of the frame
 * shows the clean film. Phones: the band covers the bottom 55%, the copy is
 * centred and sits above the MobileBar, no lead, the quote button full width.
 * Every `[data-out]` node is blurred away by the Stage as the camera moves,
 * so the film is left full screen.
 */
export function HeroCopy({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div ref={ref} className="hero-copy pointer-events-none absolute inset-0 z-10">
      <div className="absolute inset-y-0 left-[6vw] flex w-[min(560px,calc(58%-6vw-48px))] flex-col justify-center max-lg:w-[min(560px,calc(72%-6vw-48px))] max-md:inset-x-0 max-md:top-auto max-md:left-0 max-md:h-[55%] max-md:w-auto max-md:items-center max-md:px-6 max-md:pt-10 max-md:pb-[calc(4.5rem+env(safe-area-inset-bottom)+12px)] max-md:text-center">
        <p data-out className="text-[14px] font-medium text-level max-md:text-[13px]">
          {hero.eyebrow}
        </p>
        <h1 data-out className="hero-h1 mt-4 max-md:mt-3">
          {hero.headline}
        </h1>
        <p data-out className="mt-5 text-[18px] leading-[1.5] text-[#e8e5df] max-md:hidden">
          {hero.lead}
        </p>
        <div data-out className="mt-8 flex items-center gap-5 max-md:mt-6 max-md:w-full max-md:flex-col max-md:gap-2">
          <QuoteCta variant="hero" />
          <TourLink />
        </div>
      </div>

      <div data-out className="absolute bottom-[round(3.5vh,1px)] left-[6vw] max-md:hidden">
        <DownArrow />
      </div>

      {/* Last, so it fades after the type; z-index keeps it underneath. */}
      <div data-out aria-hidden className="hero-band -z-10" />
    </div>
  );
}
