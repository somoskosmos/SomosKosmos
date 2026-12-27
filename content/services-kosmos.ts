import type { Locale } from '@/lib/site';
import type { ServiceSlug } from '@/content/services';
import { lowestPrice, priceSummary } from './plans';

// Textos de las páginas de servicio con el estilo de la home nueva (dic 2026, pedido de Coti): descripción, cómo
// trabajamos y preguntas frecuentes. El contacto es el mismo para todas (SERVICE_CONTACT).
// Los H1 y los títulos de Google son los que ya estaban publicados.
// Precios "desde": solo en diseño web y siempre desde content/plans.ts (decisión de Fede, 27/12).
// Reglas de copy: sin "en código", IA ni que las webs se preparan para Google o las IAs, y sin dron.

export interface TitledText { title: string; text: string }

export interface ServiceContent {
  /** nombre corto, el que se ve grande */
  name: string;
  h1: string;
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  /** nombre y descripción para los datos estructurados */
  schema: { name: string; description: string; breadcrumb: string };
  intro: string;
  items: TitledText[];
  note?: string;
  /** bloque aparte con su propio enlace (el "SEO y plan mensual" de la home llega a #pricing) */
  extra?: { id: string; label: string; text: string };
  /** proyectos que se listan con enlace al caso (los nombres y textos salen de content/projects.ts) */
  work?: string[];
  /** lista de planes con precio "desde" (content/plans.ts) */
  plans?: boolean;
  steps: TitledText[];
  stepsNote: string;
  faq: { q: string; a: string }[];
}

const FROM = {
  es: lowestPrice('es') ? ` Planes ${lowestPrice('es')!.toLowerCase()}.` : '',
  en: lowestPrice('en') ? ` Plans ${lowestPrice('en')!.toLowerCase()}.` : '',
};

