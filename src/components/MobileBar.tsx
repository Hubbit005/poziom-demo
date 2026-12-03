import {contact} from '../content';
import {quoteStore} from '../lib/quote';

/** Phones only: a fixed bar at the bottom with the two actions that matter. */
export function MobileBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-bone/10 bg-ink/92 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="grid grid-cols-2 gap-3">
        <a
          href={contact.phoneHref}
          className="label flex h-12 items-center justify-center gap-2 rounded-full border border-bone/25 text-[11px] text-bone"
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
            <path d="M3.2 1.8h2.6l1.3 3.3-1.7 1.1a8 8 0 0 0 4.4 4.4l1.1-1.7 3.3 1.3v2.6a1.4 1.4 0 0 1-1.5 1.4C6.9 13.8 2.2 9.1 1.8 3.3a1.4 1.4 0 0 1 1.4-1.5Z" />
          </svg>
          Zadzwoń
        </a>
        <button
          type="button"
          onClick={() => quoteStore.open()}
          className="label flex h-12 items-center justify-center rounded-full bg-level text-[11px] text-ink"
        >
          Wycena
        </button>
      </div>
    </div>
  );
}
