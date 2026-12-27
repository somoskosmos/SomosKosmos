import { ServiceKosmos } from '@/components/service/ServiceKosmos';
import { JsonLd } from '@/components/JsonLd';
import { serviceMetadata, serviceSchemas } from '@/lib/service-seo';

export const metadata = serviceMetadata('content-motion', 'en');

export default function Page() {
  return (
    <>
      {serviceSchemas('content-motion', 'en').map((data, i) => <JsonLd key={i} data={data} />)}
      <ServiceKosmos slug="content-motion" locale="en" />
    </>
  );
}