const ES: Record<ServiceSlug, ServiceContent> = {
  websites: {
    name: 'Diseño web',
    h1: 'Diseño de páginas web para pymes: sitios que explican lo que hacés y ayudan a que te elijan.',
    meta: {
      title: 'Diseño de páginas web para pymes',
      description: 'Diseñamos tu web a medida, sin plantillas: landings, sitios corporativos y páginas para turismo o comercios. Diseño, SEO base y publicación en 1–4 semanas.',
      ogTitle: 'Diseño de páginas web para pymes — Somos Kosmos',
      ogDescription: `Sitios a medida, sin plantillas. Diseño UX/UI, SEO base, formularios y publicación.${FROM.es}`,
    },
    schema: {
      name: 'Diseño de páginas web para pymes',
      description: 'Diseño y desarrollo de sitios web a medida, sin plantillas, para pymes, marcas y proyectos personales. Incluye SEO base, gestor de contenido, formularios y pruebas en varios dispositivos.',
      breadcrumb: 'Diseño web',
    },
    intro: 'Tu web es el lugar donde alguien decide si te escribe o sigue de largo. La diseñamos desde cero, sin plantillas, para que se entienda rápido qué hacés y no se parezca a ninguna otra.',
    items: [
      { title: 'Estructura', text: 'Ordenamos el contenido antes de diseñar: qué va primero, qué sobra y qué tiene que hacer quien entra.' },
      { title: 'Diseño UX/UI a medida', text: 'Cada pantalla se diseña para tu marca. Sin plantillas ni constructores.' },
      { title: 'Para todas las pantallas', text: 'Rápida y cuidada en celular, tablet y escritorio. La probamos en varios dispositivos antes de publicar.' },
      { title: 'SEO base', text: 'Títulos, descripciones y estructura resueltos desde el primer día, para que te encuentren.' },
      { title: 'Fácil de actualizar', text: 'Si querés manejarla por tu cuenta, la dejamos lista para que cambies textos e imágenes.' },
      { title: 'Publicación', text: 'Formularios de contacto, dominio y salida al aire: nos ocupamos nosotros.' },
    ],
    note: 'No incluye estrategia de contenido ni carga masiva de contenido. Blog, newsletter, press kit o tienda se pueden sumar después.',
    extra: {
      id: 'pricing',
      label: 'SEO y plan mensual',
      text: 'Una web publicada recién empieza. Con el plan mensual nos ocupamos todo el año del SEO, el contenido, tu ficha de Google y los cambios en tu web, con un informe cada mes.',
    },
    work: ['mareboats', 'calmo', 'the-red-guild', 'ethperience', 'fede-garcia', 'deltarowling'],
    plans: true,
    steps: [
      { title: 'Brief', text: 'Un cuestionario para entender tu negocio, tus objetivos y tus referencias.' },
      { title: 'Moodboard', text: 'Referencias visuales y estructura de la web, antes de diseñar.' },
      { title: 'Diseño y desarrollo', text: 'Diseñamos y construimos tu web, con tu aprobación en cada etapa.' },
      { title: 'Ajustes y publicación', text: 'Probamos todo en varios dispositivos, conectamos el dominio y la publicamos.' },
    ],
    stepsNote: 'Cada entrega tiene 2 a 3 rondas de feedback.',
    faq: [
      { q: '¿Cuánto tarda una web?', a: 'Una landing page para un negocio tarda entre 1 y 4 semanas, un sitio de 7 páginas entre 2 y 3 semanas y un sitio de artista entre 3 y 4 semanas. Depende de que tengas los textos y las fotos listos.' },
      { q: '¿Voy a poder modificarla después?', a: 'Sí. Si querés gestionarla por tu cuenta, la armamos para que edites textos e imágenes sin ayuda. Si preferís no ocuparte, podés sumar el plan mensual.' },
      { q: '¿Trabajan con Wix u otros constructores?', a: 'No. Diseñamos cada web desde cero, sin plantillas ni constructores. El resultado es un sitio rápido, único y que puede crecer con tu negocio.' },
      { q: '¿Cuánto cuesta una página web?', a: priceSummary('es') ?? 'Depende del alcance: cuántas páginas, qué funciones y en cuántos idiomas. Te pasamos el número en la primera llamada.' },
      { q: '¿Cómo es el pago?', a: 'Trabajamos con transferencia: 50% al comenzar el proyecto y 50% al entregar.' },
      { q: '¿La web puede estar en varios idiomas?', a: 'Sí. Lo definimos al principio, así entra en la propuesta.' },
      { q: '¿Trabajan solo en Argentina?', a: 'No. Trabajamos de forma online con empresas de todo el mundo.' },
    ],
  },
  branding: {
    name: 'Branding',
    h1: 'Diseño de identidad de marca para que te reconozcan y confíen en vos.',
    meta: {
      title: 'Diseño de identidad de marca',
      description: 'Diseñamos la identidad visual de tu marca: logo, tipografía, color, piezas y manual de marca. Para pymes, startups y marcas personales que quieren que las reconozcan.',
      ogTitle: 'Diseño de identidad de marca — Somos Kosmos',
      ogDescription: 'Una identidad de marca para que te reconozcan y confíen en vos. Logo, tipografía, color y sistema completo.',
    },
    schema: {
      name: 'Diseño de identidad de marca',
      description: 'Diseño de identidad visual, logotipo, tipografía, paleta de color y guías de marca con uso real para pymes, startups y marcas personales.',
      breadcrumb: 'Branding',
    },
    intro: 'Una marca clara hace que todo lo demás sea más fácil: la web, las redes, la próxima propuesta. Diseñamos tu identidad completa, con reglas simples para que se vea igual en todos lados.',
    items: [
      { title: 'Punto de partida', text: 'Entendemos tu negocio, a quién le hablás y qué te hace distinto antes de dibujar nada.' },
      { title: 'Dirección visual', text: 'Un moodboard con referencias para acordar el rumbo antes de diseñar.' },
      { title: 'Logo', text: 'Un logo propio, pensado para funcionar en grande, en chico y en cualquier fondo.' },
      { title: 'Tipografía y color', text: 'Un sistema que se reconoce aunque el logo no esté.' },
      { title: 'Guía de marca', text: 'Reglas de uso real, para que tu equipo o un proveedor usen la marca igual.' },
      { title: 'Archivos editables', text: 'Al final del proyecto, la marca es tuya, con todos sus archivos.' },
    ],
    note: 'Si también necesitás la web, trabajamos marca y sitio en paralelo, con el mismo equipo.',
    work: ['security-alliance', 'nude', 'orbita', 'pancito', 'calmo', 'the-red-guild'],
    steps: [
      { title: 'Brief', text: 'Un cuestionario para entender el negocio, el cliente y la competencia.' },
      { title: 'Moodboard', text: 'Dirección visual y referencias, antes de diseñar.' },
      { title: 'Diseño del sistema', text: 'Logo, tipografía y color, trabajando juntos.' },
      { title: 'Guía y entrega', text: 'La guía de marca con reglas de uso real y los archivos editables.' },
    ],
    stepsNote: 'Cada entrega tiene 2 a 3 rondas de feedback.',
    faq: [
      { q: '¿Qué recibo al final del proyecto de branding?', a: 'Un sistema de identidad: logo, tipografía, paleta de color y una guía de marca con reglas de uso real, para que cualquier persona del equipo (o un proveedor) use la marca igual. También te entregamos los archivos editables.' },
      { q: '¿Hacen rebranding de una empresa que ya tiene marca?', a: 'Sí. Es un trabajo distinto al de empezar de cero: parte del valor es decidir qué conservar y qué cambiar sin perder reconocimiento. Nude es un ejemplo: rediseño de marca y web para una marca natural de cuidado de la piel.' },
      { q: '¿Puedo contratar branding y web juntos?', a: 'Sí, y es lo más eficiente. Trabajamos marca y sitio en paralelo con el mismo equipo. Lo ves en Calmo, The Red Guild y Nude.' },
      { q: '¿Entregan los archivos editables?', a: 'Sí. Al final del proyecto te entregamos los archivos editables de la marca.' },
      { q: '¿Cuánto cuesta?', a: 'Cotizamos cada proyecto por alcance. Te pasamos el número en la primera llamada.' },
    ],
  },
  'content-motion': {
    name: 'Contenido para redes',
    h1: 'Contenido para redes sociales de marcas: piezas y campañas pensadas para atraer y generar resultados.',
    meta: {
      title: 'Contenido para redes sociales de marcas',
      description: 'Plantillas para redes, piezas para campañas, motion, fotografía y video para marcas que quieren sostener su presencia con una imagen consistente.',
      ogTitle: 'Contenido para redes sociales de marcas — Somos Kosmos',
      ogDescription: 'Piezas para redes y campañas pensadas para atraer y generar resultados. Plantillas reutilizables, motion, foto y video.',
    },
    schema: {
      name: 'Contenido para redes sociales de marcas',
      description: 'Diseño de contenido para redes, plantillas reutilizables, motion graphics, fotografía y video para marcas.',
      breadcrumb: 'Contenido para redes',
    },
    intro: 'Publicar seguido es difícil. Publicar seguido y que siempre se vea como tu marca, más todavía. Diseñamos piezas y sistemas para que sostengas tu presencia sin empezar de cero cada semana.',
    items: [
      { title: 'Auditoría de redes', text: 'Qué funciona hoy, qué no y por dónde conviene empezar.' },
      { title: 'Piezas para redes', text: 'Publicaciones, historias y anuncios, por única vez o todos los meses.' },
      { title: 'Plantillas con tu marca', text: 'Más de 20 plantillas de Canva reutilizables, con un tutorial para usarlas.' },
      { title: 'Motion', text: 'Tu marca en movimiento: animaciones cortas para redes y campañas.' },
      { title: 'Foto y video', text: 'Fotografía y video para marcas y negocios de turismo.' },
      { title: 'Presentaciones', text: 'Rediseñamos tus decks para que hablen el mismo idioma que tu marca.' },
    ],
    work: ['calmo', 'nude', 'the-red-guild'],
    steps: [
      { title: 'Auditoría', text: 'Qué tenés hoy, qué funciona y qué conviene cambiar.' },
      { title: 'Dirección', text: 'Dirección de arte, tono y plan de piezas.' },
      { title: 'Producción', text: 'Diseño, motion, foto y video, según el plan.' },
      { title: 'Entrega', text: 'Piezas listas para publicar.' },
    ],
    stepsNote: 'Primero definimos qué querés que pase: más seguidores, más consultas o más ventas. Después pensamos las piezas.',
    faq: [
      { q: '¿Hacen contenido mensual o puntual?', a: 'Las dos cosas. Hacemos piezas mensuales para tus redes, y también podemos armar plantillas de Canva con tutorial para que vos manejes la frecuencia.' },
      { q: '¿Qué incluyen las plantillas de Canva?', a: 'Un set de más de 20 plantillas reutilizables basadas en tu identidad, con un tutorial para que cualquier persona las edite sin romper la marca.' },
      { q: '¿Pueden auditar nuestras redes antes?', a: 'Sí. Hacemos auditoría de redes y propuesta de mejora como paso previo si no sabés dónde conviene invertir.' },
      { q: '¿Producen foto y video?', a: 'Sí, fotografía y video para marcas y para turismo. Lo vemos según el proyecto y el lugar.' },
      { q: '¿Cuánto cuesta?', a: 'Cotizamos cada proyecto por alcance. Te pasamos el número en la primera llamada.' },
    ],
  },
  'systems-automation': {
    name: 'Automatizaciones',
    h1: 'Automatización de WhatsApp para negocios que quieren dejar de responder todo a mano.',
    meta: {
      title: 'Automatización de WhatsApp y procesos para negocios',
      description: 'Automatizamos mensajes, ventas y procesos de atención: bots de WhatsApp, flujos en n8n e integraciones. Para pymes que quieren dejar de responder y cargar todo a mano.',
      ogTitle: 'Automatización de WhatsApp y procesos — Somos Kosmos',
      ogDescription: 'Tu negocio funcionando solo. Bots de WhatsApp, flujos en n8n, integraciones y seguimiento automático de ventas.',
    },
    schema: {
      name: 'Automatización de WhatsApp y procesos para negocios',
      description: 'Automatización de WhatsApp, procesos de ventas, flujos entre herramientas y sistemas de diseño para equipos chicos.',
      breadcrumb: 'Automatizaciones',
    },
    intro: 'Hay tareas que se repiten todos los días y te sacan tiempo para lo importante. Las conectamos para que pasen solas: mensajes, reservas, seguimientos y datos que hoy copiás a mano.',
    items: [
      { title: 'Asistente de WhatsApp', text: 'Menú, respuestas y derivación a una persona cuando hace falta.' },
      { title: 'Seguimiento de clientes', text: 'Cada consulta nueva recibe respuesta y nadie queda en el olvido.' },
      { title: 'Reservas y recordatorios', text: 'Confirmaciones de reservas, avisos de pago y recordatorios automáticos.' },
      { title: 'Herramientas conectadas', text: 'Tu CRM, planillas, calendario y facturación, compartiendo la misma información.' },
      { title: 'Datos en su lugar', text: 'Lo que llega por redes y formularios se carga solo donde lo necesitás.' },
      { title: 'Sistemas de diseño', text: 'Componentes y reglas para que todas tus piezas salgan iguales.' },
    ],
    steps: [
      { title: 'Mapeo', text: 'Vemos qué hacés hoy a mano y por dónde se pierde tiempo.' },
      { title: 'Primer flujo', text: 'Armamos el flujo que más tiempo te ahorra y lo activamos.' },
      { title: 'Pruebas', text: 'Lo probamos y lo ajustamos.' },
      { title: 'Entrega', text: 'Se lo pasamos a tu equipo, funcionando.' },
    ],
    stepsNote: 'Arrancamos por el proceso que más tiempo te come y después sumamos. Cada entrega tiene 2 a 3 rondas de feedback.',
    faq: [
      { q: '¿Qué pueden automatizar?', a: 'Respuestas y seguimiento de clientes por WhatsApp, procesos de venta, integraciones entre las herramientas que ya usás y cualquier flujo que hoy hagas a mano y se repita. Hacemos todo lo que se pueda conectar por API o por WhatsApp Business.' },
      { q: '¿Hace falta tener algo antes de empezar?', a: 'Nos sirven: una cuenta de WhatsApp Business (o la posibilidad de abrirla), acceso a las herramientas que ya usás (planillas, CRM, calendarios, mails) y una lista corta de las cosas que te comen tiempo. Si no sabés por dónde empezar, lo mapeamos juntos en la primera llamada.' },
      { q: '¿Con qué herramientas trabajan?', a: 'Los flujos los armamos en n8n y los bots, sobre WhatsApp.' },
      { q: '¿Después se puede cambiar?', a: 'Sí, el flujo se puede modificar después de la entrega. También ofrecemos mantenimiento mensual: las condiciones las vemos según el proyecto.' },
      { q: '¿Qué es un sistema de diseño y por qué lo ofrecen junto?', a: 'Es un conjunto de componentes, estilos y reglas para que tu marca se mantenga igual en todas las piezas: web, redes, mails y presentaciones. Un bot ordena lo que tu negocio responde; un sistema de diseño, cómo se ve.' },
      { q: '¿Cuánto cuesta?', a: 'Cotizamos cada proyecto por alcance. Te pasamos el número en la primera llamada.' },
    ],
  },
};

