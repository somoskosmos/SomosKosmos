import type { Locale } from '@/lib/site';
import { SITE } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import { showHomePrices } from '@/content/plans';
import { HOME, type CaseItem } from '@/content/home';
import { projects, type ProjectService } from '@/content/projects';

// Textos de la home "Del caos a Kosmos" (scrollytelling, dic 2026). Prompt y decisiones:
// claude/01-prompt-home-scrollytelling.md del proyecto Kosmos en claude.ai.
// Copy de las escenas: Coti. Casos y "sobre nosotros": se reutilizan los textos aprobados de content/home.ts.
// Reglas de copy: no mencionar "hecha en código", IA, ni que las webs se preparan para Google o las IAs.

export interface StoryScene {
  /** número que se ve en la escena (mono) */
  num: string;
  title?: string;
  lines: string[];
}

export interface KosmosService {
  num: string;
  title: string;
  text: string;
  price: string | null;
  href: string;
}

/** Caso que va solo como texto (todavía sin imágenes nuevas). */
export interface CaseLink {
  slug: string;
  name: string;
  kind: string;
}

const KIND: Record<Locale, Record<ProjectService, string>> = {
  es: { branding: 'branding', websites: 'web', 'content-motion': 'contenido', 'systems-automation': 'automatización' },
  en: { branding: 'branding', websites: 'web', 'content-motion': 'content', 'systems-automation': 'automation' },
};

/** Los casos que no están en la grilla con imagen. Al sumar uno a la grilla, sale solo de esta lista. */
function moreCases(locale: Locale, shown: CaseItem[]): CaseLink[] {
  return projects
    .filter((p) => !shown.some((c) => c.slug === p.slug))
    .map((p) => ({
      slug: p.slug,
      name: locale === 'en' ? p.nameEN ?? p.name : p.name,
      kind: p.services.map((x) => KIND[locale][x]).join(' + '),
    }));
}

export interface KosmosHomeContent {
  locale: Locale;
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  header: { h1: string; cta: string; ctaShort: string; switchLang: string; switchAria: string; homeAria: string; nav: { services: string; work: string; about: string; contact: string }; menu: string; navAria: string };
  hero: { lines: string[]; intro: string; meta: string[]; bar: [string, string, string] };
  marquee: string;
  process: { label: string; steps: { label: string; title: string; text: string }[] };
  scrollHint: string;
  /** botón para saltear la historia e ir directo a los servicios */
  skipIntro: string;
  /** etiquetas de los cursores del inicio: puestos, no nombres */
  collabRoles: [string, string, string];
  /** texto accesible de la escena del wordmark (la palabra se dibuja con píxeles) */
  wordmarkSr: string;
  scenes: StoryScene[];
  closing: { statement: string; cta: string; call: string };
  services: { label: string; h2: string; items: KosmosService[] };
  work: { label: string; h2: string; items: CaseItem[]; moreLabel: string; more: CaseLink[] };
  about: { label: string; h2: string; text: string; more: string };
  contact: { label: string; h2: string; text: string; cta: string; call: string; emailPrefix: string };
  footer: { nav: string; talk: string; top: string; serviceLinks: { label: string; href: string }[]; work: string; privacy: string; build: string };
  ids: { story: string; services: string; plans: string; work: string; about: string; contact: string };
}

const price = (p: string) => (showHomePrices ? p : null);

/** Enlaces del pie a las páginas de servicio (llegan desde la home y desde todos los casos). */
const serviceLinks = (l: Locale, labels: [string, string, string, string]) =>
  (['websites', 'branding', 'content-motion', 'systems-automation'] as const).map((s, i) => ({ label: labels[i]!, href: pathFor(l, ['services', s]) }));

