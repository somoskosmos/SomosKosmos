import { ServiceKosmos } from '@/components/service/ServiceKosmos';
import { JsonLd } from '@/components/JsonLd';
import { serviceMetadata, serviceSchemas } from '@/lib/service-seo';

export const metadata = serviceMetadata('websites', 'es');

export default function Page() {
  return (
    <>
      {serviceSchemas('websites', 'es').map((data, i) => <JsonLd key={i} data={data} />)}
      <ServiceKosmos slug="websites" locale="es" />
    </>
  );
}
