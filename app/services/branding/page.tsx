import { ServiceKosmos } from '@/components/service/ServiceKosmos';
import { JsonLd } from '@/components/JsonLd';
import { serviceMetadata, serviceSchemas } from '@/lib/service-seo';

export const metadata = serviceMetadata('branding', 'es');

export default function Page() {
  return (
    <>
      {serviceSchemas('branding', 'es').map((data, i) => <JsonLd key={i} data={data} />)}
      <ServiceKosmos slug="branding" locale="es" />
    </>
  );
}
