import {useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode} from 'react';
import {quote} from '../content';
import {quoteStore, useQuote} from '../lib/quote';

type Photo = {id: string; url: string; name: string};
type Fields = {kind: string; area: string; town: string; term: string; name: string; phone: string};
type Errors = Partial<Record<keyof Fields | 'photos', string>>;

const EMPTY: Fields = {kind: '', area: '', town: '', term: '', name: '', phone: ''};
const MAX_PHOTOS = 8;
const MAX_MB = 15;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.kind) e.kind = 'Wybierz rodzaj prac.';
  const area = Number(f.area.replace(',', '.'));
  if (!f.area.trim()) e.area = 'Podaj metraż.';
  else if (!Number.isFinite(area) || area <= 0 || area > 2000) e.area = 'Podaj metraż w m², np. 6,5.';
  if (f.town.trim().length < 2) e.town = 'Podaj miejscowość.';
  if (!f.term) e.term = 'Wybierz planowany termin.';
  if (f.name.trim().length < 2) e.name = 'Podaj imię.';
  const digits = f.phone.replace(/[\s()-]/g, '').replace(/^(\+48|0048)/, '');
  if (!/^\d{9}$/.test(digits)) e.phone = 'Podaj numer telefonu (9 cyfr).';
  return e;
}

/**
 * Slide-in quote request from the right. A demo: validates every field,
 * previews the photos locally and sends nothing.
 */
