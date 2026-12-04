import type { Locale } from '@/lib/site';

// Precios "desde" de la lista v1 en euros (Fede, 01/12/2026 · seo/00-contexto.md § Precios publicables).
// Para apagar los precios en todo el sitio: showPrices = false (las tarjetas quedan sin la línea de precio
// y el plan mensual sin el ítem del Plus). Base 300 €/mes y Plus 550 €/mes publicables (Fede, 02/12/2026).
export const showPrices = true;

export type PlanId = 'esencial' | 'completo' | 'a-medida' | 'mensual';

export interface Plan {
  id: PlanId;
  /** número o símbolo de la v4: (1), (2), (3), (+) */
  num: string;
  top: string;
  name: string;
  lead: string;
  details: string[];
  price: string;
  cta: string;
  /** fondo de la tarjeta (v4) */
  color: string;
  /** captura real de una web de Kosmos dentro del marco de navegador */
  shot: { src: string; alt: string };
}

// Capturas: una web real de Kosmos por plan (public/projects/*/thumb.webp, 1280×800).
// Ninguna se presenta como "hecha con este plan": son ejemplos de nuestro trabajo.
const SHOTS = {
  esencial: { src: '/projects/fede-garcia/thumb.webp', es: 'Web de Fede García hecha por Kosmos', en: 'Fede García website by Kosmos' },
  completo: { src: '/projects/deltarowling/thumb.webp', es: 'Web de DeltaRowing hecha por Kosmos', en: 'DeltaRowing website by Kosmos' },
  'a-medida': { src: '/projects/pancito/thumb.webp', es: 'Web de Pancito, con pedidos online, hecha por Kosmos', en: 'Pancito website with online orders, by Kosmos' },
  mensual: { src: '/projects/ethperience/thumb.webp', es: 'Web de ETHperience hecha por Kosmos', en: 'ETHperience website by Kosmos' },
} as const;

const shot = (id: PlanId, locale: Locale) => ({ src: SHOTS[id].src, alt: SHOTS[id][locale] });

export function getPlans(locale: Locale): Plan[] {
  if (locale === 'en') {
    return [
      {
        id: 'esencial', num: '(1)', top: 'one page', name: 'Essential', color: '#95E84B',
        lead: 'For businesses that are just starting out or sell one thing.',
        details: ['1 scrolling page', 'Technical SEO/GEO', 'Analytics', '2 to 3 rounds of changes'],
        price: 'From €650', cta: 'I want this plan →', shot: shot('esencial', locale),
      },
      {
        id: 'completo', num: '(2)', top: '4 to 5 pages · recommended', name: 'Complete', color: '#ED7BF5',
        lead: 'For businesses with several services that want to be found for each one.',
        details: ['One page per service', 'Technical SEO/GEO', 'Analytics + Google Business Profile', '2 to 3 rounds of changes'],
        price: 'From €1,100', cta: 'I want this plan →', shot: shot('completo', locale),
      },
      {
        id: 'a-medida', num: '(3)', top: 'shop, bookings, features', name: 'Custom', color: '#6BAAF8',
        lead: 'For businesses that sell or manage something through their website.',
        details: ['UX and architecture', 'Shop, bookings or integrations', 'Multiple languages', 'Technical SEO/GEO'],
        price: 'From €1,900', cta: 'Request a proposal →', shot: shot('a-medida', locale),
      },
      {
        id: 'mensual', num: '(+)', top: 'adds on to any plan', name: 'Monthly plan', color: '#EF7652',
        lead: 'SEO and upkeep all year round: articles, your Google profile and changes to your website.',
        details: ['Google Business Profile', 'Up to 1 h of website changes a month', '6 articles a year', 'Monthly report', '6-month minimum', ...(showPrices ? ['Plus version from €550/month'] : [])],
        price: 'From €300/month', cta: 'Add it →', shot: shot('mensual', locale),
      },
    ];
  }
  return [
    {
      id: 'esencial', num: '(1)', top: 'una página', name: 'Esencial', color: '#95E84B',
      lead: 'Para negocios que arrancan o venden una sola cosa.',
      details: ['1 página con scroll', 'SEO/GEO técnico', 'Analítica', '2 a 3 rondas de ajustes'],
      price: 'Desde 650 €', cta: 'Quiero este plan →', shot: shot('esencial', locale),
    },
    {
      id: 'completo', num: '(2)', top: 'de 4 a 5 páginas · recomendado', name: 'Completo', color: '#ED7BF5',
      lead: 'Para negocios con varios servicios que quieren aparecer por cada uno.',
      details: ['Una página por servicio', 'SEO/GEO técnico', 'Analítica + Google Business', '2 a 3 rondas de ajustes'],
      price: 'Desde 1.100 €', cta: 'Quiero este plan →', shot: shot('completo', locale),
    },
    {
      id: 'a-medida', num: '(3)', top: 'tienda, reservas, funciones', name: 'A medida', color: '#6BAAF8',
      lead: 'Para negocios que venden o gestionan algo desde la web.',
      details: ['UX y arquitectura', 'Tienda, reservas o integraciones', 'Varios idiomas', 'SEO/GEO técnico'],
      price: 'Desde 1.900 €', cta: 'Pedir propuesta →', shot: shot('a-medida', locale),
    },
    {
      id: 'mensual', num: '(+)', top: 'se suma a cualquier plan', name: 'Plan mensual', color: '#EF7652',
      lead: 'SEO y mantenimiento todo el año: artículos, ficha de Google y cambios en tu web.',
      details: ['Ficha de Google', 'Hasta 1 h de cambios en la web por mes', '6 artículos al año', 'Informe mensual', 'Mínimo 6 meses', ...(showPrices ? ['Versión Plus desde 550 €/mes'] : [])],
      price: 'Desde 300 €/mes', cta: 'Sumarlo →', shot: shot('mensual', locale),
    },
  ];
}

/** Opciones del select "¿Qué necesitás?" del formulario de brief. */
export function getPlanOptions(locale: Locale): { value: string; label: string }[] {
  return locale === 'en'
    ? [
        { value: 'esencial', label: 'Essential' },
        { value: 'completo', label: 'Complete' },
        { value: 'a-medida', label: 'Custom' },
        { value: 'mensual', label: 'Monthly plan' },
        { value: 'no-se', label: 'Not sure yet' },
      ]
    : [
        { value: 'esencial', label: 'Esencial' },
        { value: 'completo', label: 'Completo' },
        { value: 'a-medida', label: 'A medida' },
        { value: 'mensual', label: 'Plan mensual' },
        { value: 'no-se', label: 'No sé todavía' },
      ];
}

/** Respuesta a "¿Cuánto cuesta?" armada con los mismos precios de las tarjetas (null si showPrices = false). */
export function priceSummary(locale: Locale): string | null {
  if (!showPrices) return null;
  const list = getPlans(locale).map((p) => `${p.name}, ${p.price.charAt(0).toLowerCase()}${p.price.slice(1)}`).join('; ');
  return locale === 'en'
    ? `${list}. These are starting prices: the final number depends on scope.`
    : `${list}. Son precios desde: el número final depende del alcance.`;
}

/** Precio del plan más chico ("Desde 650 €"), para notas cortas. null si showPrices = false. */
export function lowestPrice(locale: Locale): string | null {
  return showPrices ? getPlans(locale)[0]!.price : null;
}
