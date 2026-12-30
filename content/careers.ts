import type { Locale } from '@/lib/site';
import { SITE } from '@/lib/site';
import type { TitledText } from './services-kosmos';

// Página de Careers (dic 2026, pedido de Coti): portada general, los roles abiertos (hoy uno, Business
// Developer) y la postulación abierta para quien no encuentra el suyo.
// El puesto es remoto. No se habla de sueldo ni de condiciones (decisión de Coti, 30/12/2026).
// Las postulaciones llegan por email a SITE.email, con el asunto ya escrito.

export interface CareersContent {
  /** nombre corto, el que se ve grande y en el pie */
  name: string;
  h1: string;
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  apply: string;
  see: string;
  /** postulación abierta: en la portada y al final */
  open: { cta: string; label: string; title: string; text: string; button: string; subject: string };
  role: { label: string; title: string; text: string; facts: [string, string][] };
  tasks: { label: string; items: TitledText[] };
  profile: { label: string; items: string[]; plusTitle: string; plus: string[] };
  how: { label: string; title: string; text: string; direct: string };
  subject: string;
}

export const CAREERS: Record<Locale, CareersContent> = {
  es: {
    name: 'Careers',
    h1: 'Diseñamos marcas y webs, y buscamos personas que quieran hacerlo con nosotros.',
    meta: {
      title: 'Careers: trabajá con nosotros',
      description: 'Sumate a Somos Kosmos, estudio de branding y diseño web. Mirá los roles abiertos o postulate aunque no encuentres el tuyo.',
      ogTitle: 'Trabajá con nosotros — Somos Kosmos',
      ogDescription: 'Mirá los roles abiertos o postulate aunque no encuentres el tuyo.',
    },
    apply: 'Postularme',
    see: 'Ver roles',
    open: {
      cta: 'Postularme aunque no esté mi rol',
      label: 'Postulación abierta',
      title: '¿No encontraste tu rol? Escribinos igual.',
      text: 'Contanos qué hacés y en qué te gustaría trabajar con nosotros. Sumá tu portfolio, tu CV o tu LinkedIn.',
      button: 'Postularme igual',
      subject: 'Postulación abierta',
    },
    role: {
      label: 'Roles abiertos',
      title: 'Business Developer',
      text: 'Vas a ser la primera persona de Kosmos con la que habla un cliente. Encontrás empresas que necesitan una marca o una web, entendés qué les hace falta y las acompañás hasta que empieza el proyecto.',
      facts: [['Modalidad', 'Remoto'], ['Idiomas', 'Español e inglés']],
    },
    tasks: {
      label: 'Qué vas a hacer',
      items: [
        { title: 'Buscar', text: 'Encontrar empresas que necesiten una marca, una web o las dos cosas.' },
        { title: 'Contactar', text: 'Escribirles con un mensaje pensado para cada una, no con uno copiado y pegado.' },
        { title: 'Escuchar', text: 'Tener la primera charla y entender qué necesitan de verdad.' },
        { title: 'Proponer', text: 'Armar la propuesta junto al equipo.' },
        { title: 'Seguir', text: 'Hacer el seguimiento de cada conversación hasta el cierre.' },
        { title: 'Cuidar', text: 'Mantener la relación con clientes y contactos cuando el proyecto termina.' },
      ],
    },
    profile: {
      label: 'Qué buscamos',
      items: [
        'Experiencia vendiendo servicios, mejor si fueron de diseño, web o marketing.',
        'Iniciativa para abrir conversaciones con gente que todavía no nos conoce.',
        'Buena escritura: mensajes claros, cortos y sin vueltas.',
        'Español e inglés para escribir y para hablar con clientes.',
        'Orden para que ninguna conversación quede sin respuesta.',
      ],
      plusTitle: 'Suma si tenés',
      plus: ['Contactos en turismo u hotelería.', 'Otro idioma.'],
    },
    how: {
      label: 'Postularte a este rol',
      title: 'Escribinos y contanos qué vendiste y a quién.',
      text: 'Mandanos tu CV o tu LinkedIn y unas líneas sobre un cliente que hayas conseguido: cómo llegaste y qué le hizo decir que sí.',
      direct: 'O escribinos directo a',
    },
    subject: 'Postulación: Business Developer',
  },
  en: {
    name: 'Careers',
    h1: 'We design brands and websites, and we’re looking for people who want to do it with us.',
    meta: {
      title: 'Careers: work with us',
      description: 'Join Somos Kosmos, a branding and web design studio. See our open roles, or apply even if you can’t find yours.',
      ogTitle: 'Work with us — Somos Kosmos',
      ogDescription: 'See our open roles, or apply even if you can’t find yours.',
    },
    apply: 'Apply',
    see: 'See roles',
    open: {
      cta: 'Apply even if your role isn’t listed',
      label: 'Open application',
      title: 'Can’t find your role? Write to us anyway.',
      text: 'Tell us what you do and what you’d like to work on with us. Add your portfolio, CV or LinkedIn.',
      button: 'Apply anyway',
      subject: 'Open application',
    },
    role: {
      label: 'Open roles',
      title: 'Business Developer',
      text: 'You’ll be the first person at Kosmos a client talks to. You find companies that need a brand or a website, understand what they’re missing and stay with them until the project starts.',
      facts: [['Location', 'Remote'], ['Languages', 'English and Spanish']],
    },
    tasks: {
      label: 'What you’ll do',
      items: [
        { title: 'Find', text: 'Spot companies that need a brand, a website or both.' },
        { title: 'Reach out', text: 'Write to each one with a message meant for them, not a copy and paste.' },
        { title: 'Listen', text: 'Have the first conversation and understand what they really need.' },
        { title: 'Propose', text: 'Put the proposal together with the team.' },
        { title: 'Follow up', text: 'Keep every conversation moving until it closes.' },
        { title: 'Look after', text: 'Stay in touch with clients and contacts once the project ends.' },
      ],
    },
    profile: {
      label: 'What we’re looking for',
      items: [
        'Experience selling services, ideally design, web or marketing.',
        'The initiative to start conversations with people who don’t know us yet.',
        'Good writing: clear, short messages that get to the point.',
        'English and Spanish, for writing and for talking to clients.',
        'The organization to never leave a conversation unanswered.',
      ],
      plusTitle: 'Nice to have',
      plus: ['Contacts in tourism or hospitality.', 'Another language.'],
    },
    how: {
      label: 'Apply for this role',
      title: 'Write to us and tell us what you’ve sold, and to whom.',
      text: 'Send us your CV or LinkedIn and a few lines about a client you brought in: how you got there and what made them say yes.',
      direct: 'Or write to us directly at',
    },
    subject: 'Application: Business Developer',
  },
};

const mail = (subject: string) => `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;
export const applyHref = (l: Locale) => mail(CAREERS[l].subject);
export const openHref = (l: Locale) => mail(CAREERS[l].open.subject);