const ES: KosmosHomeContent = {
  locale: 'es',
  meta: {
    title: 'Branding, diseño web y SEO para pymes — Somos Kosmos',
    description:
      'Estudio de branding, diseño web y SEO para pymes. Tu marca, tu web y tu visibilidad en Google, resueltas por un mismo equipo. Webs a medida, sin plantillas.',
    ogTitle: 'Somos Kosmos — Del caos a Kosmos',
    ogDescription: 'Estudio independiente de branding, diseño web y SEO. Tu web tiene que trabajar para tu negocio.',
  },
  header: {
    h1: 'Estudio de branding, diseño web y SEO',
    cta: 'Iniciar un proyecto',
    ctaShort: 'Iniciar proyecto',
    switchLang: 'EN',
    switchAria: 'EN, English version',
    homeAria: 'Somos Kosmos, inicio',
    nav: { services: 'Servicios', work: 'Proyectos', about: 'Nosotros', contact: 'Contacto' },
    menu: 'Menú',
    navAria: 'Navegación principal',
  },
  hero: {
    lines: ['Estudio de branding,', 'diseño web y SEO'],
    intro: 'Convertimos ideas sueltas en marcas y webs que trabajan para tu negocio.',
    meta: ['Estudio independiente', 'Online · Todo el mundo'],
    bar: ['Bajá para ver ↓', 'Del caos a Kosmos', 'Branding · Web · SEO'],
  },
  marquee: 'Tu web tiene que trabajar para tu negocio',
  process: { label: 'Cómo trabajamos', steps: HOME.es.process.steps },
  scrollHint: 'Bajá',
  skipIntro: 'Saltar intro',
  collabRoles: ['Branding', 'Diseño web', 'SEO'],
  wordmarkSr: 'Kosmos',
  scenes: [
    { num: '01', lines: ['Todo empieza con una idea.'] },
    {
      num: '02',
      lines: [
        'Después llegan las preguntas, las opciones y las decisiones.',
        'Mucho ruido. Poco orden. Ninguna dirección clara.',
      ],
    },
    {
      num: '03',
      lines: [
        'El desafío es conectar las ideas.',
        'En Kosmos transformamos ideas dispersas en una dirección clara, con estrategia, prioridades y objetivos definidos.',
      ],
    },
    {
      num: '04',
      title: 'De las ideas a un sistema. Del caos a Kosmos.',
      lines: [
        'Somos un estudio independiente de branding, diseño web y SEO.',
        'Creamos marcas y webs que conectan identidad, diseño y tecnología.',
      ],
    },
    {
      num: '05',
      title: 'Primero, una marca clara. Después, una web que la haga trabajar.',
      lines: [
        'Si tu marca todavía no está definida, empezamos por ahí: identidad, mensajes y tono.',
        'Si ya la tenés, la llevamos a una web pensada para que te encuentren y te elijan.',
      ],
    },
  ],
  closing: {
    statement: 'Tu web tiene que trabajar para tu negocio.',
    cta: 'Iniciar un proyecto',
    call: 'Agendar una llamada de 20 min',
  },
  services: {
    label: 'Servicios',
    h2: 'Lo que hacemos',
    items: [
      {
        num: '01',
        title: 'Branding',
        text: 'Posicionamiento, identidad visual y sistemas de comunicación.',
        price: price('Cotizamos por alcance'),
        href: pathFor('es', ['services', 'branding']),
      },
      {
        num: '02',
        title: 'Diseño y desarrollo web',
        text: 'UX/UI, diseño y desarrollo de sitios rápidos, responsive y hechos a medida, sin plantillas.',
        price: price('Desde 650 €'),
        href: pathFor('es', ['services', 'websites']),
      },
      {
        num: '03',
        title: 'SEO y plan mensual',
        text: 'Posicionamiento en buscadores, contenido, ficha de Google, mantenimiento y cambios en tu web todo el año.',
        price: price('Desde 300 €/mes'),
        href: `${pathFor('es', ['services', 'websites'])}#pricing`,
      },
      {
        num: '04',
        title: 'Contenido y automatizaciones',
        text: 'Piezas para redes y flujos que te ahorran tiempo, como respuestas automáticas.',
        price: price('Cotizamos por alcance'),
        href: pathFor('es', ['services', 'systems-automation']),
      },
    ],
  },
  work: {
    label: 'Proyectos',
    h2: 'Proyectos',
    items: [...HOME.es.cases.featured, ...HOME.es.cases.more],
    moreLabel: 'Más proyectos',
    more: moreCases('es', [...HOME.es.cases.featured, ...HOME.es.cases.more]),
  },
  about: { label: 'Sobre nosotros', h2: HOME.es.about.h2, text: HOME.es.about.text, more: 'Iniciar un proyecto' },
  contact: {
    label: 'Contacto',
    h2: '¿Empezamos?',
    text: 'Contanos qué necesitás y te respondemos con una propuesta.',
    cta: 'Iniciar un proyecto',
    call: 'Agendar una llamada de 20 min',
    emailPrefix: 'O escribinos a',
  },
  footer: { nav: 'Navegar', talk: 'Hablemos', top: 'Volver arriba', serviceLinks: serviceLinks('es', ['Diseño web', 'Branding', 'Contenido para redes', 'Automatizaciones']), work: 'Proyectos', privacy: 'Privacidad', build: 'versión' },
  ids: { story: 'historia', services: 'servicios', plans: 'planes', work: 'casos', about: 'nosotros', contact: 'contacto' },
};

