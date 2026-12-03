import type {MouseEvent} from 'react';
import {brand, contact, nav} from '../content';
import {quoteStore} from '../lib/quote';
import {scrollToHash} from '../lib/scroll';

export const glide = (e: MouseEvent<HTMLAnchorElement>) => {
  const hash = e.currentTarget.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  scrollToHash(hash);
};

/**
 * Thin top bar, white in `mix-blend-difference` so it reads over both the
 * film and the ivory section. The yellow "Wycena" button sits in its own
 * fixed layer: a blended yellow would turn blue over the ivory.
 */
export function Nav() {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 text-white mix-blend-difference">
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

          <div className="flex items-center gap-5 md:pr-[118px]">
            <span className="h-4 w-px bg-white/25 max-md:hidden" />
            <a href={contact.phoneHref} className="label flex items-center gap-2 text-[11px] text-white/90 hover:text-white max-md:hidden">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
                <path d="M3.2 1.8h2.6l1.3 3.3-1.7 1.1a8 8 0 0 0 4.4 4.4l1.1-1.7 3.3 1.3v2.6a1.4 1.4 0 0 1-1.5 1.4C6.9 13.8 2.2 9.1 1.8 3.3a1.4 1.4 0 0 1 1.4-1.5Z" />
              </svg>
              {contact.phone}
            </a>
          </div>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 max-md:hidden">
        <div className="mx-auto flex h-20 max-w-[1680px] items-center justify-end px-10">
          <button
            type="button"
            onClick={() => quoteStore.open()}
            className="glint label pointer-events-auto h-10 rounded-full bg-level px-6 text-ink shadow-[0_8px_24px_-10px_rgb(0_0_0/0.5)] transition-colors hover:bg-bone"
          >
            <span className="relative z-10">Wycena</span>
          </button>
        </div>
      </div>
    </>
  );
}
