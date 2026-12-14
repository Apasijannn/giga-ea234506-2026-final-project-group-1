/**
 * projection.mjs: Equal Earth (Šavrič, Patterson, Jenny 2018), an equal-area world projection.
 * Area on screen is proportional to area on Earth, so countries near the poles are not enlarged.
 */
const A1 = 1.340264;
const A2 = -0.081106;
const A3 = 0.000893;
const A4 = 0.003796;
const M = Math.sqrt(3) / 2;
const RADIANS = Math.PI / 180;

export const WIDTH = 1000;
const SCALE = (WIDTH * M * A1) / (2 * Math.PI);
const CENTER_Y = 245;
/** The height crops Antarctica to give other countries more room. */
export const HEIGHT = 435;

/** [longitude, latitude] in degrees to [x, y] in the viewBox. */
export function project([longitude, latitude]) {
  const t = Math.asin(M * Math.sin(latitude * RADIANS));
  const t2 = t * t;
  const t6 = t2 * t2 * t2;
  const x = (longitude * RADIANS * Math.cos(t)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
  const y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
  return [WIDTH / 2 + x * SCALE, CENTER_Y - y * SCALE];
}

/** GeoJSON Polygon or MultiPolygon geometry to a path d attribute. */
export function toPath({ type, coordinates }) {
  const polygons = type === 'MultiPolygon' ? coordinates : [coordinates];
  return polygons.flat().map(ringPath).join('');
}

function ringPath(ring) {
  return `M${ring.map((point) => project(point).map((n) => n.toFixed(1)).join(',')).join('L')}Z`;
}
