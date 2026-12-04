import type { Locale } from '@/lib/site';
import { SITE } from '@/lib/site';
import { priceSummary } from '@/content/plans';

// Textos de la home (base: design/coti-v5/Home-v4.dc.html, la v5 de Coti; fuente editorial:
// seo/paginas/home/contenido.md y contenido-en.md). Todo lo que se ve en la home sale de acá, en ES y EN.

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
    kicker: string; words: string[]; desc: string; scroll: string;
    cursors: { name: string; text: string }[];
    emojis: HeroEmoji[];
  };
  brands: { label: string; items: string[] };
  manifesto: { chip: string; pre: string; strong: string; text: string; highlight: string; pillars: { title: string; text: string }[] };
  plans: { chip: string; h2: string };
  extras: { chip: string; h2: [string, string]; hint: string; hintMobile: string; items: Extra[]; more: { num: string; title: string; cta: string } };
  cases: { chip: string; h2: [string, string]; lead: string; featured: CaseItem[]; moreLabel: string; more: CaseItem[]; all: string; allHref: string };
  about: { chip: string; h2: string; text: string; people: { initial: string; name: string; role: string; color: string }[] };
  process: { chip: string; h2: string; steps: { label: string; title: string; text: string }[] };
  testimonials: { chip: string; of: string; prev: string; next: string };
  faq: { chip: string; h2: string; items: { q: string; a: string }[] };
  contact: { chip: string; h2: string; text: string; sign: string; call: string; send: string };
}

const P = (slug: string) => `/project/${slug}/`;

