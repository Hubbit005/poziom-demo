import type {CSSProperties} from 'react';

/**
 * A spirit-level vial: a rounded tube with two centre marks and a yellow
 * bubble. `at` places the bubble along the tube (0 = left end, 0.5 = level).
 */
export function Vial({at = 0.5, className = '', style}: {at?: number; className?: string; style?: CSSProperties}) {
  return (
    <span
      aria-hidden
      style={style}
      className={`relative inline-block h-3.5 w-[min(240px,50vw)] rounded-full border border-current/30 bg-current/[0.04] ${className}`}
    >
      <span className="absolute top-0 bottom-0 left-[calc(50%-14px)] w-px bg-current/40" />
      <span className="absolute top-0 bottom-0 left-[calc(50%+14px)] w-px bg-current/40" />
      <span
        className="absolute top-1/2 h-2 w-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-level shadow-[0_0_10px_rgb(245_196_0/0.6)] transition-[left] duration-500 ease-silk"
        style={{left: `calc(13px + (100% - 26px) * ${at})`}}
      />
    </span>
  );
}
