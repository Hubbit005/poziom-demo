import {useState, type CSSProperties, type FormEvent} from 'react';
import {brand, contact, footer} from '../content';
import {useFitText} from '../hooks/useFitText';
import {useReveals} from '../hooks/useReveals';
import {glide} from './Nav';

export function Footer() {
  const ref = useReveals<HTMLElement>();
  const word = useFitText<HTMLSpanElement>();
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'idle' | 'bad' | 'ok'>('idle');

  // Demo: validates the number and sends nothing.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/[\s()-]/g, '').replace(/^(\+48|0048)/, '');
    setState(/^\d{9}$/.test(digits) ? 'ok' : 'bad');
  };

  return (
    <footer ref={ref} id="kontakt" className="relative overflow-hidden bg-marble px-5 pt-[clamp(64px,10vh,120px)] pb-8 text-bone max-md:pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:px-10 md:pb-[120px]">
      <div className="mx-auto max-w-[1680px]">
        <div className="grid gap-10 md:grid-cols-12">
          <div data-reveal className="md:col-span-5">
            <p className="display text-[clamp(26px,2.6vw,42px)]">
              {footer.callback[0]} <em>{footer.callback[1]}</em>
            </p>
            {state === 'ok' ? (
              <p className="mt-6 max-w-[440px] border-b border-level/50 pb-3 text-[14px] text-bone/85" role="status">
                Dziękujemy. Oddzwonimy w ciągu 24 godzin.
              </p>
            ) : (
              <form className="mt-6 max-w-[440px]" onSubmit={submit} noValidate>
                <div className="flex items-center border-b border-bone/25 pb-2 focus-within:border-level">
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (state === 'bad') setState('idle');
                    }}
                    placeholder="Twój numer telefonu"
                    aria-label="Numer telefonu"
                    aria-invalid={state === 'bad'}
                    className="min-w-0 flex-1 bg-transparent py-2 text-[14px] text-bone placeholder:text-bone/40 focus:outline-none"
                  />
                  <button type="submit" className="label shrink-0 text-bone/80 hover:text-level">
                    Oddzwońcie
                  </button>
                </div>
                {state === 'bad' && (
                  <p className="mt-2 text-[12px] text-[#ff9a7f]" role="alert">
                    Podaj numer telefonu (9 cyfr).
                  </p>
                )}
              </form>
            )}
          </div>

          {footer.columns.map(([title, links], i) => (
            <div key={title} data-reveal style={{'--d': `${(i + 1) * 90}ms`} as CSSProperties} className="md:col-span-2">
              <p className="label text-bone/65">{title}</p>
              <ul className="mt-4 space-y-2.5">
                {links.map(([l, href]) => (
                  <li key={l}>
                    <a href={href} onClick={glide} className="text-[15px] text-bone/80 transition-colors hover:text-level md:text-[16px]">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div data-reveal style={{'--d': '270ms'} as CSSProperties} className="md:col-span-3">
            <p className="label text-bone/65">Kontakt</p>
            <address className="mt-4 space-y-2.5 text-[15px] text-bone/80 not-italic md:text-[16px]">
              <p>
                {contact.street}
                <br />
                {contact.city}
              </p>
              <p>
                <a href={contact.phoneHref} className="transition-colors hover:text-level">
                  {contact.phone}
                </a>
              </p>
              <p>
                <a href={`mailto:${contact.email}`} className="transition-colors hover:text-level">
                  {contact.email}
                </a>
              </p>
              <p>
                <a href={contact.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-level">
                  Instagram ↗
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-[clamp(56px,10vh,120px)]" aria-hidden>
          <span ref={word} className="display inline-block leading-[0.8] whitespace-nowrap text-bone">
            {brand.name}
          </span>
        </div>
        {/* The level line under the wordmark */}
        <div className="relative mt-5 h-px bg-level/70" aria-hidden>
          <span className="absolute top-1/2 left-1/2 h-2.5 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border border-level bg-marble">
            <span className="absolute top-1/2 left-1/2 h-1.5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-level" />
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-bone/10 pt-6 text-[11.5px] text-bone/65 md:flex-row md:justify-between">
          <p>
            © 2026 {brand.name} · {brand.owner}
          </p>
          <p className="max-w-[60ch]">{footer.demo}</p>
        </div>
      </div>
    </footer>
  );
}
