import {contact} from '../content';
import {PhoneIcon} from './PhoneIcon';

/** Below 900 px: a full-width call bar fixed to the bottom (hidden during the tour). */
export function MobileBar() {
  return (
    <div className="mobile-bar blur-under fixed inset-x-0 bottom-0 z-40 border-t border-bone/10 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] min-[900px]:hidden">
      <a
        href={contact.phoneHref}
        className="label btn-glass btn-fx flex h-12 items-center justify-center gap-2 rounded-full text-[11px] text-bone"
      >
        <PhoneIcon size={15} />
        Zadzwoń: {contact.phone}
      </a>
    </div>
  );
}
