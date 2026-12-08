import type {MouseEvent} from 'react';
import {brand, hero, nav} from '../content';
import {quoteStore} from '../lib/quote';
import {scrollToHash} from '../lib/scroll';

export const glide = (e: MouseEvent<HTMLAnchorElement>) => {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
};

/**
 * One white bar, fixed to the top of the page, 64 px. The quote button only
 * fades in once the hero has left the screen (`html[data-past-hero]`, set by
 * the Hero); until then the hero's own button is the one on screen.
 */
export function Nav() {
  return (
    <header className="site-nav fixed inset-x-0 top-0 z-40">
      <div className="flex h-16 items-center justify-between gap-6 px-10 max-lg:px-6 max-md:px-4">
        <a href="#top" onClick={glide} className="flex flex-col leading-none" aria-label={`${brand.name}, strona główna`}>
          <span className="font-['Oswald'] text-[22px] font-semibold tracking-[0.02em] text-ink">{brand.name}</span>
          <span className="mt-1 text-[11px] text-[#7a7873]">{hero.tagline}</span>
        </a>

        <nav className="absolute left-1/2 -translate-x-1/2 max-md:hidden" aria-label="Główna">
          <ul className="flex items-center gap-8 text-[14px] font-medium text-ink">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={glide} className="nav-link">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button type="button" onClick={() => quoteStore.open()} className="nav-quote quote-cta btn-fx hero-btn h-10! px-5! text-[14px]! text-ink">
          {hero.quoteArrow}
        </button>
      </div>
    </header>
  );
}
