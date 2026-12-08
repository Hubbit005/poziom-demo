import {contact} from '../content';
import {PhoneIcon} from './PhoneIcon';

/** Desktop, bottom right: a small round call button (hidden during the tour). */
export function CallDot() {
  return (
    <div className="corner-actions fixed right-[round(3vw,1px)] bottom-[calc(round(3.5vh,1px)+33px)] z-[45] max-md:hidden">
      <a
        href={contact.phoneHref}
        aria-label={`Zadzwoń: ${contact.phone}`}
        title={contact.phone}
        className="call-dot btn-glass btn-fx grid size-9 place-items-center rounded-full text-[#f7f5f1]"
      >
        <PhoneIcon size={16} />
      </a>
    </div>
  );
}
