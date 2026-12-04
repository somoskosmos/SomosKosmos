import { CasesWallPage, wallMetadata } from '@/components/case/CasesWallPage';

// Muro de casos en ES (nuevo en la v5.1): /project/. "Casos de éxito" del header y
// "Ver todos los proyectos" de la home llegan acá.
export const metadata = wallMetadata('es');

export default function CasesWallES() {
  return <CasesWallPage locale="es" />;
}
