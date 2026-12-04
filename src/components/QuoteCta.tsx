import {contact, hero} from '../content';
import {quoteStore} from '../lib/quote';
import {PhoneIcon} from './PhoneIcon';

type Variant = 'hero' | 'float' | 'bar';

const SIZE: Record<Variant, string> = {
  hero: 'btn-s',
  float: 'btn-s h-9! px-4! text-[11px]!',
  bar: 'label h-12 w-full px-4 text-[11px]',
};

/**
 * The page's main action, one flat look everywhere: level yellow, ink type,
 * no border, glow or arrow. The only yellow button on screen. Used in the
 * hero, as the floating button (desktop) and in the phone bar.
 */
export function QuoteCta({variant, className = ''}: {variant: Variant; className?: string}) {
  return (
    <button
      type="button"
      onClick={() => quoteStore.open()}
      className={`quote-cta pointer-events-auto inline-flex items-center justify-center rounded-full bg-level text-ink ${SIZE[variant]} ${className}`}
    >
      {hero.quote}
    </button>
  );
}

/**
 * Desktop, bottom right: a small round call button, on the hero and all the
 * way down (hidden during the tour), and to its left the quote button once
 * the hero's own has gone.
 */
export function FloatingQuote() {
  return (
    <div className="corner-actions fixed right-[3vw] bottom-[calc(3.5vh+33px)] z-[45] flex items-center gap-3 max-md:hidden">
      <div className="quote-float">
        <QuoteCta variant="float" />
      </div>
      <a
        href={contact.phoneHref}
        aria-label={`Zadzwoń: ${contact.phone}`}
        title={contact.phone}
        className="call-dot grid size-9 place-items-center rounded-full border border-white/30 bg-ink/50 text-[#f7f5f1] backdrop-blur-md transition-colors duration-200 hover:border-white/60 hover:bg-ink/75"
      >
        <PhoneIcon size={16} />
      </a>
    </div>
  );
}
