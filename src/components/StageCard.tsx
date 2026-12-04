import {type MouseEvent, type Ref} from 'react';
import {stageWindow, stages, type Stage} from '../content';
import {stop as stopTour} from '../lib/autoplay';
import {scrollToHash} from '../lib/scroll';

type Props = {stage: Stage; side: 'left' | 'right'; ref?: Ref<HTMLElement>};

/** Lights a price-list row in level yellow for two seconds. */
function flash(el: Element | null) {
  if (!el) return;
  el.setAttribute('data-flash', '');
  window.setTimeout(() => el.removeAttribute('data-flash'), 2000);
}

/**
 * A small glass window over the full-screen film, shown while the camera
 * rests on a stage. Desktop: on the card's side, 6vw in from the edge, a
 * little below centre. Phones: a floating card above the call bar.
 * The Stage writes opacity, transform and visibility on the `<aside>` and the
 * unblur on `[data-body]`, all from `cardAmount`.
 */
export function StageCard({stage, side, ref}: Props) {
  const [label, price] = stage.specs[0];
  const hash = `#cennik-${stage.id}`;

  const toPrice = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    stopTour();
    scrollToHash(hash, {onComplete: () => flash(document.querySelector(hash))});
  };

  return (
    <div
      className={`stage-window pointer-events-none absolute z-30
        md:top-[60%] md:w-[clamp(340px,23.5vw,380px)] md:-translate-y-1/2 ${side === 'left' ? 'md:left-[6vw]' : 'md:right-[6vw]'}
        max-md:inset-x-4 max-md:bottom-[calc(4.5rem+env(safe-area-inset-bottom)+12px)]`}
    >
      <aside
        ref={ref}
        aria-label={`${stage.eyebrow}: ${stage.name.join(' ')}`}
        style={{visibility: 'hidden', opacity: 0}}
        className="glass text-bone will-change-[transform,opacity]"
      >
        <div data-body className="p-6 max-md:p-5">
          <p className="label flex items-center gap-2 text-bone/90">
            <span className="inline-block h-[3px] w-4 rounded-full bg-marble-2 ring-1 ring-bone/30" aria-hidden />
            Etap {stage.index} / 0{stages.length}
          </p>
          <h3 className="display mt-3 text-[clamp(24px,1.8vw,30px)] max-md:text-[clamp(22px,6.4vw,28px)]">
            {stage.name[0]}
            <br />
            <em>{stage.name[1]}</em>
          </h3>
          <p className="mt-3 text-[14px] leading-[1.5] text-bone/90 max-md:mt-2 max-md:text-[13px]">{stage.subtitle}</p>
          <p className="mt-4 flex items-baseline justify-between gap-3 border-t border-white/15 pt-4 max-md:mt-3 max-md:pt-3">
            <span className="label text-bone/90">{label}</span>
            <span className="font-display text-[20px] font-bold tabular-nums">{price}</span>
          </p>
          <a
            href={hash}
            onClick={toPrice}
            className="label mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-bone px-4 text-ink transition-colors hover:bg-level max-md:mt-3"
          >
            {stageWindow.link} <span aria-hidden>→</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