export function QuoteDrawer() {
  const {open, kind, at} = useQuote();
  const [f, setF] = useState<Fields>(EMPTY);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(null);

  // Each open: preselect the kind of work, start fresh after a sent request.
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    if (sent) {
      setSent(false);
      setF(EMPTY);
      setPhotos([]);
      setTried(false);
      setErrors({});
    }
    if (kind) setF((cur) => ({...cur, kind}));
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(), 450);
    return () => window.clearTimeout(t);
  }, [open, at]);

  useEffect(() => {
    if (!open && opener.current instanceof HTMLElement) opener.current.focus();
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && quoteStore.close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const set = (k: keyof Fields, v: string) => {
    const next = {...f, [k]: v};
    setF(next);
    if (tried) setErrors((cur) => ({...validate(next), photos: cur.photos}));
  };

  const addPhotos = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    const ok = files.filter((file) => file.type.startsWith('image/') && file.size <= MAX_MB * 1024 * 1024);
    const room = MAX_PHOTOS - photos.length;
    const added = ok.slice(0, Math.max(0, room)).map((file) => ({
      id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }));
    setPhotos((cur) => [...cur, ...added]);
    let msg: string | undefined;
    if (ok.length < files.length) msg = `Dodaj zdjęcia (JPG, PNG, HEIC) do ${MAX_MB} MB.`;
    if (ok.length > room) msg = `Maksymalnie ${MAX_PHOTOS} zdjęć.`;
    setErrors((cur) => ({...cur, photos: msg}));
  };

  const removePhoto = (id: string) =>
    setPhotos((cur) => {
      const p = cur.find((x) => x.id === id);
      if (p) URL.revokeObjectURL(p.url);
      return cur.filter((x) => x.id !== id);
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      panel.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // Demo: nothing is sent anywhere.
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setSent(true);
  };

  return (
    <>
      {/* Scrim */}
      <div
        aria-hidden
        onClick={() => quoteStore.close()}
        className={`fixed inset-0 z-50 bg-ink/60 backdrop-blur-[2px] transition-opacity duration-700 ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />

      <aside
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Bezpłatna wycena"
        aria-hidden={!open}
        inert={!open}
        data-lenis-prevent
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[500px] flex-col bg-marble text-bone transition-transform duration-[900ms] ease-drawer ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-bone/10 px-6 py-5 md:px-7">
          <p className="display text-[30px]">
            {quote.title[0]} <em>{quote.title[1]}</em>
          </p>
          <button type="button" onClick={() => quoteStore.close()} className="label p-2 text-bone/70 hover:text-bone">
            Zamknij ✕
          </button>
        </div>

        {sent ? (
          <div className="grid flex-1 place-items-center px-7 text-center" role="status">
            <div>
              <span className="mx-auto mb-6 block h-3 w-24 rounded-full border border-bone/30 p-[2px]">
                <span className="mx-auto block h-full w-6 rounded-full bg-level" />
              </span>
              <p className="display text-[clamp(32px,6vw,44px)]">
                Dziękujemy. <em>Oddzwonimy</em> w ciągu 24 godzin.
              </p>
              <p className="mt-4 text-[12.5px] text-bone/65">{quote.demo}</p>
              <button type="button" onClick={() => quoteStore.close()} className="label mt-8 h-12 rounded-full bg-bone px-8 text-ink">
                Zamknij
              </button>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 md:px-7">
              <Field label="Rodzaj prac" error={errors.kind} as="fieldset">
                <div className="grid grid-cols-2 gap-2">
                  {quote.kinds.map((k, i) => (
                    <label
                      key={k}
                      className={`flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 text-[13.5px] transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-level ${
                        f.kind === k ? 'border-level bg-level text-ink' : 'border-bone/15 text-bone/80 hover:border-bone/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="kind"
                        value={k}
                        data-autofocus={i === 0 ? '' : undefined}
                        checked={f.kind === k}
                        onChange={() => set('kind', k)}
                        className="sr-only"
                      />
                      <span className={`size-2 rounded-full ${f.kind === k ? 'bg-ink' : 'bg-bone/25'}`} aria-hidden />
                      {k}
                    </label>
                  ))}
                </div>
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Metraż" id="q-area" error={errors.area}>
                  <div className="relative">
                    <input
                      id="q-area"
                      name="area"
                      inputMode="decimal"
                      autoComplete="off"
                      placeholder="np. 6,5"
                      value={f.area}
                      onChange={(e) => set('area', e.target.value)}
                      aria-invalid={!!errors.area}
                      className={inputCls(!!errors.area) + ' pr-10'}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-[13px] text-bone/45">m²</span>
                  </div>
                </Field>
                <Field label="Miejscowość" id="q-town" error={errors.town}>
                  <input
                    id="q-town"
                    name="town"
                    autoComplete="address-level2"
                    placeholder="Gorzów Wlkp."
                    value={f.town}
                    onChange={(e) => set('town', e.target.value)}
                    aria-invalid={!!errors.town}
                    className={inputCls(!!errors.town)}
                  />
                </Field>
              </div>

              <Field label="Planowany termin" id="q-term" error={errors.term}>
                <select
                  id="q-term"
                  name="term"
                  value={f.term}
                  onChange={(e) => set('term', e.target.value)}
                  aria-invalid={!!errors.term}
                  className={inputCls(!!errors.term) + ' appearance-none'}
                >
                  <option value="" disabled>
                    Wybierz…
                  </option>
                  {quote.terms.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Zdjęcia pomieszczenia" hint={`opcjonalnie, do ${MAX_PHOTOS}`} error={errors.photos}>
                <div className="grid grid-cols-4 gap-2">
                  {photos.map((p) => (
                    <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-ink-3">
                      <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removePhoto(p.id)}
                        aria-label={`Usuń zdjęcie ${p.name}`}
                        className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-ink/80 text-[12px] text-bone"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {photos.length < MAX_PHOTOS && (
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-bone/25 text-bone/60 transition-colors hover:border-level hover:text-level has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-level">
                      <input type="file" name="photos" accept="image/*" multiple onChange={addPhotos} className="sr-only" />
                      <span className="text-[22px] leading-none">+</span>
                      <span className="label text-[9px]">Dodaj</span>
                    </label>
                  )}
                </div>
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Imię" id="q-name" error={errors.name}>
                  <input
                    id="q-name"
                    name="name"
                    autoComplete="given-name"
                    value={f.name}
                    onChange={(e) => set('name', e.target.value)}
                    aria-invalid={!!errors.name}
                    className={inputCls(!!errors.name)}
                  />
                </Field>
                <Field label="Telefon" id="q-phone" error={errors.phone}>
                  <input
                    id="q-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="500 600 700"
                    value={f.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    aria-invalid={!!errors.phone}
                    className={inputCls(!!errors.phone)}
                  />
                </Field>
              </div>
            </div>

            <div className="border-t border-bone/10 px-6 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:px-7">
              <button type="submit" className="glint label h-13 w-full rounded-full bg-level py-4 text-ink">
                <span className="relative z-10">Wyślij prośbę o wycenę</span>
              </button>
              <p className="mt-3 text-center text-[11px] text-bone/65">{quote.demo}</p>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}

const inputCls = (bad: boolean) =>
  `h-11 w-full rounded-xl border bg-ink-3 px-3.5 text-[14px] text-bone placeholder:text-bone/30 focus:outline-none focus:ring-2 focus:ring-level ${
    bad ? 'border-[#ff7a59]' : 'border-bone/15'
  }`;

function Field({
  label,
  id,
  hint,
  error,
  as,
  children,
}: {
  label: string;
  id?: string;
  hint?: string;
  error?: string;
  as?: 'fieldset';
  children: ReactNode;
}) {
  const head = (
    <span className="label mb-2 flex items-baseline justify-between text-bone/70">
      <span>{label}</span>
      {hint && <span className="text-bone/55 normal-case tracking-normal">{hint}</span>}
    </span>
  );
  const err = error && (
    <p className="mt-1.5 text-[12px] text-[#ff9a7f]" role="alert">
      {error}
    </p>
  );
  if (as === 'fieldset')
    return (
      <fieldset>
        <legend className="w-full">{head}</legend>
        {children}
        {err}
      </fieldset>
    );
  return (
    <div>
      {id ? (
        <label htmlFor={id} className="block">
          {head}
        </label>
      ) : (
        head
      )}
      {children}
      {err}
    </div>
  );
}
