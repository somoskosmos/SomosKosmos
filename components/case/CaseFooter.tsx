import Link from 'next/link';
import { SITE, type Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';

// Pie de las páginas oscuras de casos: la línea "© 2026 Somos Kosmos" del diseño de Coti más los
// enlaces internos del footer general (servicios, privacidad, email), en gris sobre negro.
const COPY = {
  es: {
    nav: 'Enlaces del pie', privacy: 'Privacidad',
    links: [['Diseño web', 'websites'], ['Branding', 'branding'], ['Contenido para redes', 'content-motion'], ['Automatizaciones', 'systems-automation']],
  },
  en: {
    nav: 'Footer links', privacy: 'Privacy',
    links: [['Web design', 'websites'], ['Branding', 'branding'], ['Social content', 'content-motion'], ['Automation', 'systems-automation']],
  },
} as const;

export function CaseFooter({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  return (
    <footer className="cs-foot">
      <nav aria-label={c.nav}>
        {c.links.map(([label, slug]) => (
          <Link key={slug} href={pathFor(locale, ['services', slug])}>{label}</Link>
        ))}
        <Link href={pathFor('es', ['privacidad'])}>{c.privacy}</Link>
        <a href={`mailto:${SITE.email}`} data-event="email_click">{SITE.email}</a>
      </nav>
      <p>© 2026 Somos Kosmos</p>
    </footer>
  );
}
