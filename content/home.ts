import type { Locale } from '@/lib/site';
import { SITE } from '@/lib/site';
import { showPrices } from '@/content/plans';
import { pathFor } from '@/lib/urls';

// Textos de la home (base: design/coti-v5.1/Home-v5.1.dc.html, la v5.1 de Coti; lista de cambios:
// seo/home-v5.1/CAMBIOS.md; fuente editorial: seo/paginas/home/contenido.md y contenido-en.md).
// Todo lo que se ve en la home sale de acá, en ES y EN.

export interface HomeIds {
  top: string; manifesto: string; about: string; plans: string; services: string; cases: string;
  process: string; faq: string; contact: string;
}

export interface HeroEmoji {
  char: string;
  /** nombre del emoji para lectores de pantalla cuando no es enlace */
  name: string;
  /** destino; null = no es enlace (falta la URL: [CONFIRMAR] en PLAN §9) */
  href: string | null;
  /** nombre accesible del enlace */
  linkLabel: string;
  /** píldora que aparece en el footer (v4 .otag) */
  tag: string;
  /** etiqueta que sigue al cursor (v4 data-label) */
  badge: string;
}

export interface Extra {
  num: string; top: string; title: string; text: string; href: string; color: string;
  visual: 'branding' | 'social' | 'automation';
}

export interface CaseItem { slug: string; name: string; kind: string; line: string; image: string; alt: string; color: string }

export interface HomeContent {
  locale: Locale;
  ids: HomeIds;
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  hero: {
    /** wordmark decorativo letra por letra (v5.1 .kl); `wordmarkSr` es el texto accesible */
    wordmark: [string, string]; wordmarkSr: string;
    h1: string; scroll: string; tags: string;
    /** comentarios de cursor; `roles` reemplaza al nombre y cambia cada 5 s (v5.1: c1 y c2) */
    cursors: { name: string; text: string; roles?: string[] }[];
    emojis: HeroEmoji[];
  };
  brands: { label: string; items: string[] };
  manifesto: { chip: string; pre: string; strong: string; text: string; highlight: string; pillars: { title: string; text: string }[] };
  plans: { chip: string; h2: string };
  extras: { chip: string; h2: [string, string]; hint: string; hintMobile: string; items: Extra[]; more: { num: string; title: string; cta: string } };
  cases: { chip: string; h2: [string, string]; lead: string; featured: CaseItem[]; moreLabel: string; more: CaseItem[]; all: string; allHref: string };
  about: { chip: string; h2: string; text: string; orbit: { label: string; center: [string, string]; items: string[] } };
  process: { chip: string; h2: string; steps: { label: string; title: string; text: string }[] };
  testimonials: { chip: string; of: string; prev: string; next: string };
  faq: { chip: string; h2: string; items: { q: string; a: string }[] };
  footerLine: string;
  contact: { chip: string; h2: string; text: string; sign: string; call: string; send: string };
}

// "¿Cuánto cuesta?": texto de Coti (v5), con los precios de content/plans.ts (A medida sin precio).
// Con showPrices = false responde sin números.
const PRICE_FAQ = showPrices
  ? {
      es: 'Una web arranca en 650 €. El plan mensual, en 300 €/mes. Los proyectos a medida los cotizamos por alcance.',
      en: 'A website starts at €650 and the monthly plan at €300 a month. Custom projects are quoted by scope.',
    }
  : {
      es: 'Cotizamos cada proyecto por alcance: contanos qué necesitás y te pasamos una propuesta.',
      en: "We quote each project by scope: tell us what you need and we'll send you a proposal.",
    };

const ES_IDS: HomeIds = {
  top: 'top', manifesto: 'manifiesto', about: 'nosotros', plans: 'planes', services: 'servicios', cases: 'casos',
  process: 'proceso', faq: 'preguntas', contact: 'contacto',
};
const EN_IDS: HomeIds = {
  top: 'top', manifesto: 'manifesto', about: 'about', plans: 'plans', services: 'services', cases: 'work',
  process: 'process', faq: 'faq', contact: 'contact',
};

