import {useEffect, type MouseEvent} from 'react';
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
 * Fixed, 64 px. Transparent with white type over the hero; once the page is
 * scrolled 80 px it turns white with dark type (`html[data-nav-solid]`).
 */
export function Nav() {
  useEffect(() => {
    const html = document.documentElement;
    const update = () => html.toggleAttribute('data-nav-solid', window.scrollY > 80);
    update();
    window.addEventListener('scroll', update, {passive: true});
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className="site-nav fixed inset-x-0 top-0 z-40">
      <div className="flex h-16 items-center justify-between gap-6 px-10 max-lg:px-6 max-md:px-4">
        <a href="#top" onClick={glide} className="flex flex-col leading-none" aria-label={`${brand.name}, strona główna`}>
          <span className="nav-brand font-['Oswald'] text-[22px] font-semibold tracking-[0.02em]">{brand.name}</span>
          <span className="nav-tagline mt-1 text-[11px]">{hero.tagline}</span>
        </a>

        <nav className="absolute left-1/2 -translate-x-1/2 max-md:hidden" aria-label="Główna">
          <ul className="nav-list flex items-center gap-8 text-[14px] font-medium">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={glide} className="nav-link">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button type="button" onClick={() => quoteStore.open()} className="quote-cta btn-fx hero-btn h-10! px-5! text-[14px]! text-ink">
          {hero.quoteArrow}
        </button>
      </div>
    </header>
  );
}
