// De dónde vino la visita (canal) y por qué página entró, para guardarlo con el brief.
// No usa cookies ni guarda nada en el dispositivo: el dato viaja de una página a la otra en el enlace que se toca
// (parámetro ks_o) y la página siguiente lo lee y limpia la dirección. Si se recarga la página, se pierde: es a propósito.

export const ORIGIN_PARAM = 'ks_o';
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export interface Origin {
  /** sitio desde el que llegó; 'directo' si el navegador no informó ninguno */
  from: string;
  /** primera página que abrió */
  landing: string;
  utm: Record<string, string>;
  /** el cambio automático de idioma recargó la página y tapó el sitio de origen */
  redirected: boolean;
}

let cached: Origin | null | undefined;

const clean = (v: string | null) => (v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 100);

/** Origen de la visita, o null si no se sabe. Se calcula una sola vez por página. */
export function getOrigin(): Origin | null {
  if (cached !== undefined) return cached;
  cached = null;
  try {
    const url = new URL(window.location.href);
    const carried = url.searchParams.get(ORIGIN_PARAM);
    const utm: Record<string, string> = {};
    const readUtm = (q: URLSearchParams) => UTM.forEach((k) => { const v = clean(q.get(k)); if (v) utm[k] = v; });

    if (carried !== null) {
      const q = new URLSearchParams(carried);
      readUtm(url.searchParams);
      readUtm(q);
      const from = clean(q.get('r'));
      if (from) cached = { from, landing: clean(q.get('l')) || url.pathname, utm, redirected: q.get('x') === '1' };
      url.searchParams.delete(ORIGIN_PARAM);
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    } else {
      let host = '';
      try { host = new URL(document.referrer).hostname; } catch { /* sin referrer */ }
      readUtm(url.searchParams);
      // Si viene de esta misma web sin el parámetro (recarga, atrás), el origen real no se sabe.
      if (host !== window.location.hostname || utm.utm_source) {
        cached = { from: host && host !== window.location.hostname ? host : 'directo', landing: url.pathname, utm, redirected: false };
      }
    }
  } catch { /* noop */ }
  return cached;
}

/** Suma el origen a los enlaces internos justo al tocarlos; el enlace publicado no cambia. */
export function carryOrigin(): () => void {
  const onClick = (e: MouseEvent) => {
    const o = getOrigin();
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
    if (!o || !a || a.origin !== window.location.origin || a.hasAttribute('download')) return;
    if (a.pathname === window.location.pathname && a.hash) return; // ancla de esta misma página
    const before = a.getAttribute('href')!;
    const url = new URL(a.href);
    url.searchParams.set(ORIGIN_PARAM, new URLSearchParams({ r: o.from, l: o.landing, ...o.utm }).toString());
    a.setAttribute('href', url.pathname + url.search + url.hash);
    setTimeout(() => a.setAttribute('href', before), 0);
  };
  document.addEventListener('click', onClick, true);
  document.addEventListener('auxclick', onClick, true);
  return () => {
    document.removeEventListener('click', onClick, true);
    document.removeEventListener('auxclick', onClick, true);
  };
}

/** Línea para el equipo, en español: va al CRM y al aviso junto con el mensaje. */
export function originNote(): string {
  const o = getOrigin();
  if (!o) return '';
  const utm = Object.entries(o.utm).map(([k, v]) => `${k.slice(4)}: ${v}`).join(', ');
  return `[Origen: ${o.from}${utm ? ` (${utm})` : ''}. Entró por ${o.landing}]`;
}
