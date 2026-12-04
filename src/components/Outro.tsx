import {type Ref} from 'react';
import {outro} from '../content';

/** The last line, over the finished bathroom. Lines rise out of masks (driven by the Stage). */
export function Outro({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div
      ref={ref}
      style={{visibility: 'hidden'}}
      className="pointer-events-none absolute inset-0 z-20 grid place-items-center px-5 text-center"
    >
      <p className="display text-[clamp(24px,4.4vw,84px)]">
        <span className="block overflow-hidden pb-[0.08em]">
          <span data-line className="block text-bone [transform:translate3d(0,110%,0)]">
            {outro.line1}
          </span>
        </span>
        <span className="block overflow-hidden pb-[0.12em]">
          <span data-line className="block text-level [transform:translate3d(0,110%,0)]">
            {outro.line2}
          </span>
        </span>
      </p>
    </div>
  );
}
