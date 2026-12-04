import type {CSSProperties, ReactNode} from 'react';
import {contact, cta, howWeWork, pricing, project, reviews, services, stages} from '../content';
import {quoteStore} from '../lib/quote';
import {useReveals} from '../hooks/useReveals';
import {BeforeAfter} from './BeforeAfter';
import {Process} from './Process';

/** Rows a stage window links to get `cennik-<stage id>`, e.g. `cennik-plytki`. */
const rowId = (label: string) => {
  const stage = stages.find((s) => s.priceRow === label);
  return stage ? `cennik-${stage.id}` : undefined;
};

const d = (ms: number) => ({'--d': `${ms}ms`}) as CSSProperties;

/** Section head on ivory: a graduated rule, a numbered label, then the title. */
function Head({n, eyebrow, title, aside}: {n: string; eyebrow: string; title: [string, string]; aside?: ReactNode}) {
  return (
    <div>
      <div data-reveal className="ruler text-marble" aria-hidden />
      <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p data-reveal className="label flex items-center gap-2 text-ink/60">
            <span className="inline-block h-2 w-5 rounded-full bg-level" aria-hidden />
            {n} · {eyebrow}
          </p>
          <h2 data-reveal style={d(80)} className="display mt-4 text-[clamp(24px,3.2vw,60px)] text-marble">
            {title[0]}
            <br />
            <em>{title[1]}</em>
          </h2>
        </div>
        {aside && (
          <div data-reveal style={d(160)} className="md:col-span-4 md:justify-self-end">
            {aside}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * After the film unpins: an ivory sheet with rounded shoulders rises over the
 * finished bathroom, holding the project, the other services, the process,
 * the price list, reviews and a last call to action.
 */
export function Showcase() {
  const ref = useReveals<HTMLElement>();

  return (
    <section
      ref={ref}
      id="realizacja"
      className="on-light relative z-10 -mt-[12svh] rounded-t-[clamp(28px,4vw,64px)] bg-bone px-5 pt-[clamp(72px,12vh,140px)] pb-[clamp(64px,10vh,120px)] text-ink md:px-10"
    >
      <div className="mx-auto max-w-[1680px]">
        {/* ---- Realizacja ------------------------------------------------ */}
        <Head
          n="01"
          eyebrow={project.eyebrow}
          title={project.title as [string, string]}
          aside={<p className="max-w-[36ch] text-[15px] leading-[1.6] text-ink/70 md:text-[16px]">Przeciągnij suwak: ta sama łazienka przed skuciem i po odbiorze.</p>}
        />

        <div data-reveal className="mt-[clamp(28px,5vh,56px)]">
          <BeforeAfter
            before={project.before}
            after={project.after}
            alt={['Łazienka przed remontem: skute ściany i wylewka', 'Ta sama łazienka po remoncie: zielony kamień, lustro LED, kabina walk-in']}
          />
        </div>

        <dl className="mt-6 grid gap-x-8 gap-y-5 border-b border-ink/10 pb-6 md:grid-cols-12">
          {project.facts.map(([k, v], i) => (
            <div key={k} data-reveal style={d(i * 90)} className={i === 0 ? 'md:col-span-6' : 'md:col-span-3'}>
              <dt className="label text-ink/55">{k}</dt>
              <dd className="mt-1.5 text-[15px] leading-[1.5] font-medium md:text-[16px]">{v}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-6 grid grid-cols-3 gap-3 md:gap-5">
          {project.strip.map((s, i) => (
            <li key={s.label} data-reveal style={d(i * 110)}>
              <figure>
                <div className="aspect-[16/10] overflow-hidden rounded-[14px] bg-stone md:rounded-[20px]">
                  <img src={s.image} alt={s.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </div>
                <figcaption className="label mt-2.5 flex items-center gap-2 text-ink/60">
                  <span className="inline-block h-px w-4 bg-ink/40" aria-hidden />
                  {s.label}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <div
          data-reveal
          className="mt-[clamp(28px,5vh,48px)] flex flex-col gap-5 rounded-[24px] bg-bone-2 px-6 py-6 md:flex-row md:items-center md:justify-between md:px-9 md:py-7"
        >
          <div className="flex items-center gap-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-level" aria-hidden>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
              </svg>
            </span>
            <div>
              <p className="display text-[clamp(18px,1.7vw,26px)]">{project.instagram.title}</p>
              <p className="mt-1.5 text-[15px] text-ink/65 md:text-[16px]">{project.instagram.body}</p>
            </div>
          </div>
          <a
            href={contact.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="glint label inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-ink px-7 text-bone transition-colors hover:bg-graphite"
          >
            <span className="relative z-10">{project.instagram.cta} ↗</span>
          </a>
        </div>

        {/* ---- Pozostałe usługi ------------------------------------------- */}
        <div id="uslugi" className="mt-[clamp(80px,14vh,160px)]">
          <Head n="02" eyebrow={services.eyebrow} title={['Nie tylko', 'łazienki']} />
          <div className="mt-[clamp(28px,5vh,56px)] grid gap-5 md:grid-cols-12">
            {services.items.map((s, i) => (
              <article
                key={s.title.join(' ')}
                data-reveal
                style={d(i * 110)}
                className={`relative flex flex-col overflow-hidden rounded-[28px] p-7 md:p-10 ${
                  i === 0 ? 'min-h-[320px] bg-ink text-bone md:col-span-7' : 'bg-bone-2 md:col-span-5 md:self-end'
                }`}
              >
                <p className={`label ${i === 0 ? 'text-bone/55' : 'text-ink/55'}`}>0{i + 1}</p>
                <h3 className={`display mt-3 ${i === 0 ? 'text-[clamp(22px,2.6vw,44px)]' : 'text-[clamp(20px,2vw,32px)]'}`}>
                  {s.title[0]}
                  <br />
                  <em className={i === 0 ? '!bg-none !text-level' : ''}>{s.title[1]}</em>
                </h3>
                <p className={`mt-4 max-w-[44ch] text-[15px] leading-[1.6] md:text-[16px] ${i === 0 ? 'text-bone/70' : 'text-ink/70'}`}>{s.body}</p>
                {s.list.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-2 pt-8">
                    {s.list.map((l) => (
                      <li key={l} className="label rounded-full border border-bone/20 px-3.5 py-2 text-bone/85">
                        {l}
                      </li>
                    ))}
                  </ul>
                )}
                {i === 0 && <div className="ruler pointer-events-none absolute inset-x-0 top-0 text-level" aria-hidden />}
              </article>
            ))}
          </div>
        </div>

        {/* ---- Jak pracujemy ---------------------------------------------- */}
        <div id="proces" className="mt-[clamp(80px,14vh,160px)]">
          <Head n="03" eyebrow={howWeWork.eyebrow} title={howWeWork.title as [string, string]} />
          <div className="mt-[clamp(36px,6vh,72px)] grid gap-10 md:grid-cols-12">
            <div className="md:col-span-7 md:col-start-5">
              <Process />
            </div>
          </div>
        </div>

        {/* ---- Cennik ----------------------------------------------------- */}
        <div id="cennik" className="mt-[clamp(80px,14vh,160px)] scroll-mt-20">
          <Head n="04" eyebrow={pricing.eyebrow} title={pricing.title as [string, string]} />
          <div data-reveal className="fab-gutter mt-[clamp(28px,5vh,56px)] overflow-hidden rounded-[24px] bg-bone-2">
            <table className="w-full text-left">
              <caption className="sr-only">Cennik robocizny</caption>
              <thead>
                <tr className="label text-ink/55">
                  <th scope="col" className="px-5 pt-5 pb-3 font-normal md:px-8">
                    Usługa
                  </th>
                  <th scope="col" className="px-5 pt-5 pb-3 text-right font-normal md:px-8">
                    Cena robocizny
                  </th>
                </tr>
              </thead>
              <tbody>
                {pricing.rows.map(([k, v]) => (
                  <tr
                    key={k}
                    id={rowId(k)}
                    className="scroll-mt-[35svh] border-t border-ink/10 transition-colors hover:bg-bone"
                  >
                    <th scope="row" className="px-5 py-4 text-[15px] font-medium md:px-8 md:py-5 md:text-[16px]">
                      {k}
                    </th>
                    <td className="px-5 py-4 text-right whitespace-nowrap md:px-8 md:py-5">
                      <span className="text-[12px] text-ink/55">od </span>
                      <span className="font-display text-[18px] font-bold tabular-nums md:text-[22px]">{v.replace(/^od /, '')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p data-reveal className="mt-4 flex items-center gap-2 text-[15px] text-ink/65 md:text-[16px]">
            <span className="inline-block h-2 w-5 shrink-0 rounded-full bg-level" aria-hidden />
            {pricing.note}
          </p>
        </div>

        {/* ---- Opinie ----------------------------------------------------- */}
        <div className="mt-[clamp(80px,14vh,160px)]">
          <Head n="05" eyebrow={reviews.eyebrow} title={['Co mówią', 'klienci']} />
          <ul className="mt-[clamp(28px,5vh,56px)] grid gap-5 md:grid-cols-3">
            {reviews.items.map((r, i) => (
              <li key={r.name} data-reveal style={d(i * 110)} className="flex flex-col rounded-[24px] bg-bone-2 p-7">
                <p className="display text-[44px] leading-none text-level-deep" aria-hidden>
                  „
                </p>
                <blockquote className="mt-1 text-[17px] leading-[1.5] font-medium">{r.quote}</blockquote>
                <p className="label mt-auto pt-6 text-ink/60">
                  {r.name} · {r.place}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* ---- CTA -------------------------------------------------------- */}
        <div
          data-reveal
          className="relative mt-[clamp(64px,10vh,120px)] flex flex-col gap-6 overflow-hidden rounded-[28px] bg-ink px-6 py-8 text-bone md:flex-row md:items-center md:justify-between md:px-10 md:py-9"
        >
          <div className="ruler pointer-events-none absolute inset-x-0 bottom-0 text-level" aria-hidden />
          <p className="display text-[clamp(22px,2.4vw,40px)]">
            {cta.title[0]} <em className="!bg-none !text-level">{cta.title[1]}</em>
          </p>
          <button
            type="button"
            onClick={() => quoteStore.open('Łazienka')}
            className="glint label h-13 shrink-0 rounded-full bg-level px-8 py-4 text-ink"
          >
            <span className="relative z-10">{cta.button}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
