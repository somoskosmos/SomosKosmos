import type { Metadata } from 'next';
import { KosmosPage, PageHero } from '@/components/page/KosmosPage';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { pathFor } from '@/lib/urls';
import { SITE } from '@/lib/site';

const LOCALE = 'es' as const;

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description:
    'Qué datos recibimos cuando mandás el formulario de brief, agendás una llamada o nos escribís, dónde se guardan, para qué los usamos y cómo pedir que los borremos.',
  alternates: { canonical: pathFor(LOCALE, ['privacidad']) },
  robots: { index: false, follow: true },
};

function Mail() {
  return (
    <a href={`mailto:${SITE.email}`}>
      {SITE.email}
    </a>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Somos Kosmos', path: pathFor('es', []) },
          { name: 'Privacidad', path: pathFor('es', ['privacidad']) },
        ])}
      />
      <KosmosPage locale={LOCALE} path={['privacidad']}>
        <main>
        <PageHero label="Política" title="Privacidad." />
        <section className="kp-text">
          <h2>1. Responsable.</h2>
          <p>
            Somos Kosmos. Para cualquier consulta sobre tus datos escribinos a <Mail />.
          </p>

          <h2>2. Qué datos recibimos.</h2>
          <p>Tus datos de contacto los recibimos solo si vos nos los mandás por alguno de estos canales:</p>
          <ul>
            <li>
              <strong>Formulario de brief</strong> (en <a href="/brief/">/brief/</a>).
              Tu nombre, tu email, el plan que elegiste y, si lo completás, lo que escribas en
              &quot;Contanos un poco&quot;. También guardamos el idioma, la página desde donde lo mandaste, la primera
              página que abriste, el sitio desde el que llegaste y, si fue por una campaña, los
              parámetros <code>utm</code> del enlace.
            </li>
            <li>
              <strong>Llamada por Calendly.</strong> Si agendás una llamada, lo hacés en Calendly, un
              servicio externo con su propia política de privacidad. Nos llegan los datos que cargás
              ahí (nombre, email y lo que escribas al reservar) y el horario elegido.
            </li>
            <li>
              <strong>Email.</strong> Si nos escribís a <Mail />, recibimos tu dirección de correo y
              lo que incluyas en el mensaje. Si el formulario no puede enviarse, se abre tu programa de
              correo con el brief listo para mandarnos: en ese caso nos llega como un email.
            </li>
          </ul>

          <h2>3. Dónde se procesan y se guardan.</h2>
          <p>
            Usamos servicios externos de alojamiento web y de gestión de consultas para recibir y guardar
            tus datos.
          </p>

          <h2>4. Analítica y cookies.</h2>
          <p>
            Medimos las visitas con PostHog, un servicio externo con servidores en la Unión Europea:
            qué páginas se abren, desde qué sitio se llega, qué botones se tocan y qué tipo de dispositivo
            se usa. No usa cookies ni guarda nada en tu dispositivo. Para contar visitas calcula un
            identificador anónimo a partir de datos técnicos de la conexión, como la dirección IP y el
            navegador, que cambia todos los días. No le mandamos tu nombre, tu email ni lo que escribís en
            el formulario. Las fuentes tipográficas se sirven desde el mismo sitio.
          </p>

          <h2>5. Para qué los usamos.</h2>
          <p>
            Para responder tu consulta. Si después avanzamos, también para hacer la llamada, armar la
            propuesta y trabajar en el proyecto. No vendemos ni cedemos tus datos.
          </p>

          <h2>6. Ver, corregir o borrar tus datos.</h2>
          <p>
            Pedínoslo por email a <Mail /> y lo hacemos.
          </p>
        </section>
        <div className="kc-gap" aria-hidden="true" />
        </main>
      </KosmosPage>
    </>
  );
}