const es: HomeContent = {
  locale: 'es',
  ids: ES_IDS,
  meta: {
    title: 'Diseño web, branding y SEO para pymes — Somos Kosmos',
    description:
      'Estudio de diseño web y SEO para pymes: tu web, tu marca y tu visibilidad en Google y en las IAs, resueltas por un mismo equipo. Planes desde 650 €.',
    ogTitle: 'Somos Kosmos — Estudio de diseño web, branding y SEO',
    ogDescription:
      'Tu web, tu marca y tu visibilidad, resueltas por un mismo equipo: diseño, desarrollo y SEO para aparecer en Google y en las IAs.',
  },
  hero: {
    wordmark: ['somos', 'kosmos'], wordmarkSr: 'Somos Kosmos.',
    h1: 'Estudio de diseño web, branding y SEO. Tu web, tu marca y tu visibilidad, resueltas por un mismo equipo.',
    scroll: 'scrolleá ↓',
    tags: 'diseño · desarrollo · SEO/GEO',
    cursors: [
      { name: 'Coti', text: 'sí! y que rebote un poquito 🙌', roles: ['Diseño', 'Desarrollo', 'PM'] },
      { name: 'Fede', text: '¿subimos el botón arriba?', roles: ['SEO', 'Negocio'] },
      { name: 'cliente', text: '¡me encanta! 🔥' },
    ],
    emojis: [
      { char: '👩🏻', name: 'Coti', href: `mailto:${SITE.email}`, linkLabel: `Escribinos a ${SITE.email}`, tag: SITE.email, badge: 'Coti · diseño' },
      { char: '⛵', name: 'barco', href: `#${ES_IDS.cases}`, linkLabel: 'Casos', tag: 'Casos', badge: 'caso MareBoats' },
      { char: '🧉', name: 'mate', href: `#${ES_IDS.about}`, linkLabel: 'Nosotros', tag: 'Nosotros', badge: 'nosotros' },
      { char: '👱🏻‍♂️', name: 'Fede', href: null, linkLabel: 'Instagram', tag: 'Instagram', badge: 'Fede · desarrollo + SEO' },
      { char: '💻', name: 'laptop', href: `#${ES_IDS.plans}`, linkLabel: 'Planes', tag: 'Planes', badge: 'ver planes' },
      { char: '🐕', name: 'perrita', href: null, linkLabel: 'LinkedIn', tag: 'LinkedIn', badge: 'la del estudio' },
      { char: '🌊', name: 'mar', href: `#${ES_IDS.services}`, linkLabel: 'Servicios', tag: 'Servicios', badge: 'servicios' },
      { char: '☀️', name: 'sol', href: `#${ES_IDS.contact}`, linkLabel: 'Contacto', tag: 'Contacto', badge: 'contacto' },
    ],
  },
  brands: {
    label: 'Marcas con las que trabajamos',
    items: ['Security Alliance', 'The Red Guild', 'Nude', 'MareBoats', 'Calmo', 'Órbita', 'ETHperience', 'Pancito'],
  },
  manifesto: {
    chip: 'manifiesto',
    pre: 'en Kosmos creemos que',
    strong: 'una web tiene que trabajar para tu negocio',
    text: 'La IA puede hacer una web en minutos, pero no puede conocerte. Nosotros la usamos como herramienta, nunca como atajo. Webs y marcas con carácter,',
    highlight: 'hechas por personas.',
    pillars: [
      { title: '(1) que se entienda', text: 'Ordenamos qué decir y en qué orden. Quien entra sabe qué hacés y qué hacer después.' },
      { title: '(2) que tu marca se vea profesional', text: 'Logo, colores y estilo que la gente reconoce en tu web, en tus redes y en todo lo que mostrás. Si tu marca no está diseñada o todavía no tenés branding, también te ayudamos con eso.' },
      { title: '(3) que te encuentren', text: 'Trabajamos el SEO de tu web desde el día uno para que aparezcas en los buscadores cuando alguien busca lo que hacés.' },
      { title: '(4) que vuele', text: 'Sin plantillas: diseñada desde cero para tu negocio. Rápida, se ve perfecta en celular, tablet y compu, y es única.' },
    ],
  },
  plans: { chip: 'planes', h2: 'Planes de diseño web para pymes' },
  extras: {
    chip: 'extras',
    h2: ['Y si te hace falta,', 'lo sumamos.'],
    hint: 'Extras que se suman a cualquier plan. Seguí scrolleando →',
    hintMobile: 'Extras que se suman a cualquier plan. Deslizá →',
    items: [
      { num: '(1)', top: 'branding', title: 'Branding', color: '#95E84B', visual: 'branding', href: '/services/branding/',
        text: 'Para marcas que no se ven igual en todos lados: logo, colores, tipografías y guía de uso.' },
      { num: '(2)', top: 'redes', title: 'Kit de redes', color: '#ED7BF5', visual: 'social', href: '/services/content-motion/',
        text: 'Para que cuando te busquen, estés: perfil armado y piezas base listas para publicar.' },
      { num: '(3)', top: 'automatizaciones', title: 'Automatizaciones', color: '#6BAAF8', visual: 'automation', href: '/services/systems-automation/',
        text: 'Tu negocio funcionando solo: bots de WhatsApp, flujos en n8n e integraciones entre tus herramientas.' },
    ],
    more: { num: '(4)', title: '¿Necesitás algo más? Contanos.', cta: 'Escribinos →' },
  },
  cases: {
    chip: 'casos de éxito',
    h2: ['Resultados,', 'no solo diseño.'],
    lead: 'Webs que aparecen, se entienden y venden.',
    featured: [
      { slug: 'mareboats', name: 'MareBoats', kind: 'web + SEO', line: 'paseos en barco en Hvar, Croacia', image: '/projects/mareboats/thumb.webp', alt: 'Web de MareBoats Hvar', color: '#6BAAF8' },
      { slug: 'nude', name: 'Nude', kind: 'rebranding + web', line: 'cuidado natural de la piel', image: '/projects/nude/hero.png', alt: 'Identidad de Nude', color: '#ED7BF5' },
    ],
    moreLabel: 'más proyectos',
    more: [
      { slug: 'the-red-guild', name: 'The Red Guild', kind: 'branding + web', line: '', image: '/projects/the-red-guild/hero.jpg', alt: 'Identidad de The Red Guild', color: '#95E84B' },
      { slug: 'calmo', name: 'Calmo', kind: 'branding + web', line: '', image: '/projects/calmo/hero.png', alt: 'Identidad de Calmo', color: '#ED7BF5' },
      { slug: 'security-alliance', name: 'Security Alliance', kind: 'branding', line: '', image: '/projects/security-alliance/hero.jpg', alt: 'Identidad de Security Alliance', color: '#6BAAF8' },
      { slug: 'orbita', name: 'Órbita', kind: 'branding', line: '', image: '/projects/orbita/orbita-hero.png', alt: 'Identidad de Órbita', color: '#EF7652' },
    ],
    all: 'Ver todos los proyectos →',
    allHref: pathFor('es', ['project']),
  },
  about: {
    chip: 'quiénes somos',
    h2: 'Un solo equipo para todo lo que tu web necesita.',
    text: 'Fundamos Kosmos para que tu web no quede a medias entre una agencia que diseña, otra que programa y otra que la posiciona. Diseño, experiencia de usuario, desarrollo y SEO trabajan juntos desde el primer día hasta el lanzamiento. Trabajamos de forma remota con negocios de Europa y Latinoamérica.',
    orbit: {
      label: 'El equipo de Kosmos reúne diseño, UX/UI, desarrollo, SEO y GEO',
      center: ['kosmos', 'un equipo'],
      items: ['Diseño', 'UX/UI', 'Desarrollo', 'SEO', 'GEO'],
    },
  },
  process: {
    chip: 'cómo trabajamos',
    h2: 'Primero que se entienda. Después, que se vea increíble.',
    steps: [
      { label: '01', title: 'Brief', text: 'Entendemos tu negocio y qué tiene que lograr la web.' },
      { label: '02', title: 'Diseño', text: 'Estructura, mensajes y diseño. Lo aprobás antes de seguir.' },
      { label: '03', title: 'Desarrollo', text: 'La construimos a medida, rápida y optimizada.' },
      { label: '04 · lanzamiento', title: 'Medimos', text: 'Publicamos, instalamos analítica y vemos qué pasa.' },
    ],
  },
  testimonials: { chip: 'testimonios', of: 'de', prev: 'Anterior', next: 'Siguiente' },
  faq: {
    chip: 'preguntas',
    h2: 'Preguntas frecuentes',
    // Textos de Coti (v5.1). "¿Cuánto tarda?" e "¿Incluye dominio y hosting?" se omiten: sin respuesta confirmada (Fede).
    items: [
      { q: '¿Cuánto cuesta?', a: PRICE_FAQ.es },
      { q: '¿Cómo se paga?', a: '50% al empezar y 50% a la entrega.' },
      { q: '¿La web puede estar en varios idiomas?', a: 'Sí. Cada idioma extra suma un 25% al precio de la web.' },
      { q: '¿Trabajan solo en Argentina?', a: 'No. Trabajamos de forma remota con negocios de Europa y Latinoamérica.' },
      { q: '¿Puedo hacer cambios después?', a: 'Sí. Con el plan mensual incluimos cambios en tu web todos los meses, así la tenés siempre al día sin tener que tocar nada.' },
      { q: '¿Qué pasa después del lanzamiento?', a: 'Podés sumar el plan mensual: mantenemos el contenido, tu ficha de Google, las reseñas y los cambios en la web, con un informe cada mes.' },
    ],
  },
  footerLine: 'Diseño web + SEO para negocios que quieren vender online.',
  contact: {
    chip: 'contacto',
    h2: '¿Hablamos?',
    text: 'Contanos qué necesitás. Somos Kosmos, una agencia chica de diseño web y SEO para pymes: tu brief lo leemos Coti y Fede.',
    sign: `Coti & Fede, founders · ${SITE.email}`,
    call: '¿Preferís hablar? Agendá una llamada de 20 min →',
    send: 'Iniciar un proyecto →',
  },
};

