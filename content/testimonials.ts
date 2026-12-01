import type { Locale } from '@/lib/site';

// Solo testimonios confirmados por el cliente (frase, nombre, cargo, empresa).
// Mientras la lista esté vacía, la sección de testimonios de la home no se renderiza (PLAN §5.8).
// Pendiente: testimonio de MareBoats (ver seo/PLAN.md §9).
export interface Testimonial {
  quote: Record<Locale, string>;
  name: string;
  role: Record<Locale, string>;
  company: string;
}

export const testimonials: Testimonial[] = [];
