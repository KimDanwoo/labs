import { SKETCH_SPOT_RADIUS } from '@views/drive/config/passport';
import { ISLAND_SKETCH } from '@views/drive/lib/passport/islandSketch';
import { stampCount } from '@views/drive/lib/passport/passportText';
import { usePassport } from '@views/drive/model/hooks/usePassport';

export function PassportIslandSketch() {
  const { stamps, progress } = usePassport();

  return (
    <figure className="passport-sketch">
      <svg className="passport-sketch-art" viewBox={ISLAND_SKETCH.viewBox} aria-hidden="true">
        {ISLAND_SKETCH.coasts.map((coast) => (
          <path key={coast} className="passport-sketch-coast" d={coast} />
        ))}
        {ISLAND_SKETCH.spots.map(({ name, label, isCore, x, y }) => (
          <circle
            key={name}
            className="passport-sketch-spot"
            data-core={isCore}
            data-stamped={Object.hasOwn(stamps, name)}
            cx={x}
            cy={y}
            r={isCore ? SKETCH_SPOT_RADIUS.core : SKETCH_SPOT_RADIUS.plain}
          >
            <title>{label}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="label">
        다녀온 곳이 섬 그림에 칠해져요{progress && ` · 도장 ${stampCount(progress)}`}
      </figcaption>
    </figure>
  );
}
