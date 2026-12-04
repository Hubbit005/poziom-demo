import {type Ref} from 'react';
import {brand, contact, hero, tour} from '../content';
import {start as startTour, useAutoplay} from '../lib/autoplay';
import {QuoteCta} from './QuoteCta';
import {PhoneIcon} from './PhoneIcon';

/** Outline twin of the quote button: starts the time-lapse tour. */
function TourButton() {
  const status = useAutoplay();
  const loading = status === 'loading';
  return (
    <button
      type="button"
      data-autoplay-ui
      onClick={() => startTour()}
      aria-busy={loading}
      className="label pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full border border-bone/60 bg-ink/25 px-5 backdrop-blur-sm text-[11px] text-bone transition-colors hover:border-bone hover:bg-bone/10 md:h-[52px] md:px-7 md:text-[12px]"
    >
      <span aria-hidden>▶</span> {loading ? tour.loading : hero.tour}
    </button>
  );
}

/**
 * The hero frame's type over a clean wall (no dimming): a three-line Archivo
 * headline top left; bottom left the line, the tour and quote buttons and the
 * phone. The right side stays clear for the "POZIOM" stencilled on the wall
 * (drawn on the canvas by the Stage). On phones: the line and the tour button;
 * quote and phone live in the bottom bar.
 * Every `[data-out]` node is blurred away by the Stage as the camera moves.
 */
export function HeroCopy({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div ref={ref} className="hero-copy pointer-events-none absolute inset-0 z-10">
      <p className="sr-only">{brand.name}</p>

      {/* Headline */}
      <div className="absolute inset-x-0 top-0 mx-auto max-w-[1680px] px-5 pt-[clamp(112px,20vh,210px)] md:px-10">
        <div className="relative w-fit">
          <h1 className="hero-type display text-bone max-md:text-[clamp(34px,9.4vw,56px)] md:text-[clamp(52px,5.4vw,104px)]">
            {hero.headline.map((line, li) => (
              <span key={li} data-out className="block">
                {line.accent ? <em className="hero-accent">{line.t}</em> : line.t}
              </span>
            ))}
          </h1>
          {/* Soft shade under the type only (after it, so it fades last); the wall stays clean around it */}
          <div data-out aria-hidden className="hero-shade absolute -inset-x-[18%] -inset-y-[45%] -z-10" />
        </div>
      </div>

      <div className="relative mx-auto flex h-full max-w-[1680px] flex-col items-start justify-end px-5 pb-8 max-md:pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-10 md:pb-12">
        <div className="relative flex flex-col items-start">
          <p data-out className="hero-type max-w-[38ch] text-[14px] leading-[1.55] text-bone/90 md:text-[16px]">
            {hero.line}
          </p>
          <div data-out className="mt-5 flex items-center gap-3 md:mt-6">
            <TourButton />
            <QuoteCta variant="hero" className="max-md:hidden" />
          </div>
          <a
            data-out
            href={contact.phoneHref}
            className="hero-type label pointer-events-auto mt-4 flex items-center gap-2 text-[11px] text-bone/85 transition-colors hover:text-white max-md:hidden"
          >
            <PhoneIcon size={14} />
            {contact.phone}
          </a>
          <div data-out aria-hidden className="hero-shade absolute -inset-x-[16%] -inset-y-[30%] -z-10" />
        </div>
      </div>
    </div>
  );
}
