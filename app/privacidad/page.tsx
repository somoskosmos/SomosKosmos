import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { pathFor } from '@/lib/urls';
import { SITE } from '@/lib/site';

const LOCALE = 'es' as const;

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description:
    'Qué datos recibimos cuando mandás el formulario de brief, agendás una llamada o nos escribís, dónde se guardan (n8n y Notion), para qué los usamos y cómo pedir que los borremos.',
  alternates: { canonical: pathFor(LOCALE, ['privacidad']) },
  robots: { index: true, follow: true },
};

function Mail() {
  return (
    <a href={`mailto:${SITE.email}`} className="link">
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
      <Header locale={LOCALE} />
      <main className="container py-16 max-w-3xl">
        <span className="eyebrow block mb-3">Política</span>
        <h1 className="text-5xl md:text-7xl mb-10">Privacidad.</h1>

        <section className="space-y-6 text-fg leading-relaxed">
          <h2 className="text-2xl mt-10">1. Responsable.</h2>
          <p>
            Somos Kosmos. Para cualquier consulta sobre tus datos escribinos a <Mail />.
          </p>

          <h2 className="text-2xl mt-10">2. Qué datos recibimos.</h2>
          <p>Solo recibimos lo que vos nos mandás por alguno de estos canales:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Formulario de brief</strong> (en la home y en <a href="/brief/" className="link">/brief/</a>).
              Tu nombre, tu email, el plan que elegiste y, si lo completás, lo que escribas en
              &quot;Contanos un poco&quot;. También guardamos el idioma y la página desde donde lo mandaste y, si
              llegaste desde una campaña, los parámetros <code>utm</code> del enlace.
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

          <h2 className="text-2xl mt-10">3. Dónde se procesan y se guardan.</h2>
          <p>
            Los datos del formulario se envían a <strong>n8n Cloud</strong>, la herramienta con la que
            automatizamos la recepción, y se guardan en <strong>Notion</strong>, donde llevamos las
            consultas. Los dos son servicios externos con sus propias políticas de privacidad.
          </p>

          <h2 className="text-2xl mt-10">4. Analítica y cookies.</h2>
          <p>
            Esta web no usa herramientas de analítica ni cookies de seguimiento. Las fuentes
            tipográficas se sirven desde el mismo sitio.
          </p>

          <h2 className="text-2xl mt-10">5. Para qué los usamos.</h2>
          <p>
            Para responder tu consulta. Si después avanzamos, también para hacer la llamada, armar la
            propuesta y trabajar en el proyecto. No vendemos ni cedemos tus datos.
          </p>

          <h2 className="text-2xl mt-10">6. Ver, corregir o borrar tus datos.</h2>
          <p>
            Pedínoslo por email a <Mail /> y lo hacemos.
          </p>
        </section>
      </main>
      <Footer locale={LOCALE} />
    </>
  );
}
