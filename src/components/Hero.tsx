import type {CSSProperties, MouseEvent} from 'react';
import {brand, contact, hero} from '../content';
import {quoteStore} from '../lib/quote';
import {scrollToHash} from '../lib/scroll';
import {start as startTour} from '../lib/autoplay';

/** In-page links glide through Lenis instead of jumping. */
function glide(e: MouseEvent<HTMLAnchorElement>) {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
}

function QuoteButton({label, className = ''}: {label: string; className?: string}) {
  return (
    <button type="button" onClick={() => quoteStore.open()} className={`quote-cta btn-fx hero-btn text-ink ${className}`}>
      {label}
    </button>
  );
}

/**
 * The opening card: the bathroom photo, the giant POZIOM word, then the
 * worker cut out on top, so his head and shoulder cover part of the letters.
 * All three layers share one size and crop. The film follows below (#film).
 */
export function Hero() {
  const tour = () => scrollToHash('#film', {onComplete: () => startTour()});

  return (
    <section aria-label={`${brand.name}: ${hero.headline}`} className="hero-page">
      <div className="hero-card">
        <img className="hero-layer" src={hero.image.bg} alt={hero.image.alt} fetchPriority="high" decoding="async" />
        <div className="hero-word" aria-hidden>
          <span className="hero-word-mask">
            {Array.from(hero.word).map((ch, i) => (
              <span key={i} className="hero-letter" style={{'--i': i} as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </div>
        <img className="hero-layer" src={hero.image.figure} alt="" aria-hidden fetchPriority="high" decoding="async" />
        <div className="hero-shade" aria-hidden />

        {/* Top: a thin black strip, then the white menu bar */}
        <div className="hero-fade absolute inset-x-0 top-0 z-10">
          <div className="hero-strip max-md:hidden">
            <span>{hero.topbar}</span>
            <span className="flex gap-6">
              <a href={contact.phoneHref} className="hover:text-white">
                {contact.phone}
              </a>
              <span>{hero.area}</span>
            </span>
          </div>
          <nav className="hero-menu" aria-label="Menu główne">
            <a href="#top" onClick={glide} className="flex flex-col leading-none" aria-label={`${brand.name}, strona główna`}>
              <span className="font-['Oswald'] text-[22px] font-semibold tracking-[0.02em] text-ink">{brand.name}</span>
              <span className="mt-1 text-[11px] text-[#7a7873]">{hero.tagline}</span>
            </a>
            <ul className="flex items-center gap-8 text-[14px] font-medium text-ink max-md:hidden">
              {hero.menu.map((m) => (
                <li key={m.href}>
                  <a href={m.href} onClick={glide} className="hero-link">
                    {m.label}
                  </a>
                </li>
              ))}
            </ul>
            <QuoteButton label={hero.quoteArrow} className="h-11! px-5! text-[14px]! max-md:hidden" />
            <QuoteButton label={hero.quoteShort} className="h-10! px-4! text-[14px]! md:hidden" />
          </nav>
        </div>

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
                <QuoteButton label={hero.quoteArrow} className="max-md:w-full" />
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
