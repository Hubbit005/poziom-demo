import {useRef, type CSSProperties} from 'react';
import {brand, hero} from '../content';
import {quoteStore} from '../lib/quote';

/**
 * The opening card: the bathroom photo, the giant POZIOM word, then the worker
 * cut out on top, so his head and shoulder cover part of the letters. All three
 * layers share one size and crop. The yellow wedge panel sits bottom left with
 * the h1 and the quote button; a thin white line curves in from the top right.
 * Tells the page when both photos are in (the preloader lifts).
 */
export function Hero({onReady}: {onReady: () => void}) {
  const pending = useRef(2);

  const loaded = () => {
    pending.current -= 1;
    if (pending.current === 0) onReady();
  };

  return (
    <section aria-label={`${brand.name}: ${hero.headline}`} className="hero-page">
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

        {/* One thin line: down from the top, one big rounded bend, out to the right */}
        <svg className="hero-line" viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMin slice" fill="none" aria-hidden focusable="false">
          <path d="M1255 -10V130A170 170 0 0 0 1425 300H1500" stroke="#fff" strokeWidth="1.5" strokeOpacity="0.8" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="hero-fade hero-panel">
          <h1 className="hero-title">{hero.headline}</h1>
          <button type="button" onClick={() => quoteStore.open()} className="panel-btn btn-fx">
            {hero.quoteArrow}
          </button>
        </div>
      </div>
    </section>
  );
}
