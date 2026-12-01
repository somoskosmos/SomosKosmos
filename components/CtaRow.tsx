import { SITE, type Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';

// CTA de las páginas internas, igual que la home (Fede, 01/12/2026):
// principal = "Iniciar un proyecto" → /brief/ (no hay /en/brief/: pathFor manda EN a /brief/),
// secundario = llamada de 20 min en Calendly, y el email debajo.
// data-event es el nombre del evento de medición (brief_click / calendly_click / email_click), ver seo/medicion.md.
export const CTA_LABELS = {
  es: { start: 'Iniciar un proyecto', call: 'Agendá una llamada de 20 min', emailPrefix: 'Escribinos a' },
  en: { start: 'Start a project', call: 'Book a 20-min call', emailPrefix: 'Email us at' },
} as const;

export function CtaRow({
  locale,
  note,
  align = 'start',
}: {
  locale: Locale;
  note?: string;
  align?: 'start' | 'center';
}) {
  const labels = CTA_LABELS[locale];
  return (
    <div className={`flex flex-col gap-3 ${align === 'center' ? 'items-center text-center' : 'items-start'}`}>
      <div className="flex flex-wrap gap-3">
        <a href={pathFor(locale, ['brief'])} data-cta="brief" data-event="brief_click" className="btn-primary">
          {labels.start}
        </a>
        <a
          href={SITE.calendlyUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-cta="calendly"
          data-event="calendly_click"
          className="btn-ghost"
        >
          {labels.call}
        </a>
      </div>
      <p className="text-sm text-fg-muted">
        {/* El email va en minúsculas y sin cortes: en 360 px la línea se parte antes del email, no adentro. */}
        {labels.emailPrefix}{' '}
        <a href={`mailto:${SITE.email}`} data-cta="email" data-event="email_click" className="link normal-case whitespace-nowrap">
          {SITE.email}
        </a>
      </p>
      {note ? <p className="text-sm text-fg-muted">{note}</p> : null}
    </div>
  );
}
