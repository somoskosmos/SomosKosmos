import { CasePage, caseMetadata, caseParams } from '@/components/case/casePage';

// Case study in English (new in v5.1): /en/project/<slug>/.
export const dynamicParams = false;
export const generateStaticParams = caseParams;
export const generateMetadata = ({ params }: { params: { slug: string } }) => caseMetadata(params.slug, 'en');

export default function ProjectCasePageEN({ params }: { params: { slug: string } }) {
  return <CasePage slug={params.slug} locale="en" />;
}
