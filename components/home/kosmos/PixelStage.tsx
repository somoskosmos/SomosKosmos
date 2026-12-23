// Lienzo de la historia (decorativo). La animación la arranca initHome (kosmos-fx.ts).
export function PixelStage() {
  return (
    <div className="ks-canvas" aria-hidden="true">
      <canvas />
      <div className="ks-field" />
      <span className="ks-probe ks-probe-mono">K</span>
    </div>
  );
}
