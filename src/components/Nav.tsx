import type {MouseEvent} from 'react';
import {brand, contact, nav} from '../content';
import {quoteStore} from '../lib/quote';
import {scrollToHash} from '../lib/scroll';
import {PhoneIcon} from './PhoneIcon';

export const glide = (e: MouseEvent<HTMLAnchorElement>) => {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
};

/**
 * Thin top bar, white in `mix-blend-difference` so it reads over both the
 * film and the ivory section. Hidden on the hero and through the whole
 * renovation: it comes in (`html[data-nav]`, written by the Stage) once the
 * bathroom is finished. The quote action is the floating button.
 */
export function Nav() {
  return (
    <header className="site-nav fixed inset-x-0 top-0 z-40 text-white mix-blend-difference">
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between px-5 md:h-20 md:px-10">
        <a href="#top" onClick={glide} className="flex items-center gap-2.5" aria-label={`${brand.name}, strona główna`}>
          <span className="display text-[22px] tracking-[0.08em] md:text-[24px]">{brand.name}</span>
        </a>

        <nav className="flex items-center gap-8 max-md:hidden" aria-label="Główna">
          {nav.map((n) =>
            n.quote ? (
              <button
                key={n.label}
                type="button"
                onClick={() => quoteStore.open()}
                className="group relative text-[13px] tracking-[0.02em] text-white/80 transition-colors hover:text-white"
              >
                {n.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-white transition-transform duration-500 ease-silk group-hover:origin-left group-hover:scale-x-100" />
              </button>
            ) : (
              <a
                key={n.label}
                href={n.href}
                onClick={glide}
                className="group relative text-[13px] tracking-[0.02em] text-white/80 transition-colors hover:text-white"
              >
                {n.label}
                <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-white transition-transform duration-500 ease-silk group-hover:origin-left group-hover:scale-x-100" />
              </a>
            ),
          )}
        </nav>

        <div className="flex items-center gap-5">
          <span className="h-4 w-px bg-white/25 max-md:hidden" />
          <a href={contact.phoneHref} className="label flex items-center gap-2 text-[11px] text-white/90 hover:text-white max-md:hidden">
            <PhoneIcon size={14} />
            {contact.phone}
          </a>
        </div>
      </div>
    </header>
  );
}
