import Link from 'next/link';
import type { Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';

// Header de la v4: logo en píldora blanca, navegación en píldora oscura y, a la derecha,
// idioma + CTA verde. En la home es `fixed` (flota sobre el hero); en el resto, `sticky`.
// En mobile se oculta la navegación central y quedan logo, idioma y CTA (visible a 360 px).
const COPY = {
  es: {
    services: 'Servicios',
    plans: 'Planes',
    cases: 'Casos de éxito',
    cta: 'Iniciar un proyecto',
    ctaShort: 'Iniciar proyecto',
    switchLang: 'EN',
    switchAria: 'EN, English version',
    navAria: 'Principal',
    homeAria: 'Somos Kosmos, inicio',
  },
  en: {
    services: 'Services',
    plans: 'Plans',
    cases: 'Work',
    cta: 'Start a project',
    ctaShort: 'Start a project',
    switchLang: 'ES',
    switchAria: 'ES, versión en español',
    navAria: 'Main',
    homeAria: 'Somos Kosmos, home',
  },
} as const;

// v5.1: "Casos de éxito" lleva al muro de casos (/project/, /en/project/) desde todas las páginas.
// variant 'overlay' = fijo y transparente, para las páginas oscuras de casos (diseño de Coti).
export function Header({
  locale,
  variant = 'page',
  active,
}: {
  locale: Locale;
  variant?: 'home' | 'page' | 'overlay';
  active?: 'cases';
}) {
  const c = COPY[locale];
  const home = pathFor(locale);
  const otherHome = pathFor(locale === 'es' ? 'en' : 'es');
  // En la home los anclajes son locales (#planes); desde una interna van a la home.
  const anchor = (id: string) => (variant === 'home' ? `#${id}` : `${home}#${id}`);
  const ids = locale === 'es'
    ? { services: 'servicios', plans: 'planes', cases: 'casos', contact: 'contacto' }
    : { services: 'services', plans: 'plans', cases: 'work', contact: 'contact' };
  return (
    <header
      className={`site-header ${variant === 'page' ? 'sticky' : 'fixed'} left-0 right-0 top-0 z-50 flex items-center gap-1.5 px-3 py-3 min-[380px]:px-8 sm:gap-3 sm:py-4 md:px-16 lg:px-28`}
    >
      <div className="flex min-w-0 flex-1 md:basis-0">
        <Link
          href={variant === 'home' ? '#top' : home}
          aria-label={c.homeAria}
          className="inline-block rounded-full bg-white px-3 py-1.5 font-display text-lg sm:px-4 sm:text-xl font-extrabold leading-[1.5] tracking-normal no-underline"
        >
          kosmos<span className="text-accent" aria-hidden="true">●</span>
        </Link>
      </div>
      <nav
        aria-label={c.navAria}
        className="hidden gap-0.5 rounded-full bg-ink p-1 md:flex"
        style={{ boxShadow: '0 0 0 1px rgba(247,246,243,.18)' }}
      >
        <a href={anchor(ids.services)} className="hnav">{c.services}</a>
        <a href={anchor(ids.plans)} className="hnav">{c.plans}</a>
        <a
          href={`${pathFor(locale)}#${locale === 'es' ? 'casos' : 'work'}`}
          className={`hnav${active === 'cases' ? ' hnav-on' : ''}`}
          aria-current={active === 'cases' ? 'page' : undefined}
        >
          {c.cases}
        </a>
      </nav>
      <div className="flex flex-none justify-end gap-1.5 sm:gap-2 md:flex-1 md:basis-0">
        <Link
          href={otherHome}
          hrefLang={locale === 'es' ? 'en' : 'es'}
          aria-label={c.switchAria}
          className="rounded-full bg-white px-3 py-2.5 text-[13px] sm:px-3.5 sm:text-sm font-medium leading-[1.2] no-underline"
        >
          {c.switchLang}
        </Link>
        <a
          href={variant === 'home' ? `#${ids.contact}` : pathFor(locale, ['brief'])}
          data-cta="header"
          className="whitespace-nowrap rounded-full bg-accent px-3 py-2.5 text-[13px] font-bold sm:text-sm leading-[1.2] text-ink no-underline sm:px-[18px]"
        >
          <span className="sm:hidden">{c.ctaShort}</span>
          <span className="hidden sm:inline">{c.cta}</span>
        </a>
      </div>
    </header>
  );
}
