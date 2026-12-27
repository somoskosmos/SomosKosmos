import { ServiceKosmos } from '@/components/service/ServiceKosmos';
import { JsonLd } from '@/components/JsonLd';
import { serviceMetadata, serviceSchemas } from '@/lib/service-seo';

export const metadata = serviceMetadata('systems-automation', 'en');

export default function Page() {
  return (
    <>
      {serviceSchemas('systems-automation', 'en').map((data, i) => <JsonLd key={i} data={data} />)}
      <ServiceKosmos slug="systems-automation" locale="en" />
    </>
  );
}
