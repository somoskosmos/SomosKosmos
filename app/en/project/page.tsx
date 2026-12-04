import { CasesWallPage, wallMetadata } from '@/components/case/CasesWallPage';

// Work wall in English (new in v5.1): /en/project/.
export const metadata = wallMetadata('en');

export default function CasesWallEN() {
  return <CasesWallPage locale="en" />;
}
