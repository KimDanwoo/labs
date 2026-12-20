export function MapCard() {
  return (
    <section className="js-map-card map-card surface is-hidden" aria-live="polite" inert>
      <span className="js-map-card-icon well" />
      <div className="map-card-body">
        <strong className="js-map-card-title subhead" />
        <p className="js-map-card-text label" />
        <span className="js-map-card-stamp label" />
      </div>
      <button type="button" className="js-map-card-go btn btn-primary" disabled>
        여기로 이동
      </button>
    </section>
  );
}