const EN: Record<ServiceSlug, ServiceContent> = {
  websites: {
    name: 'Web design',
    h1: 'We build websites that explain what you do, organize your info and help people choose you.',
    meta: {
      title: 'Website design for small businesses',
      description: 'Made-to-measure websites, no templates: landings, business sites and pages for tourism or retail. Design, baseline SEO and launch in 1–4 weeks.',
      ogTitle: 'Website design for small businesses — Somos Kosmos',
      ogDescription: `Made-to-measure websites, no templates. UX/UI design, baseline SEO, forms and launch.${FROM.en}`,
    },
    schema: {
      name: 'Website design for small businesses',
      description: 'Design and development of made-to-measure websites, without templates, for small businesses, brands and personal projects. Includes baseline SEO, content management, forms and testing across devices.',
      breadcrumb: 'Web design',
    },
    intro: 'Your website is where someone decides to write to you or move on. We design it from scratch, without templates, so people quickly get what you do and it looks like no one else’s.',
    items: [
      { title: 'Structure', text: 'We organize the content before designing: what comes first, what to drop and what visitors should do next.' },
      { title: 'Custom UX/UI design', text: 'Every screen is designed for your brand. No templates, no site builders.' },
      { title: 'Made for every screen', text: 'Fast and polished on phone, tablet and desktop. We test it across devices before launch.' },
      { title: 'Baseline SEO', text: 'Titles, descriptions and structure sorted from day one, so people can find you.' },
      { title: 'Easy to update', text: 'If you want to run it yourself, we set it up so you can change text and images.' },
      { title: 'Launch', text: 'Contact forms, domain and going live: we take care of it.' },
    ],
    note: 'Content strategy and bulk content loading are not included. A blog, newsletter, press kit or store can be added later.',
    extra: {
      id: 'pricing',
      label: 'SEO & monthly plan',
      text: 'Launch day is just the start. With the monthly plan we look after your SEO, content, Google profile and website changes all year round, with a report every month.',
    },
    work: ['mareboats', 'calmo', 'the-red-guild', 'ethperience', 'fede-garcia', 'deltarowling'],
    plans: true,
    steps: [
      { title: 'Brief', text: 'A questionnaire to understand your business, goals and references.' },
      { title: 'Moodboard', text: 'Visual references and site structure, before designing.' },
      { title: 'Design and development', text: 'We design and build your website, with your sign-off at each stage.' },
      { title: 'Adjustments and launch', text: 'We test everything across devices, connect the domain and publish.' },
    ],
    stepsNote: 'Every deliverable has 2 to 3 rounds of feedback.',
    faq: [
      { q: 'How long does a website take?', a: 'A landing takes 1 to 4 weeks, a 7-page site 2–3 weeks and an artist website 3–4 weeks. It depends on having copy and photos ready.' },
      { q: 'Will I be able to change it later?', a: 'Yes. If you want to manage it on your own, we set it up so you can edit text and images without help. If you would rather not, you can add the monthly plan.' },
      { q: 'Do you work with Wix or other site builders?', a: 'No. We design every website from scratch, without templates or builders. The result is a fast, one-of-a-kind site that can grow with your business.' },
      { q: 'How much does it cost?', a: priceSummary('en') ?? "It depends on scope: how many pages, which features and how many languages. We'll give you the number on the first call." },
      { q: 'How does payment work?', a: 'Bank transfer: 50% at kickoff and 50% at delivery.' },
      { q: 'Can the website be in several languages?', a: 'Yes. We define it at the start, so it is part of the proposal.' },
      { q: 'Where do you work?', a: 'We work online with businesses all over the world.' },
    ],
  },
  branding: {
    name: 'Branding',
    h1: 'Brand identity design so people recognize and trust you.',
    meta: {
      title: 'Brand identity design',
      description: "We design your brand's visual identity: logo, typography, color, pieces and real-use guidelines. For small businesses, startups and personal brands.",
      ogTitle: 'Brand identity design — Somos Kosmos',
      ogDescription: 'A brand identity so people recognize and trust you. Logo, typography, color and the full system.',
    },
    schema: {
      name: 'Brand identity design',
      description: 'Visual identity design, logotype, typography, color palette and real-use brand guidelines for small businesses, startups and personal brands.',
      breadcrumb: 'Branding',
    },
    intro: 'A clear brand makes everything else easier: the website, social media, your next proposal. We design your full identity, with simple rules so it looks the same everywhere.',
    items: [
      { title: 'Starting point', text: 'We understand your business, who you talk to and what sets you apart before drawing anything.' },
      { title: 'Visual direction', text: 'A moodboard with references, so we agree on where we are going before designing.' },
      { title: 'Logo', text: 'A logo of your own, made to work big, small and on any background.' },
      { title: 'Typography and color', text: 'A system people recognize even when the logo is not there.' },
      { title: 'Brand guide', text: 'Real-use rules, so your team or a vendor uses the brand the same way.' },
      { title: 'Editable files', text: 'When the project ends, the brand is yours, with all its files.' },
    ],
    note: 'If you also need a website, we work on brand and site in parallel, with the same team.',
    work: ['security-alliance', 'nude', 'orbita', 'pancito', 'calmo', 'the-red-guild'],
    steps: [
      { title: 'Brief', text: 'A questionnaire to understand the business, the customer and the competition.' },
      { title: 'Moodboard', text: 'Visual direction and references, before designing.' },
      { title: 'System design', text: 'Logo, typography and color, working together.' },
      { title: 'Guide and delivery', text: 'The brand guide with real-use rules and the editable files.' },
    ],
    stepsNote: 'Every deliverable has 2 to 3 rounds of feedback.',
    faq: [
      { q: 'What do I get at the end of a branding project?', a: 'An identity system: logo, typography, color palette and a brand guide with real-use rules, so anyone on your team (or a vendor) uses the brand the same way. You also get the editable files.' },
      { q: 'Do you do rebranding if I already have a brand?', a: "Yes. It's different from starting from scratch: part of the value is deciding what to keep and what to change without losing recognition. Nude is an example: brand and web redesign for a natural skincare brand." },
      { q: 'Can I hire branding and website together?', a: 'Yes, and it is the most efficient option. We work brand and site in parallel with the same team. You can see it in Calmo, The Red Guild and Nude.' },
      { q: 'Do you deliver editable files?', a: 'Yes. At the end of the project you get the editable brand files.' },
      { q: 'How much does it cost?', a: "We quote every project by scope. We'll give you the number on the first call." },
    ],
  },
  'content-motion': {
    name: 'Social content',
    h1: 'Social and campaign pieces designed to attract attention and move the needle.',
    meta: {
      title: 'Social content and video production',
      description: 'Social templates, campaign pieces, motion, photography and video for brands that want to keep a consistent presence.',
      ogTitle: 'Social content and video production — Somos Kosmos',
      ogDescription: 'Social and campaign pieces designed to attract attention and move the needle. Reusable templates, motion, photo and video.',
    },
    schema: {
      name: 'Social content and video production',
      description: 'Social content design, reusable templates, motion graphics, photography and video for brands.',
      breadcrumb: 'Social content',
    },
    intro: 'Posting often is hard. Posting often and always looking like your brand is even harder. We design pieces and systems so you can keep showing up without starting from zero every week.',
    items: [
      { title: 'Social audit', text: 'What works today, what doesn’t and where it makes sense to start.' },
      { title: 'Social media pieces', text: 'Posts, stories and ads, one-off or every month.' },
      { title: 'Templates with your brand', text: '20+ reusable Canva templates, with a tutorial on how to use them.' },
      { title: 'Motion', text: 'Your brand in movement: short animations for social and campaigns.' },
      { title: 'Photo and video', text: 'Photography and video for brands and tourism businesses.' },
      { title: 'Presentations', text: 'We redesign your decks so they speak the same language as your brand.' },
    ],
    work: ['calmo', 'nude', 'the-red-guild'],
    steps: [
      { title: 'Audit', text: "What you have today, what works and what's worth changing." },
      { title: 'Direction', text: 'Art direction, tone and content plan.' },
      { title: 'Production', text: 'Design, motion, photo and video, according to the plan.' },
      { title: 'Delivery', text: 'Pieces ready to publish.' },
    ],
    stepsNote: 'First we define what you want to happen: more followers, more inquiries or more sales. Then we design the pieces.',
    faq: [
      { q: 'Do you work monthly or one-off?', a: 'Both. We produce monthly pieces for your social channels, and we can also build Canva templates with a tutorial so you handle the cadence.' },
      { q: 'What do the templates include?', a: 'A set of 20+ reusable templates based on your identity, with a tutorial so anyone can edit them without breaking the brand.' },
      { q: 'Can you audit our socials first?', a: "Yes. We offer a social audit and improvement proposal as a first step if you don't know where to invest." },
      { q: 'Do you produce photo and video?', a: 'Yes, photography and video for brands and tourism. It depends on the project and the location.' },
      { q: 'How much does it cost?', a: "We quote every project by scope. We'll give you the number on the first call." },
    ],
  },
  'systems-automation': {
    name: 'Automation',
    h1: 'Your business, running on its own.',
    meta: {
      title: 'WhatsApp and process automation for businesses',
      description: 'We automate messaging, sales and support: WhatsApp bots, n8n workflows and integrations, for small businesses tired of answering and typing everything by hand.',
      ogTitle: 'WhatsApp and process automation — Somos Kosmos',
      ogDescription: 'Your business, running on its own. WhatsApp bots, n8n flows, integrations and automatic sales follow-up.',
    },
    schema: {
      name: 'WhatsApp and process automation for businesses',
      description: 'WhatsApp automation, sales process flows, integrations between tools and design systems for small teams.',
      breadcrumb: 'Automation',
    },
    intro: 'Some tasks repeat every day and take time away from what matters. We connect them so they happen on their own: messages, bookings, follow-ups and data you copy by hand today.',
    items: [
      { title: 'WhatsApp assistant', text: 'Menu, replies and handoff to a person when needed.' },
      { title: 'Customer follow-up', text: 'Every new inquiry gets a reply and nobody is forgotten.' },
      { title: 'Bookings and reminders', text: 'Booking confirmations, payment notices and automatic reminders.' },
      { title: 'Connected tools', text: 'Your CRM, spreadsheets, calendar and invoicing, sharing the same information.' },
      { title: 'Data where it belongs', text: 'What comes in through social and forms lands where you need it.' },
      { title: 'Design systems', text: 'Components and rules so all your pieces come out consistent.' },
    ],
    steps: [
      { title: 'Mapping', text: 'We look at what you do by hand today and where time is lost.' },
      { title: 'First flow', text: 'We build the flow that saves you the most time and turn it on.' },
      { title: 'Testing', text: 'We test it and adjust it.' },
      { title: 'Handoff', text: 'We hand it over to your team, up and running.' },
    ],
    stepsNote: 'We start with the process that eats the most time and build from there. Every deliverable has 2 to 3 rounds of feedback.',
    faq: [
      { q: 'What can you automate?', a: 'Customer replies and follow-up on WhatsApp, sales processes, integrations between the tools you already use and any flow you do manually that repeats. We handle anything that can be connected via API or WhatsApp Business.' },
      { q: 'Do I need to have anything ready?', a: "Useful: a WhatsApp Business account (or the possibility to open one), access to the tools you already use (spreadsheets, CRM, calendars, email) and a short list of what eats your time. If you don't know where to start, we map it together in the first call." },
      { q: 'Which tools do you use?', a: 'We build flows in n8n and bots on WhatsApp.' },
      { q: 'Can it be changed later?', a: 'Yes, the flow can be changed after delivery. We also offer monthly maintenance; we work out the terms for each project.' },
      { q: 'What is a design system and why do you offer it together?', a: 'It is a set of components, styles and rules so your brand stays the same across every piece: web, social, email and decks. A bot organizes what your business answers; a design system, how it looks.' },
      { q: 'How much does it cost?', a: "We quote every project by scope. We'll give you the number on the first call." },
    ],
  },
};

export const SERVICE_PAGES: Record<Locale, Record<ServiceSlug, ServiceContent>> = { es: ES, en: EN };

/** Cierre de contacto, el mismo en todas las páginas de servicio. */
export const SERVICE_CONTACT: Record<Locale, { h2: string; text: string }> = {
  es: { h2: 'Empecemos tu proyecto', text: 'Contanos qué necesitás y te respondemos con una propuesta.' },
  en: { h2: 'Let’s start your project', text: "Tell us what you need and we'll get back to you with a proposal." },
};
