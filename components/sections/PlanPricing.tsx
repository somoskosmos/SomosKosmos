import type { Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import { getPlans, showPrices } from '@/content/plans';

// Planes y precios "desde" de la home (content/plans.ts), para /services/websites/.
// Branding, contenido y automatizaciones siguen con <Pricing> (cotizan por alcance).
const COPY = {
  es: {
    eyebrow: 'Inversión',
    quote: 'Cotizamos cada proyecto por alcance. Te pasamos el número en la primera llamada.',
    payment: 'Pago en transferencia: 50% al comenzar, 50% al entregar.',
  },
  en: {
    eyebrow: 'Investment',
    quote: "We quote every project by scope. We'll give you the number on the first call.",
    payment: 'Bank transfer: 50% at kickoff, 50% at delivery.',
  },
} as const;

export function PlanPricing({ locale, h2 }: { locale: Locale; h2: string }) {
  const c = COPY[locale];
  const brief = pathFor(locale, ['brief']);
  return (
    <section className="section" id="pricing">
      <div className="container">
        <span className="eyebrow block mb-3">{c.eyebrow}</span>
        <h2 className="text-3xl md:text-5xl">{h2}</h2>
        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" role="list">
          {getPlans(locale).map((p) => (
            <li key={p.id} className="min-w-0 flex flex-col rounded-lg p-6 text-ink" style={{ background: p.color }}>
              <p className="text-sm">
                <span className="mr-2">{p.num}</span>
                {p.top}
              </p>
              <h3 className="font-display text-3xl mt-6">{p.name}</h3>
              <p className="mt-3">{p.lead}</p>
              <ul className="mt-4 text-sm list-disc pl-5 space-y-1">
                {p.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                {/* Espacio no separable antes del €: "300 €/mes" no se corta entre número y moneda. */}
                {showPrices ? <p className="font-display text-2xl">{p.price.replace(/ €/g, '\u00a0€')}</p> : null}
                <a href={`${brief}?plan=${p.id}`} data-plan={p.id} data-cta={`plan-${p.id}`} data-event="brief_click" className="mt-3 inline-block font-semibold underline underline-offset-4">
                  {p.cta}
                </a>
              </div>
            </li>
          ))}
        </ul>
        {showPrices ? null : <p className="font-display text-xl md:text-2xl text-fg mt-8">{c.quote}</p>}
        <p className="text-sm text-fg-muted mt-6">{c.payment}</p>
      </div>
    </section>
  );
}
