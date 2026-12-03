import {useSyncExternalStore} from 'react';

/**
 * The quote drawer's open state, shared by every "Wycena" button. A button
 * may preselect the kind of work (the stage cards pick "Łazienka").
 */

type State = {open: boolean; kind: string | null; at: number};

let state: State = {open: false, kind: null, at: 0};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const quoteStore = {
  open(kind: string | null = null) {
    state = {open: true, kind, at: Date.now()};
    emit();
  },
  close() {
    state = {...state, open: false};
    emit();
  },
};

export const useQuote = () => useSyncExternalStore(subscribe, () => state);