// "¿Cuánto cuesta?" (nueva en la v5): mismos precios "desde" de content/plans.ts (lista v1).
// Con showPrices = false responde sin números.
const PRICE_FAQ = {
  es: priceSummary('es') ?? 'Cotizamos cada proyecto por alcance: contanos qué necesitás y te pasamos una propuesta.',
  en: priceSummary('en') ?? "We quote each project by scope: tell us what you need and we'll send you a proposal.",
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
    title: 'Diseño web y SEO para pymes — Somos Kosmos',
    description:
      'Hacemos webs que traen clientes: diseño en código, SEO técnico y GEO para aparecer en Google y en las IAs. Planes desde 650 €. Contanos tu proyecto.',
    ogTitle: 'Hacemos webs que traen clientes — Somos Kosmos',
    ogDescription:
      'Diseño web y SEO para pymes: webs en código, pensadas para aparecer en Google y en las IAs, y para que quien entra te escriba.',
  },
  hero: {
    kicker: 'Diseño web y SEO para pymes',
    words: ['Hacemos', 'webs', 'que', 'traen', 'clientes.'],
    desc: 'Somos Kosmos. Diseñamos webs que se entienden, se ven como tu marca y aparecen en Google y en las IAs.',
    scroll: 'scrolleá ↓',
    cursors: [
      { name: 'Coti', text: 'sí! y que rebote un poquito 🙌' },
      { name: 'Fede', text: '¿subimos el botón arriba?' },
      { name: 'cliente', text: '¡me encanta! 🔥' },
    ],
    emojis: [
      { char: '👩🏻', name: 'Coti', href: `mailto:${SITE.email}`, linkLabel: `Escribinos a ${SITE.email}`, tag: SITE.email, badge: 'Coti · diseño' },
      { char: '⛵', name: 'barco', href: `#${ES_IDS.cases}`, linkLabel: 'Casos', tag: 'Casos', badge: 'caso MareBoats' },
      { char: '🧉', name: 'mate', href: `#${ES_IDS.about}`, linkLabel: 'Nosotros', tag: 'Nosotros', badge: 'nosotros' },
      { char: '👱🏻‍♂️', name: 'Fede', href: null, linkLabel: 'Instagram', tag: 'Instagram', badge: 'Fede · código + SEO' },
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
    text: 'Una web linda no alcanza. Si no se entiende qué hacés, si no se parece a tu marca o si Google no la encuentra, no está haciendo su trabajo. Nosotros la diseñamos y la construimos para que aparezca, se entienda y',
    highlight: 'te traiga clientes.',
    pillars: [
      { title: '(1) que se entienda', text: 'Ordenamos qué decir y en qué orden. Quien entra sabe qué hacés y qué hacer después.' },
      { title: '(2) que se vea como vos', text: 'Una identidad coherente en la web y en todos lados. Si tu marca no está armada, la armamos.' },
      { title: '(3) que te encuentren', text: 'Posicionamiento en Google y en IA desde el día uno: SEO técnico y GEO para Google, ChatGPT, Gemini y Perplexity.' },
      { title: '(4) que vuele', text: 'Hecha en código, sin plantillas. Rápida, perfecta en el celular y tuya.' },
    ],
  },
  plans: { chip: 'planes', h2: 'Planes de diseño web' },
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
      { slug: 'mareboats', name: 'MareBoats', kind: 'web + SEO/GEO', line: 'paseos en barco en Hvar, Croacia', image: '/projects/mareboats/thumb.webp', alt: 'Web de MareBoats Hvar', color: '#6BAAF8' },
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
    allHref: P('security-alliance'),
  },
  about: {
    chip: 'quiénes somos',
    h2: 'Somos Coti y Fede. Diseño y código en el mismo equipo.',
    text: 'Fundamos Kosmos para que tu web no quede a medias entre una agencia que diseña y otra que programa. Coti diseña la marca y la web; Fede la construye y se ocupa de que Google y las IAs la encuentren. Llevamos cada proyecto los dos, de principio a fin. Trabajamos de forma remota con negocios de Europa y Latinoamérica.',
    people: [
      { initial: 'C', name: 'Coti', role: 'Diseño, UX e identidad de marca', color: '#ED7BF5' },
      { initial: 'F', name: 'Fede', role: 'Código, SEO y GEO', color: '#6BAAF8' },
    ],
  },
  process: {
    chip: 'cómo trabajamos',
    h2: 'Primero que se entienda. Después, que se vea increíble.',
    steps: [
      { label: '01', title: 'Brief', text: 'Entendemos tu negocio y qué tiene que lograr la web.' },
      { label: '02', title: 'Diseño', text: 'Estructura, mensajes y diseño. Lo aprobás antes de seguir.' },
      { label: '03', title: 'Desarrollo', text: 'La construimos en código, rápida y optimizada.' },
      { label: '04 · lanzamiento', title: 'Medimos', text: 'Publicamos, instalamos analítica y vemos qué pasa.' },
    ],
  },
  testimonials: { chip: 'testimonios', of: 'de', prev: 'Anterior', next: 'Siguiente' },
  faq: {
    chip: 'preguntas',
    h2: 'Preguntas frecuentes',
    items: [
      { q: '¿Cuánto tarda?', a: 'Entre 2 y 6 semanas, según el plan y lo rápido que tengamos tus textos y fotos.' },
      { q: '¿Cuánto cuesta?', a: PRICE_FAQ.es },
      { q: '¿Cómo se paga?', a: '50% al empezar y 50% a la entrega, en euros.' },
      { q: '¿La web puede estar en varios idiomas?', a: 'Sí, como esta, que está en español y en inglés. El plan A medida ya incluye varios idiomas; si elegís otro plan, contanos cuáles necesitás y lo sumamos a la propuesta.' },
      { q: '¿Trabajan con negocios de otros países?', a: 'Sí. Trabajamos de forma remota con negocios de Europa y Latinoamérica. Por ejemplo, hicimos la web de MareBoats, que organiza paseos en barco en Hvar, Croacia.' },
      { q: '¿Qué es GEO?', a: 'Es preparar la web para que asistentes de IA como ChatGPT, Gemini o Perplexity la puedan leer y citar. Para eso usamos HTML que se lee sin JavaScript, datos estructurados y acceso para sus rastreadores. Nadie puede garantizar que una IA te nombre; sí que tu web esté lista para eso.' },
      { q: '¿Puedo editar la web yo?', a: 'Las webs las hacemos en código, sin constructores tipo Wix. Si preferís que nos ocupemos nosotros, el plan mensual incluye hasta 1 hora de cambios por mes.' },
      { q: '¿Incluye dominio y hosting?', a: 'El dominio y las cuentas de Google quedan a tu nombre, y el código pasa a ser tuyo cuando terminás de pagar. Para publicar usamos Cloudflare Pages.' },
      { q: '¿Qué pasa después del lanzamiento?', a: 'Podés sumar el plan mensual: nos ocupamos de tu ficha de Google, los artículos y los cambios en la web, con un informe cada mes. Y medimos con analítica cómo funciona.' },
    ],
  },
  contact: {
    chip: 'contacto',
    h2: '¿Hablamos?',
    text: 'Contanos qué necesitás. Somos Kosmos, una agencia chica de diseño web y SEO: tu brief lo leemos Coti y Fede.',
    sign: `Coti & Fede, founders · ${SITE.email}`,
    call: '¿Preferís hablar? Agendá una llamada de 20 min →',
    send: 'Iniciar un proyecto →',
  },
};

