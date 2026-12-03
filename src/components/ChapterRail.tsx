import {type Ref} from 'react';
import {stages} from '../content';

/**
 * A thin vertical rail on the right edge: one tick per stage of the
 * renovation, the current one lit with its name, and a level-yellow line
 * filling as the camera travels. `--fill`, `[data-on]` and `[data-quiet]` (the
 * stage name steps aside while a right-hand stage window is open) are written
 * by the Stage.
 */
export function ChapterRail({ref}: {ref?: Ref<HTMLDivElement>}) {
  return (
    <div
      ref={ref}
      aria-hidden
      style={{opacity: 0}}
      className="pointer-events-none absolute top-1/2 right-6 z-20 -translate-y-1/2 transition-opacity duration-700 max-md:hidden"
    >
      <div className="relative flex h-[38vh] flex-col justify-between pr-4">
        <span className="absolute top-0 right-0 h-full w-px bg-bone/15" />
        <span className="absolute top-0 right-0 h-full w-px origin-top bg-level [transform:scaleY(var(--fill,0))]" />
        {stages.map((s) => (
          <div key={s.id} data-ch className="group flex items-center justify-end gap-3">
            <span className="label translate-x-2 rounded-full bg-ink/70 px-2 py-1 text-bone opacity-0 transition-all duration-700 ease-silk group-data-[on]:translate-x-0 group-data-[on]:opacity-100 in-data-[quiet]:opacity-0!">
              {s.name.join(' ')}
            </span>
            <span className="label text-bone/50 transition-colors duration-500 group-data-[on]:text-level">{s.index}</span>
            <span className="absolute right-0 h-px w-2 bg-bone/40 transition-all duration-500 group-data-[on]:w-4 group-data-[on]:bg-level" />
          </div>
        ))}
      </div>
    </div>
  );
}
