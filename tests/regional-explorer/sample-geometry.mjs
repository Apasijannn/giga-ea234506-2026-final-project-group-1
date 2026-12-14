/** Bentuk FIKTIF untuk tes dan preview. Bukan batas negara mana pun. */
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
      polygon('geo-a', 'Bentuk A', [[-20, 10], [5, 5], [20, 20], [30, 45], [0, 55], [-25, 35]]),
      polygon('geo-b', 'Bentuk B', [[5, 5], [20, 20], [30, 45], [60, 35], [65, 5], [35, -10]]),
      polygon('geo-x', 'Bentuk X', [[-110, 50], [-70, 55], [-60, 20], [-80, -20], [-100, 10]]),
      polygon('geo-y', 'Bentuk Y', [[100, -10], [140, -15], [145, -40], [110, -35]]),
    ],
  };
}
