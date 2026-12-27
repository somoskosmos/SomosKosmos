import { CasesWallPage, wallMetadata } from '@/components/case/CasesWallPage';

// Todos los proyectos en ES: /project/. "Ver todos los proyectos" de la home llega acá.
export const metadata = wallMetadata('es');

export default function CasesWallES() {
  return <CasesWallPage locale="es" />;
}
