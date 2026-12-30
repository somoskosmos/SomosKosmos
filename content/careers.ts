import type { Locale } from '@/lib/site';
import { SITE } from '@/lib/site';
import type { TitledText } from './services-kosmos';

// Página de Careers (dic 2026, pedido de Coti): una búsqueda abierta, Business Developer.
// El puesto es remoto. No se habla de sueldo ni de condiciones (decisión de Coti, 30/12/2026).
// Las postulaciones llegan por email a SITE.email, con el asunto ya escrito.
// Para cerrar la búsqueda: sacar la página de sitemap.ts y el enlace del pie (HomeKosmos.tsx), y redirigir la dirección.

export interface CareersContent {
  /** nombre corto, el que se ve grande y en el pie */
  name: string;
  h1: string;
  meta: { title: string; description: string; ogTitle: string; ogDescription: string };
  apply: string;
  see: string;
  role: { label: string; title: string; text: string; facts: [string, string][] };
  tasks: { label: string; items: TitledText[] };
  profile: { label: string; items: string[]; plusTitle: string; plus: string[] };
  how: { label: string; title: string; text: string; direct: string };
  subject: string;
}

export const CAREERS: Record<Locale, CareersContent> = {
  es: {
    name: 'Careers',
    h1: 'Buscamos Business Developer: la persona que acerca nuevos clientes a Kosmos.',
    meta: {
      title: 'Careers: Business Developer, remoto',
      description: 'Sumate a Somos Kosmos. Buscamos Business Developer para conseguir nuevos clientes de branding y diseño web. Trabajo remoto, en español e inglés.',
      ogTitle: 'Buscamos Business Developer — Somos Kosmos',
      ogDescription: 'La persona que acerca nuevos clientes al estudio. Trabajo remoto, en español e inglés.',
    },
    apply: 'Postularme',
    see: 'Ver el puesto',
    role: {
      label: 'El puesto',
      title: 'Business Developer',
      text: 'Vas a ser la primera persona de Kosmos con la que habla un cliente. Encontrás empresas que necesitan una marca o una web, entendés qué les hace falta y las acompañás hasta que empieza el proyecto.',
      facts: [['Modalidad', 'Remoto'], ['Idiomas', 'Español e inglés'], ['Trabajás con', 'Coti y Fede, fundadores']],
    },
    tasks: {
      label: 'Qué vas a hacer',
      items: [
        { title: 'Buscar', text: 'Encontrar empresas que necesiten una marca, una web o las dos cosas.' },
        { title: 'Contactar', text: 'Escribirles con un mensaje pensado para cada una, no con uno copiado y pegado.' },
        { title: 'Escuchar', text: 'Tener la primera charla y entender qué necesitan de verdad.' },
        { title: 'Proponer', text: 'Armar la propuesta junto a Coti y Fede.' },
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
      label: 'Cómo postularte',
      title: 'Escribinos y contanos qué vendiste y a quién.',
      text: 'Mandanos tu CV o tu LinkedIn y unas líneas sobre un cliente que hayas conseguido: cómo llegaste y qué le hizo decir que sí.',
      direct: 'O escribinos directo a',
    },
    subject: 'Postulación: Business Developer',
  },
  en: {
    name: 'Careers',
    h1: 'We’re looking for a Business Developer: the person who brings new clients to Kosmos.',
    meta: {
      title: 'Careers: Business Developer, remote',
      description: 'Join Somos Kosmos. We’re looking for a Business Developer to bring in new branding and web design clients. Remote role, in English and Spanish.',
      ogTitle: 'We’re looking for a Business Developer — Somos Kosmos',
      ogDescription: 'The person who brings new clients to the studio. Remote role, in English and Spanish.',
    },
    apply: 'Apply',
    see: 'See the role',
    role: {
      label: 'The role',
      title: 'Business Developer',
      text: 'You’ll be the first person at Kosmos a client talks to. You find companies that need a brand or a website, understand what they’re missing and stay with them until the project starts.',
      facts: [['Location', 'Remote'], ['Languages', 'English and Spanish'], ['You’ll work with', 'Coti and Fede, founders']],
    },
    tasks: {
      label: 'What you’ll do',
      items: [
        { title: 'Find', text: 'Spot companies that need a brand, a website or both.' },
        { title: 'Reach out', text: 'Write to each one with a message meant for them, not a copy and paste.' },
        { title: 'Listen', text: 'Have the first conversation and understand what they really need.' },
        { title: 'Propose', text: 'Put the proposal together with Coti and Fede.' },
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
      label: 'How to apply',
      title: 'Write to us and tell us what you’ve sold, and to whom.',
      text: 'Send us your CV or LinkedIn and a few lines about a client you brought in: how you got there and what made them say yes.',
      direct: 'Or write to us directly at',
    },
    subject: 'Application: Business Developer',
  },
};

export const applyHref = (l: Locale) => `mailto:${SITE.email}?subject=${encodeURIComponent(CAREERS[l].subject)}`;
