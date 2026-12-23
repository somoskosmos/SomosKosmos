// Lienzo fijo (sticky) detrás de la historia. Solo el marcado: la animación la arranca initHome (kosmos-fx.ts).
// Decorativo: todo el texto vive en el HTML.
export function PixelStage() {
  return (
    <div className="ks-stage" aria-hidden="true">
      <canvas />
      <div className="ks-field" />
      <span className="ks-probe ks-probe-mono">K</span>
    </div>
  );
}
