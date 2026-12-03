import {type Ref} from 'react';
import {brand, stageCard, stages, type Stage} from '../content';
import {quoteStore} from '../lib/quote';

type Props = {stage: Stage; side: 'left' | 'right'; ref?: Ref<HTMLElement>};

/**
 * The stage card that slides in once the camera settles on a stage of the
 * renovation. Desktop: a full-height ivory panel from the left or right edge
 * (the Stage narrows the film so the subject stays in view). Phones: a
 * bottom sheet that clears the fixed call bar.
 * The Stage drives `transform` and the `[data-k]` stagger directly. The stagger
 * reaches full opacity on the first five blocks only, so the card keeps to four.
 */
export function StageCard({stage, side, ref}: Props) {
  return (
    <aside
      ref={ref}
      aria-label={`${stage.eyebrow}: ${stage.name.join(' ')}`}
      style={{visibility: 'hidden'}}
      className={`on-light absolute z-30 flex flex-col bg-bone text-ink will-change-transform
        max-md:inset-x-0 max-md:bottom-0 max-md:h-[72svh] max-md:rounded-t-[26px] max-md:px-5 max-md:pt-5 max-md:pb-[calc(5.25rem+env(safe-area-inset-bottom))]
        md:inset-y-0 md:w-[clamp(420px,41vw,640px)] md:px-[clamp(28px,3vw,52px)] md:pt-24 md:pb-[clamp(20px,3vh,36px)]
        ${side === 'left' ? 'md:left-0' : 'md:right-0'}`}
    >
      <div data-k className="label flex items-center justify-between text-ink/55">
        <span>
          {stage.index} <span className="text-ink/30">/ 0{stages.length}</span>
        </span>
        <span>{brand.collection}</span>
      </div>

      <div data-k className="mt-[clamp(10px,2.4vh,26px)]">
        <p className="label text-ink/60">
          <span className="mr-2 inline-block h-2 w-5 rounded-full bg-level align-middle" aria-hidden />
          {stage.eyebrow}
        </p>
        <h3 className="display mt-2 text-[clamp(30px,2.8vw,46px)] max-md:text-[clamp(26px,7.4vw,40px)]">
          {stage.name[0]}
          <br />
          <em>{stage.name[1]}</em>
        </h3>
        <p className="mt-2 text-[13px] font-medium text-ink/75">
          {stage.subtitle}
        </p>
        <p className="mt-3 max-w-[46ch] text-[13px] leading-[1.55] text-ink/65 max-md:line-clamp-2 max-md:text-[12.5px]">
          {stage.description}
        </p>
      </div>

      <figure data-k className="relative mt-[clamp(12px,2.4vh,24px)] min-h-0 flex-1 overflow-hidden rounded-[22px] bg-stone">
        <img
          src={stage.image}
          alt={`${stage.eyebrow}: ${stage.subtitle}`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <figcaption className="label absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-bone">
          {stageCard.caption(stage.index)}
        </figcaption>
      </figure>

      <div data-k>
        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-ink/10 pt-3">
          {stage.specs.map(([k, v]) => (
            <div key={k}>
              <dt className="label text-ink/55">{k}</dt>
              <dd className="mt-1 text-[12.5px] font-semibold">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => quoteStore.open('Łazienka')}
            className="glint label h-12 w-full rounded-full bg-ink px-5 text-bone transition-colors duration-500 hover:bg-graphite"
          >
            <span className="relative z-10 inline-flex items-center gap-2">
              <span className="inline-block size-1.5 rounded-full bg-level" aria-hidden /> {stageCard.cta}
            </span>
          </button>
          <p className="label mt-2 text-center text-ink/55">{stageCard.note}</p>
        </div>
      </div>
    </aside>
  );
}
