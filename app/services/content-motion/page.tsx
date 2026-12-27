import { ServiceKosmos } from '@/components/service/ServiceKosmos';
import { JsonLd } from '@/components/JsonLd';
import { serviceMetadata, serviceSchemas } from '@/lib/service-seo';

export const metadata = serviceMetadata('content-motion', 'es');

export default function Page() {
  return (
    <>
      {serviceSchemas('content-motion', 'es').map((data, i) => <JsonLd key={i} data={data} />)}
      <ServiceKosmos slug="content-motion" locale="es" />
    </>
  );
}
