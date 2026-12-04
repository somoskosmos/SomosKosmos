import Link from 'next/link';
import { SITE, type Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';

// Footer de la v4: wordmark gigante sobre fondo de puntos + una línea. Debajo, los enlaces
// (servicios, casos, privacidad, email) que en la home quedan antes del loop.
// Las letras del wordmark llevan los rangos de la animación `.lt` de la v4 (entrada/salida);
// solo se animan donde está montado el motor de scroll (la home).
const COPY = {
  es: {
    line: 'Diseño web + SEO para negocios que quieren vender online.',
    nav: 'Enlaces del pie',
    links: [
      { label: 'Diseño web', path: ['services', 'websites'] },
      { label: 'Branding', path: ['services', 'branding'] },
      { label: 'Contenido para redes', path: ['services', 'content-motion'] },
      { label: 'Automatizaciones', path: ['services', 'systems-automation'] },
    ],
    cases: 'Casos',
    casesId: 'casos',
    privacy: 'Privacidad',
  },
  en: {
    line: 'Web design + SEO for businesses that want to sell online.',
    nav: 'Footer links',
    links: [
      { label: 'Web design', path: ['services', 'websites'] },
      { label: 'Branding', path: ['services', 'branding'] },
      { label: 'Social content', path: ['services', 'content-motion'] },
      { label: 'Automation', path: ['services', 'systems-automation'] },
    ],
    cases: 'Work',
    casesId: 'work',
    privacy: 'Privacy',
  },
} as const;

// Rangos de la v4 (entrada, salida) por letra de "kosmos.".
const LT_RANGES: [string, string][] = [
  ['entry 5% cover 28%', 'exit 0% exit 45%'],
  ['entry 10% cover 32%', 'exit 6% exit 52%'],
  ['entry 15% cover 36%', 'exit 12% exit 59%'],
  ['entry 20% cover 40%', 'exit 18% exit 66%'],
  ['entry 25% cover 44%', 'exit 24% exit 73%'],
  ['entry 30% cover 48%', 'exit 30% exit 80%'],
  ['entry 35% cover 52%', 'exit 36% exit 87%'],
];

// v5.1: en la home el wordmark grande (#wm) va oculto y el footer queda con la línea y los enlaces
// (padding 20 px arriba); `line` permite pasarle el texto de la home. Las internas no cambian.
export function Footer({ locale, home = false, line }: { locale: Locale; home?: boolean; line?: string }) {
  const c = COPY[locale];
  const letters = ['k', 'o', 's', 'm', 'o', 's', '.'];
  return (
    <footer
      id={home ? 'pie' : undefined}
      className={`dots relative z-[3] px-6 text-center text-ink ${home ? 'pb-8 pt-5' : 'pb-10 pt-[110px]'}`}
    >
      {home ? null : (
      <p className="wm">
        <span className="sr-only">Somos Kosmos</span>
        <span aria-hidden="true">
          {letters.map((l, i) => (
            <span
              key={i}
              className="lt"
              data-fx={home ? 'lt' : undefined}
              data-range={LT_RANGES[i]?.[0]}
              data-range2={LT_RANGES[i]?.[1]}
            >
              {l === '.' ? <span className="text-accent">.</span> : l}
            </span>
          ))}
        </span>
      </p>
      )}
      <p className="m-0 text-[17px] font-medium">
        {line ?? c.line} <span className="opacity-60">© 2026 Somos Kosmos</span>
      </p>
      <nav aria-label={c.nav} className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-medium">
        {c.links.map((l) => (
          <Link key={l.label} href={pathFor(locale, [...l.path])} className="underline-offset-4 hover:underline">
            {l.label}
          </Link>
        ))}
        <a href={home ? `#${c.casesId}` : `${pathFor(locale)}#${c.casesId}`} className="underline-offset-4 hover:underline">
          {c.cases}
        </a>
        <Link href={pathFor('es', ['privacidad'])} className="underline-offset-4 hover:underline">
          {c.privacy}
        </Link>
        <a href={`mailto:${SITE.email}`} data-event="email_click" className="underline-offset-4 hover:underline">
          {SITE.email}
        </a>
      </nav>
    </footer>
  );
}