const en: HomeContent = {
  locale: 'en',
  ids: EN_IDS,
  meta: {
    title: 'Web design and SEO for small businesses — Somos Kosmos',
    description:
      'We build websites that bring in customers: hand-coded design, technical SEO and GEO to show up on Google and in AI answers. Plans from €650.',
    ogTitle: 'Websites that bring in customers — Somos Kosmos',
    ogDescription:
      'Web design and SEO for small businesses: hand-coded websites built to show up on Google and in AI answers, and to get visitors to reach out.',
  },
  hero: {
    kicker: 'Web design and SEO for small businesses',
    words: ['Websites', 'that', 'bring', 'in', 'customers.'],
    desc: "We're Somos Kosmos. We design websites that make sense, look like your brand and show up on Google and in AI answers.",
    scroll: 'scroll ↓',
    cursors: [
      { name: 'Coti', text: 'yes! and make it bounce a bit 🙌' },
      { name: 'Fede', text: 'should we move the button up?' },
      { name: 'client', text: 'love it! 🔥' },
    ],
    emojis: [
      { char: '👩🏻', name: 'Coti', href: `mailto:${SITE.email}`, linkLabel: `Email us at ${SITE.email}`, tag: SITE.email, badge: 'Coti · design' },
      { char: '⛵', name: 'sailboat', href: `#${EN_IDS.cases}`, linkLabel: 'Work', tag: 'Work', badge: 'MareBoats case' },
      { char: '🧉', name: 'mate', href: `#${EN_IDS.about}`, linkLabel: 'About us', tag: 'About us', badge: 'about us' },
      { char: '👱🏻‍♂️', name: 'Fede', href: null, linkLabel: 'Instagram', tag: 'Instagram', badge: 'Fede · code + SEO' },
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
    text: "A pretty website isn't enough. If people can't tell what you do, if it doesn't feel like your brand or if Google can't find it, it isn't doing its job. We design and build yours so it shows up, makes sense and",
    highlight: 'brings you customers.',
    pillars: [
      { title: '(1) easy to get', text: 'We sort out what to say and in what order. Visitors know what you do and what to do next.' },
      { title: '(2) looks like you', text: "One consistent identity, on your website and everywhere else. If your brand isn't there yet, we'll build it." },
      { title: '(3) easy to find', text: 'SEO and GEO from day one: the technical groundwork for Google, ChatGPT, Gemini and Perplexity.' },
      { title: '(4) fast', text: 'Hand-coded, no templates. Quick, great on phones, and yours.' },
    ],
  },
  plans: { chip: 'plans', h2: 'Web design plans' },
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
      { slug: 'mareboats', name: 'MareBoats', kind: 'web + SEO/GEO', line: 'boat tours in Hvar, Croatia', image: '/projects/mareboats/thumb.webp', alt: 'MareBoats Hvar website', color: '#6BAAF8' },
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
    allHref: P('security-alliance'),
  },
  about: {
    chip: 'about us',
    h2: "We're Coti and Fede. Design and code on the same team.",
    text: "We started Kosmos so your website isn't split between one agency that designs it and another that builds it. Coti designs the brand and the website; Fede builds it and makes sure Google and AI assistants can find it. We run every project together, start to finish. We work remotely with businesses across Europe and Latin America.",
    people: [
      { initial: 'C', name: 'Coti', role: 'Design, UX and brand identity', color: '#ED7BF5' },
      { initial: 'F', name: 'Fede', role: 'Code, SEO and GEO', color: '#6BAAF8' },
    ],
  },
  process: {
    chip: 'how we work',
    h2: 'Clear first. Then it gets to look amazing.',
    steps: [
      { label: '01', title: 'Brief', text: 'We get to know your business and what the website needs to achieve.' },
      { label: '02', title: 'Design', text: 'Structure, messages and design. You sign off before we move on.' },
      { label: '03', title: 'Build', text: 'We hand-code it, fast and optimized.' },
      { label: '04 · launch', title: 'Measure', text: 'We publish, set up analytics and watch what happens.' },
    ],
  },
  testimonials: { chip: 'testimonials', of: 'of', prev: 'Previous', next: 'Next' },
  faq: {
    chip: 'questions',
    h2: 'Frequently asked questions',
    items: [
      { q: 'How long does it take?', a: 'Between 2 and 6 weeks, depending on the plan and how soon we have your texts and photos.' },
      { q: 'How much does it cost?', a: PRICE_FAQ.en },
      { q: 'How do I pay?', a: '50% when we start and 50% on delivery, in euros.' },
      { q: 'Can the website be in more than one language?', a: "Yes, like this one, which is in Spanish and English. The Custom plan already covers multiple languages; on any other plan, tell us which ones you need and we'll add them to the proposal." },
      { q: 'Do you work with businesses in other countries?', a: 'Yes. We work remotely with businesses across Europe and Latin America. For example, we built the website for MareBoats, a boat tour company in Hvar, Croatia.' },
      { q: 'What is GEO?', a: 'It means getting your website ready for AI assistants like ChatGPT, Gemini or Perplexity to read and quote. That takes HTML that works without JavaScript, structured data and access for their crawlers. Nobody can guarantee an AI will mention you; we can make sure your site is ready for it.' },
      { q: 'Can I edit the website myself?', a: "We hand-code our websites, no Wix-style builders. If you'd rather we handle it, the monthly plan includes up to 1 hour of changes a month." },
      { q: 'Are domain and hosting included?', a: 'Your domain and Google accounts stay in your name, and the code becomes yours once the project is paid in full. We publish on Cloudflare Pages.' },
      { q: 'What happens after launch?', a: 'You can add the monthly plan: we look after your Google profile, articles and website changes, with a report every month. And we track how the site performs with analytics.' },
    ],
  },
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
