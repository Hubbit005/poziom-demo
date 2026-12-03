import {pause, resume, stop, useAutoplay} from '../lib/autoplay';

/**
 * While the tour plays: pause / resume and close, bottom right. On phones it
 * sits just above the call bar. `data-autoplay-ui` keeps taps here from
 * counting as the user taking over.
 */
export function AutoplayControls() {
  const status = useAutoplay();
  if (status === 'off') return null;
  const paused = status === 'paused';

  return (
    <div
      data-autoplay-ui
      role="group"
      aria-label="Automatyczne odtwarzanie"
      className="fixed right-6 bottom-6 z-50 flex items-center gap-2 max-md:right-4 max-md:bottom-[calc(5.25rem+env(safe-area-inset-bottom))]"
    >
      <button
        type="button"
        onClick={() => (paused ? resume() : pause())}
        aria-pressed={paused}
        className="label flex h-10 items-center gap-2 rounded-full border border-bone/25 bg-ink/55 px-4 text-bone backdrop-blur-md transition-colors hover:bg-ink/75"
      >
        <span aria-hidden>{paused ? '▶' : '❚❚'}</span>
        {paused ? 'Wznów' : 'Pauza'}
      </button>
      <button
        type="button"
        onClick={() => stop()}
        aria-label="Zakończ automatyczne odtwarzanie"
        className="grid size-10 place-items-center rounded-full border border-bone/25 bg-ink/55 text-[14px] text-bone backdrop-blur-md transition-colors hover:bg-ink/75"
      >
        ✕
      </button>
    </div>
  );
}
