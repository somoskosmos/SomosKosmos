import { CasePage, caseMetadata, caseParams } from '@/components/case/casePage';

// Caso en ES con la plantilla de Coti (v5.1). URL existente, sin cambios: /project/<slug>/.
export const dynamicParams = false;
export const generateStaticParams = caseParams;
export const generateMetadata = ({ params }: { params: { slug: string } }) => caseMetadata(params.slug, 'es');

export default function ProjectCasePage({ params }: { params: { slug: string } }) {
  return <CasePage slug={params.slug} locale="es" />;
}
