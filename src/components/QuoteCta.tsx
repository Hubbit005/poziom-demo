import {hero} from '../content';
import {quoteStore} from '../lib/quote';

type Variant = 'hero' | 'float' | 'bar';

const SIZE: Record<Variant, string> = {
  hero: 'h-[52px] px-7',
  float: 'h-[52px] px-7',
  bar: 'h-12 w-full px-4',
};

/**
 * The page's main action, one look everywhere: level yellow, ink type, a
 * yellow glow and a thin dark ring so it holds on the film and on ivory.
 * Used in the hero, as the floating button (desktop) and in the phone bar.
 */
export function QuoteCta({variant, className = ''}: {variant: Variant; className?: string}) {
  return (
    <button
      type="button"
      onClick={() => quoteStore.open()}
      className={`quote-cta glint label pointer-events-auto inline-flex items-center justify-center rounded-full bg-level text-[12px] text-ink ${SIZE[variant]} ${className}`}
    >
      <span className="relative z-10">
        {hero.quote} <span aria-hidden>→</span>
      </span>
    </button>
  );
}

/** Desktop: the quote button pinned bottom right once the hero's own has gone. */
export function FloatingQuote() {
  return (
    <div className="quote-float fixed right-8 bottom-8 z-[45] max-md:hidden">
      <QuoteCta variant="float" />
    </div>
  );
}