const en: HomeContent = {
  locale: 'en',
  ids: EN_IDS,
  meta: {
    title: 'Web design, branding and SEO for small businesses — Somos Kosmos',
    description:
      'A web design and SEO studio for small businesses: your website, your brand and your visibility on Google and in AI answers, handled by one team. Plans from €650.',
    ogTitle: 'Somos Kosmos — Web design, branding and SEO studio',
    ogDescription:
      'Your website, your brand and your visibility, handled by one team: design, development and SEO to show up on Google and in AI answers.',
  },
  hero: {
    wordmark: ['somos', 'kosmos'], wordmarkSr: 'Somos Kosmos.',
    h1: 'A web design, branding and SEO studio. Your website, your brand and your visibility, handled by one team.',
    scroll: 'scroll ↓',
    tags: 'design · development · SEO/GEO',
    cursors: [
      { name: 'Coti', text: 'yes! and make it bounce a bit 🙌', roles: ['Design', 'Development', 'PM'] },
      { name: 'Fede', text: 'should we move the button up?', roles: ['SEO', 'Business'] },
      { name: 'client', text: 'love it! 🔥' },
    ],
    emojis: [
      { char: '👩🏻', name: 'Coti', href: `mailto:${SITE.email}`, linkLabel: `Email us at ${SITE.email}`, tag: SITE.email, badge: 'Coti · design' },
      { char: '⛵', name: 'sailboat', href: `#${EN_IDS.cases}`, linkLabel: 'Work', tag: 'Work', badge: 'MareBoats case' },
      { char: '🧉', name: 'mate', href: `#${EN_IDS.about}`, linkLabel: 'About us', tag: 'About us', badge: 'about us' },
      { char: '👱🏻‍♂️', name: 'Fede', href: null, linkLabel: 'Instagram', tag: 'Instagram', badge: 'Fede · dev + SEO' },
      { char: '💻', name: 'laptop', href: `#${EN_IDS.plans}`, linkLabel: 'Plans', tag: 'Plans', badge: 'see plans' },
      { char: '🐕', name: 'dog', href: null, linkLabel: 'LinkedIn', tag: 'LinkedIn', badge: 'the studio dog' },
      { char: '🌊', name: 'wave', href: `#${EN_IDS.services}`, linkLabel: 'Services', tag: 'Services', badge: 'services' },
      { char: '☀️', name: 'sun', href: `#${EN_IDS.contact}`, linkLabel: 'Contact', tag: 'Contact', badge: 'contact' },
    ],
  },
  brands: {
    label: 'Brands we work with',
    items: ['Security Alliance', 'The Red Guild', 'Nude', 'MareBoats', 'Calmo', 'Órbita', 'ETHperience', 'Pancito'],
  },
  manifesto: {
    chip: 'manifesto',
    pre: 'at Kosmos we believe',
    strong: 'a website has to work for your business',
    text: "AI can build a website in minutes, but it can't get to know you. We use it as a tool, never as a shortcut. Websites and brands with character,",
    highlight: 'made by people.',
    pillars: [
      { title: '(1) easy to get', text: 'We sort out what to say and in what order. Visitors know what you do and what to do next.' },
      { title: '(2) a brand that looks professional', text: "A logo, colors and a style people recognize on your website, your social media and everything you put out. If your brand isn't designed yet, or you don't have one, we'll help with that too." },
      { title: '(3) easy to find', text: 'We work on your SEO from day one, so you show up in search when someone looks for what you do.' },
      { title: '(4) fast', text: 'No templates: designed from scratch for your business. Quick, looks great on phones, tablets and computers, and one of a kind.' },
    ],
  },
  plans: { chip: 'plans', h2: 'Plans: web design and SEO for small businesses' },
  extras: {
    chip: 'extras',
    h2: ['Need a bit more?', "We'll add it."],
    hint: 'Extras you can add to any plan. Keep scrolling →',
    hintMobile: 'Extras you can add to any plan. Swipe →',
    items: [
      { num: '(1)', top: 'branding', title: 'Branding', color: '#95E84B', visual: 'branding', href: '/en/services/branding/',
        text: "For brands that don't look the same everywhere: logo, colors, typefaces and a usage guide." },
      { num: '(2)', top: 'social', title: 'Social kit', color: '#ED7BF5', visual: 'social', href: '/en/services/content-motion/',
        text: "So you're there when people look you up: a set-up profile and base pieces ready to post." },
      { num: '(3)', top: 'automation', title: 'Automation', color: '#6BAAF8', visual: 'automation', href: '/en/services/systems-automation/',
        text: 'Your business running on its own: WhatsApp bots, n8n workflows and integrations between your tools.' },
    ],
    more: { num: '(4)', title: 'Need something else? Tell us.', cta: 'Write to us →' },
  },
  cases: {
    chip: 'case studies',
    h2: ['Results,', 'not just design.'],
    lead: 'Websites that show up, make sense and sell.',
    featured: [
      { slug: 'mareboats', name: 'MareBoats', kind: 'web + SEO', line: 'boat tours in Hvar, Croatia', image: '/projects/mareboats/thumb.webp', alt: 'MareBoats Hvar website', color: '#6BAAF8' },
      { slug: 'nude', name: 'Nude', kind: 'rebrand + web', line: 'natural skincare', image: '/projects/nude/hero.png', alt: 'Nude brand identity', color: '#ED7BF5' },
    ],
    moreLabel: 'more projects',
    more: [
      { slug: 'the-red-guild', name: 'The Red Guild', kind: 'branding + web', line: '', image: '/projects/the-red-guild/hero.jpg', alt: 'The Red Guild brand identity', color: '#95E84B' },
      { slug: 'calmo', name: 'Calmo', kind: 'branding + web', line: '', image: '/projects/calmo/hero.png', alt: 'Calmo brand identity', color: '#ED7BF5' },
      { slug: 'security-alliance', name: 'Security Alliance', kind: 'branding', line: '', image: '/projects/security-alliance/hero.jpg', alt: 'Security Alliance brand identity', color: '#6BAAF8' },
      { slug: 'orbita', name: 'Órbita', kind: 'branding', line: '', image: '/projects/orbita/orbita-hero.png', alt: 'Órbita brand identity', color: '#EF7652' },
    ],
    all: 'See all projects →',
    allHref: pathFor('en', ['project']),
  },
  about: {
    chip: 'about us',
    h2: 'One team for everything your website needs.',
    text: "We started Kosmos so your website isn't left half-done between one agency that designs it, another that builds it and a third that gets it found. Design, user experience, development and SEO work together from day one to launch. We work remotely with businesses across Europe and Latin America.",
    orbit: {
      label: 'The Kosmos team brings together design, UX/UI, development, SEO and GEO',
      center: ['kosmos', 'one team'],
      items: ['Design', 'UX/UI', 'Development', 'SEO', 'GEO'],
    },
  },
  process: {
    chip: 'how we work',
    h2: 'Clear first. Then it gets to look amazing.',
    steps: [
      { label: '01', title: 'Brief', text: 'We get to know your business and what the website needs to achieve.' },
      { label: '02', title: 'Design', text: 'Structure, messages and design. You sign off before we move on.' },
      { label: '03', title: 'Build', text: 'We build it from scratch, fast and optimized.' },
      { label: '04 · launch', title: 'Measure', text: 'We publish, set up analytics and watch what happens.' },
    ],
  },
  testimonials: { chip: 'testimonials', of: 'of', prev: 'Previous', next: 'Next' },
  faq: {
    chip: 'questions',
    h2: 'Frequently asked questions',
    // Coti's v5.1 answers, written in English. "How long does it take?" and "Are domain and hosting
    // included?" are left out until they have a confirmed answer (Fede).
    items: [
      { q: 'How much does it cost?', a: PRICE_FAQ.en },
      { q: 'How do I pay?', a: '50% when we start and 50% on delivery.' },
      { q: 'Can the website be in more than one language?', a: 'Yes. Each extra language adds 25% to the price of the website.' },
      { q: 'Do you only work in Argentina?', a: 'No. We work remotely with businesses across Europe and Latin America.' },
      { q: 'Can I make changes later?', a: "Yes. The monthly plan includes changes to your website every month, so it stays up to date without you having to touch a thing." },
      { q: 'What happens after launch?', a: 'You can add the monthly plan: we keep your content, Google profile, reviews and website changes up to date, with a report every month.' },
    ],
  },
  footerLine: 'Web design + SEO for businesses that want to sell online.',
  contact: {
    chip: 'contact',
    h2: "Let's talk.",
    text: 'Tell us what you need. Somos Kosmos is a small web design agency, and your brief is read by Coti and Fede.',
    sign: `Coti & Fede, founders · ${SITE.email}`,
    call: 'Rather talk? Book a 20-minute call →',
    send: 'Start a project →',
  },
};

export const HOME: Record<Locale, HomeContent> = { es, en };
