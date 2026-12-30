import Link from 'next/link';
import { KosmosPage, PageHero } from '@/components/page/KosmosPage';

export default function NotFound() {
  return (
    <KosmosPage locale="es" auto={false}>
      <main>
        <PageHero label="404" title="Esta página no existe.">
          <p className="kc-lead" data-reveal="">
            Puede que haya cambiado de lugar o que el enlace esté roto. Volvé al inicio o escribinos
            si estás buscando algo específico.
          </p>
          <p className="kc-lead" lang="en" data-reveal="">
            This page doesn&apos;t exist. It may have moved, or the link may be broken.
          </p>
          <div className="ks-ctas">
            <Link href="/" className="ks-btn ks-btn-light">Volver al inicio <span aria-hidden="true">→</span></Link>
            <Link href="/en/" lang="en" className="ks-btn ks-btn-light">Back to home <span aria-hidden="true">→</span></Link>
          </div>
        </PageHero>
      </main>
    </KosmosPage>
  );
}
