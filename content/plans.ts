import type { Locale } from '@/lib/site';

// Precios "desde" en euros (Fede: lista v1 del 01/12/2026 y decisiones del 04/12/2026 para la v5.1):
// Esencial desde 650 €, Completo (de 4 a 5 páginas) desde 1.100 €, A medida sin precio ("Cotizamos por
// alcance"), plan mensual Base desde 300 €/mes y Plus desde 550 €/mes, mínimo 6 meses.
// Para apagar los precios en todo el sitio: showPrices = false (las tarjetas quedan sin la línea de precio
// y el plan mensual sin los precios de Base y Plus).
// 27/12/2026: apagados. Coti pidió no publicar montos para no condicionar cada propuesta (lo pasó Fede).
export const showPrices = false;
/** La home va sin precios (diseño de Coti, 26/12/2026). */
export const showHomePrices = false;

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
  /** false = el plan no tiene precio publicado (A medida: se cotiza por alcance) */
  priced: boolean;
}

export function getPlans(locale: Locale): Plan[] {
  if (locale === 'en') {
    return [
      {
        id: 'esencial', num: '(1)', top: 'one page', name: 'Essential', color: '#95E84B', priced: true,
        lead: 'For businesses that are just starting out or sell one thing.',
        details: ['1 scrolling page', 'SEO', 'Analytics', '2 to 3 rounds of changes'],
        price: 'From €650', cta: 'I want this plan →',
      },
      {
        id: 'completo', num: '(2)', top: '4 to 5 pages · recommended', name: 'Complete', color: '#ED7BF5', priced: true,
        lead: 'For businesses with several services that want to be found for each one.',
        details: ['One page per service', 'SEO', 'Analytics + Google Business Profile', '2 to 3 rounds of changes'],
        price: 'From €1,100', cta: 'I want this plan →',
      },
      {
        id: 'a-medida', num: '(3)', top: 'shop, bookings, features', name: 'Custom', color: '#6BAAF8', priced: false,
        lead: 'For businesses that sell or manage something through their website.',
        details: ['UX and architecture', 'Shop, bookings or integrations', 'Multiple languages', 'SEO'],
        price: 'Quoted by scope', cta: 'Request a proposal →',
      },
      {
        id: 'mensual', num: '(+)', top: 'adds on to any plan', name: 'Monthly plan', color: '#EF7652', priced: true,
        lead: 'SEO and upkeep all year round: content, your Google profile and changes to your website.',
        details: [...(showPrices ? ['Base from €300/month', 'Plus from €550/month'] : []), 'Monthly report', '6-month minimum'],
        price: 'From €300/month', cta: 'See the monthly plan →',
      },
    ];
  }
  return [
    {
      id: 'esencial', num: '(1)', top: 'una página', name: 'Esencial', color: '#95E84B', priced: true,
      lead: 'Para negocios que arrancan o venden una sola cosa.',
      details: ['1 página con scroll', 'SEO', 'Analítica', '2 a 3 rondas de ajustes'],
      price: 'Desde 650 €', cta: 'Quiero este plan →',
    },
    {
      id: 'completo', num: '(2)', top: 'de 4 a 5 páginas · recomendado', name: 'Completo', color: '#ED7BF5', priced: true,
      lead: 'Para negocios con varios servicios que quieren aparecer por cada uno.',
      details: ['Una página por servicio', 'SEO', 'Analítica + Google Business', '2 a 3 rondas de ajustes'],
      price: 'Desde 1.100 €', cta: 'Quiero este plan →',
    },
    {
      id: 'a-medida', num: '(3)', top: 'tienda, reservas, funciones', name: 'A medida', color: '#6BAAF8', priced: false,
      lead: 'Para negocios que venden o gestionan algo desde la web.',
      details: ['UX y arquitectura', 'Tienda, reservas o integraciones', 'Varios idiomas', 'SEO'],
      price: 'Cotizamos por alcance', cta: 'Pedir propuesta →',
    },
    {
      id: 'mensual', num: '(+)', top: 'se suma a cualquier plan', name: 'Plan mensual', color: '#EF7652', priced: true,
      lead: 'SEO y mantenimiento todo el año: contenido, ficha de Google y cambios en tu web.',
      details: [...(showPrices ? ['Base desde 300 €/mes', 'Plus desde 550 €/mes'] : []), 'Informe mensual', 'Mínimo 6 meses'],
      price: 'Desde 300 €/mes', cta: 'Ver el plan mensual →',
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

/** Respuesta a "¿Cuánto cuesta?" armada con los mismos precios de las tarjetas (null si showPrices = false).
 *  A medida no tiene precio: aparece como "se cotiza por alcance". */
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
