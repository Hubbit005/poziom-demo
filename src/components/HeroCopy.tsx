import {type Ref} from 'react';
import {hero, media} from '../content';
import {quoteStore} from '../lib/quote';
import {start as startTour} from '../lib/autoplay';

/** Outline twin of the yellow quote button: starts the self-scrolling tour. */
function TourButton({className = ''}: {className?: string}) {
  return (
    <button
      type="button"
      onClick={() => startTour()}
      className={`label pointer-events-auto h-10 rounded-full border border-bone/45 px-5 text-bone transition-colors hover:border-bone hover:bg-bone/10 ${className}`}
    >
      <span aria-hidden>▶</span> Zobacz remont
    </button>
  );
}

/**
 * The hero frame's type: a three-line Archivo headline top left, one
 * readable line bottom left, a quote teaser with the finished bathroom
 * bottom right, next to the "Zobacz remont" tour button (on phones the tour
 * button sits under the line). A soft shadow sits under the type so it reads over the
 * bright concrete of the first frame.
 * Every `[data-out]` node is blurred away by the Stage as the camera moves.
 */
export function HeroCopy({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 z-10">
      <div
        data-out
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,rgb(14_14_14/0.78),rgb(14_14_14/0.35)_55%,transparent_80%),linear-gradient(0deg,rgb(14_14_14/0.7),transparent_40%)] max-md:bg-[linear-gradient(180deg,rgb(14_14_14/0.75),rgb(14_14_14/0.25)_50%,rgb(14_14_14/0.85))]"
      />

      {/* Headline under the logo */}
      <div className="absolute inset-x-0 top-0 mx-auto max-w-[1680px] px-5 pt-[clamp(112px,20vh,210px)] md:px-10">
        <h1 className="display text-bone max-md:text-[clamp(34px,9.4vw,56px)] md:text-[clamp(52px,5.4vw,104px)]">
          {hero.headline.map((line, li) => (
            <span key={li} data-out className="block">
              {line.accent ? <em>{line.t}</em> : line.t}
            </span>
          ))}
        </h1>
      </div>

      <div className="relative mx-auto flex h-full max-w-[1680px] items-end justify-between gap-10 px-5 pb-8 max-md:pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-10 md:pb-12">
        <div data-out>
          <p className="max-w-[38ch] text-[14px] leading-[1.55] text-bone/85 md:text-[16px]">{hero.line}</p>
          <TourButton className="mt-5 md:hidden" />
        </div>
        {/* Quote teaser: the finished bathroom */}
        <div data-out className="pointer-events-auto flex shrink-0 items-center gap-4 max-md:hidden">
          <div className="text-right">
            <p className="label text-bone/60">Łazienka loft · Gorzów</p>
            <p className="mt-1.5 text-[15px] font-medium text-bone">{hero.teaser}</p>
            <div className="mt-3 flex justify-end gap-2.5">
              <TourButton />
              <button
                type="button"
                onClick={() => quoteStore.open()}
                className="glint label h-10 rounded-full bg-level px-5 text-ink transition-colors hover:bg-bone"
              >
                <span className="relative z-10">Zamów wycenę →</span>
              </button>
            </div>
          </div>
          <div className="size-[120px] overflow-hidden rounded-[22px] bg-ink-3 shadow-[0_24px_60px_-18px_rgb(245_196_0/0.3)] ring-1 ring-bone/10">
            <img src={media('lazienka-loft-mini.webp')} alt="" width={120} height={120} loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
}
