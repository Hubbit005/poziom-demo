import {contact} from '../content';
import {PhoneIcon} from './PhoneIcon';
import {QuoteCta} from './QuoteCta';

/** Phones only: a fixed bar at the bottom (hidden during the tour). Call is the narrow third, quote the wide two. */
export function MobileBar() {
  return (
    <div className="mobile-bar fixed inset-x-0 bottom-0 z-40 border-t border-bone/10 bg-ink/92 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
      <div className="grid grid-cols-[1fr_2fr] gap-3">
        <a
          href={contact.phoneHref}
          className="label flex h-12 items-center justify-center gap-2 rounded-full border border-bone/25 text-[11px] text-bone"
        >
          <PhoneIcon size={15} />
          Zadzwoń
        </a>
        <QuoteCta variant="bar" />
      </div>
    </div>
  );
}