const EN: KosmosHomeContent = {
  locale: 'en',
  meta: {
    title: 'Web design, branding & SEO for small businesses — Somos Kosmos',
    description:
      'Branding, web design and SEO studio for small businesses. Your brand, your website and your visibility on Google, handled by one team. No templates.',
    ogTitle: 'Somos Kosmos — From chaos to Kosmos',
    ogDescription: 'Independent branding, web design and SEO studio. Your website should work for your business.',
  },
  header: {
    h1: 'Branding, web design & SEO studio',
    cta: 'Start a project',
    ctaShort: 'Start a project',
    switchLang: 'ES',
    switchAria: 'ES, versión en español',
    homeAria: 'Somos Kosmos, home',
    nav: { services: 'Services', work: 'Projects', about: 'About', contact: 'Contact' },
    menu: 'Menu',
    navAria: 'Main navigation',
  },
  hero: {
    lines: ['Branding, web design', '& SEO studio'],
    intro: 'We turn scattered ideas into brands and websites that work for your business.',
    meta: ['Independent studio', 'Online · Worldwide'],
    bar: ['Scroll to explore ↓', 'From chaos to Kosmos', 'Branding · Web · SEO'],
  },
  marquee: 'Your website should work for your business',
  process: { label: 'How we work', steps: HOME.en.process.steps },
  scrollHint: 'Scroll',
  skipIntro: 'Skip intro',
  collabRoles: ['Branding', 'Web design', 'SEO'],
  wordmarkSr: 'Kosmos',
  scenes: [
    { num: '01', lines: ['Everything starts with an idea.'] },
    {
      num: '02',
      lines: [
        'Then come the questions, the options and the decisions.',
        'Lots of noise. Little order. No clear direction.',
      ],
    },
    {
      num: '03',
      lines: [
        'The challenge is connecting the ideas.',
        'At Kosmos, we turn scattered ideas into a clear direction through strategy, priorities and defined goals.',
      ],
    },
    {
      num: '04',
      title: 'From ideas to a system. From chaos to Kosmos.',
      lines: [
        'We are an independent branding, web design and SEO studio.',
        'We build brands and websites that bring identity, design and technology together.',
      ],
    },
    {
      num: '05',
      title: 'First, a clear brand. Then, a website that puts it to work.',
      lines: [
        'If your brand isn’t defined yet, we start there: identity, messaging and tone.',
        'If you already have one, we take it to a website built so people find you and choose you.',
      ],
    },
  ],
  closing: {
    statement: 'Your website should work for your business.',
    cta: 'Start a project',
    call: 'Book a 20-min call',
  },
  services: {
    label: 'Services',
    h2: 'What we do',
    items: [
      {
        num: '01',
        title: 'Branding',
        text: 'Positioning, visual identity and communication systems.',
        price: price('Quoted by scope'),
        href: pathFor('en', ['services', 'branding']),
      },
      {
        num: '02',
        title: 'Web design & development',
        text: 'UX/UI, design and development of fast, responsive, made-to-measure websites. No templates.',
        price: price('From €650'),
        href: pathFor('en', ['services', 'websites']),
      },
      {
        num: '03',
        title: 'SEO & monthly plan',
        text: 'Search visibility, content, your Google profile, upkeep and changes to your website all year round.',
        price: price('From €300/month'),
        href: `${pathFor('en', ['services', 'websites'])}#pricing`,
      },
      {
        num: '04',
        title: 'Content & automation',
        text: 'Social media pieces and workflows that save you time, such as automatic replies.',
        price: price('Quoted by scope'),
        href: pathFor('en', ['services', 'systems-automation']),
      },
    ],
  },
  work: {
    label: 'Projects',
    h2: 'Projects',
    items: [...HOME.en.cases.featured, ...HOME.en.cases.more],
    moreLabel: 'More projects',
    more: moreCases('en', [...HOME.en.cases.featured, ...HOME.en.cases.more]),
  },
  about: { label: 'About', h2: HOME.en.about.h2, text: HOME.en.about.text, more: 'Start a project' },
  contact: {
    label: 'Contact',
    h2: 'Shall we start?',
    text: "Tell us what you need and we'll get back to you with a proposal.",
    cta: 'Start a project',
    call: 'Book a 20-min call',
    emailPrefix: 'Or email us at',
  },
  footer: { nav: 'Navigate', talk: "Let's talk", top: 'Back to top', serviceLinks: serviceLinks('en', ['Web design', 'Branding', 'Social content', 'Automation']), work: 'Projects', privacy: 'Privacy', build: 'build' },
  ids: { story: 'story', services: 'services', plans: 'plans', work: 'work', about: 'about', contact: 'contact' },
};

export const KOSMOS_HOME: Record<Locale, KosmosHomeContent> = { es: ES, en: EN };
export const KOSMOS_EMAIL = SITE.email;
