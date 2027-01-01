import type { PostHog } from 'posthog-js';
import { getOrigin } from './origin';

// Analítica sin cookies (PostHog, servidores en la UE). Modo 'always': no guarda nada en el dispositivo, por eso la web
// no necesita cartel de cookies. El proyecto de PostHog tiene que tener activado "Enable cookieless tracking"; si no,
// descarta todo. Sin la variable NEXT_PUBLIC_POSTHOG_KEY, o fuera de somoskosmos.com (vista previa, local), no mide.
// Nunca mandar nombre, email ni el mensaje del formulario en un evento.

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || '';
const HOST = 'https://eu.i.posthog.com';

type Props = Record<string, string | undefined>;
let client: PostHog | null = null;
let queue: [string, Props][] = [];
let started = false;

const enabled = () => !!KEY && /^(www\.)?somoskosmos\.com$/.test(window.location.hostname);

export function track(event: string, props: Props = {}) {
  if (!enabled()) return;
  if (client) client.capture(event, props);
  else queue.push([event, props]);
}

export async function startAnalytics() {
  if (!KEY || started || !enabled()) return;
  started = true;
  const origin = getOrigin();
  try {
    const { default: posthog } = await import('posthog-js');
    posthog.init(KEY, {
      api_host: HOST,
      ui_host: 'https://eu.posthog.com',
      defaults: '2026-08-30',
      cookieless_mode: 'always',
      person_profiles: 'never',
      disable_session_recording: true,
      disable_surveys: true,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      advanced_disable_flags: true,
      disable_external_dependency_loading: true,
      before_send: (e) => {
        // El cambio automático de idioma recarga la página: se repone el sitio del que vino la visita.
        if (e?.properties && origin?.redirected) {
          const direct = origin.from === 'directo';
          e.properties.$referring_domain = direct ? '$direct' : origin.from;
          e.properties.$referrer = direct ? '$direct' : `https://${origin.from}/`;
        }
        return e;
      },
    });
    client = posthog;
    queue.forEach(([event, props]) => posthog.capture(event, props));
  } catch { /* si la analítica falla, la web sigue igual */ }
  queue = [];
}
