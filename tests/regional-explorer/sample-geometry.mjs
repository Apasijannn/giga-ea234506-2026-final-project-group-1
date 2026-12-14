/** FICTIONAL shapes for tests and the preview. Not the boundaries of any country. */
const polygon = (id, name, ring) => ({
  type: 'Feature',
  id,
  properties: { name },
  geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] },
});

export function sampleGeometry() {
  return {
    type: 'FeatureCollection',
    features: [
      polygon('geo-a', 'Shape A', [[-20, 10], [5, 5], [20, 20], [30, 45], [0, 55], [-25, 35]]),
      polygon('geo-b', 'Shape B', [[5, 5], [20, 20], [30, 45], [60, 35], [65, 5], [35, -10]]),
      polygon('geo-x', 'Shape X', [[-110, 50], [-70, 55], [-60, 20], [-80, -20], [-100, 10]]),
      polygon('geo-y', 'Shape Y', [[100, -10], [140, -15], [145, -40], [110, -35]]),
    ],
  };
}
