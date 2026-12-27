import { ServiceKosmos } from '@/components/service/ServiceKosmos';
import { JsonLd } from '@/components/JsonLd';
import { serviceMetadata, serviceSchemas } from '@/lib/service-seo';

export const metadata = serviceMetadata('branding', 'en');

export default function Page() {
  return (
    <>
      {serviceSchemas('branding', 'en').map((data, i) => <JsonLd key={i} data={data} />)}
      <ServiceKosmos slug="branding" locale="en" />
    </>
  );
}
