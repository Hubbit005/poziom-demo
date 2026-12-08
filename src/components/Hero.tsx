import {useEffect, useRef, type CSSProperties} from 'react';
import {brand, hero} from '../content';
import {quoteStore} from '../lib/quote';
import {scrollToHash} from '../lib/scroll';
import {start as startTour} from '../lib/autoplay';

/**
 * The opening card, under the fixed nav: the bathroom photo, the giant POZIOM
 * word, then the worker cut out on top, so his head and shoulder cover part
 * of the letters. All three layers share one size and crop. Tells the page
 * when both photos are in (the preloader lifts) and when the hero has left
 * the screen (the nav's quote button comes in).
 */
export function Hero({onReady}: {onReady: () => void}) {
  const root = useRef<HTMLElement>(null);
  const pending = useRef(2);

  useEffect(() => {
    const html = document.documentElement;
    const io = new IntersectionObserver(([e]) => html.toggleAttribute('data-past-hero', !e.isIntersecting));
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  const loaded = () => {
    pending.current -= 1;
    if (pending.current === 0) onReady();
  };
  const tour = () => scrollToHash('#film', {onComplete: () => startTour()});

  return (
    <section ref={root} aria-label={`${brand.name}: ${hero.headline}`} className="hero-page">
      <div className="hero-card">
        <img className="hero-layer" src={hero.image.bg} alt={hero.image.alt} fetchPriority="high" onLoad={loaded} onError={loaded} />
        <div className="hero-word" aria-hidden>
          <span className="hero-word-mask">
            {Array.from(hero.word).map((ch, i) => (
              <span key={i} className="hero-letter" style={{'--i': i} as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </div>
        <img className="hero-layer" src={hero.image.figure} alt="" aria-hidden fetchPriority="high" onLoad={loaded} onError={loaded} />
        <div className="hero-shade" aria-hidden />

        {/* Bottom: h1 on the left, lead and buttons on the right, perks underneath */}
        <div className="hero-fade absolute inset-x-0 bottom-0 z-10">
          <div className="flex items-end justify-between gap-10 px-10 pb-8 max-md:flex-col max-md:items-stretch max-md:gap-6 max-md:px-5 max-md:pb-6 max-lg:px-8">
            <div className="max-w-[640px]">
              <p className="text-[14px] font-medium text-level max-md:text-[13px]">{hero.eyebrow}</p>
              <h1 className="hero-title mt-3">{hero.headline}</h1>
            </div>
            <div className="w-[360px] shrink-0 max-md:w-auto">
              <p className="text-[16px] leading-[1.5] text-[#e8e5df] max-md:hidden">{hero.lead}</p>
              <div className="mt-6 flex gap-3 max-md:mt-0 max-md:flex-col">
                <button type="button" onClick={() => quoteStore.open()} className="quote-cta btn-fx hero-btn text-ink max-md:w-full">
                  {hero.quoteArrow}
                </button>
                <button type="button" data-autoplay-ui onClick={tour} className="hero-btn hero-btn-dark btn-fx max-md:w-full">
                  {hero.tour}
                </button>
              </div>
            </div>
          </div>
          <ul className="hero-perks max-md:hidden">
            {hero.perks.map((p) => (
              <li key={p}>
                <span aria-hidden className="text-level">
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
