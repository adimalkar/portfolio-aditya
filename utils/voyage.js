export const VOYAGE_START = { lat: 19.0760, lon: 72.8777 }; // Mumbai
export const VOYAGE_END = { lat: 40.7440, lon: -74.0324 }; // Hoboken

export const VOYAGE_LEGS = [
  'Departing Mumbai…',
  'Crossing the Arabian Sea',
  'Rounding the Cape',
  'Mid-Atlantic — steady as she goes',
  'Approaching the Hudson',
  'Docked at Hoboken — open to opportunities',
];

export const UNKNOWN_POSITION_LOG = {
  coords: 'POSITION UNKNOWN',
  leg: 'Off the charts',
  knots: '-- kn',
  progressPercent: '0%',
};

/**
 * Clamps a voyage progress value to the unit interval [0, 1].
 *
 * @param {number} value
 * @returns {number}
 */
export function clampProgress(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Computes normalized vertical scroll progress in [0, 1].
 * Returns 0 when the document is not taller than the viewport or inputs are non-finite.
 *
 * @param {number} offset
 * @param {number} scrollHeight
 * @param {number} viewportHeight
 * @returns {number}
 */
export function computeScrollProgress(offset, scrollHeight, viewportHeight) {
  if (!Number.isFinite(offset) || !Number.isFinite(scrollHeight) || !Number.isFinite(viewportHeight)) {
    return 0;
  }
  const scrollable = scrollHeight - viewportHeight;
  if (scrollable <= 0) return 0;
  return clampProgress(offset / scrollable);
}

/**
 * Linearly interpolates coordinates along the voyage and returns formatted labels.
 *
 * @param {number} progress
 * @param {{ lat: number, lon: number }} [start]
 * @param {{ lat: number, lon: number }} [end]
 * @returns {{ lat: number, lon: number, formatted: string, shortFormatted: string }}
 */
export function interpolateCoordinates(progress, start = VOYAGE_START, end = VOYAGE_END) {
  const t = clampProgress(progress);
  const lat = start.lat + (end.lat - start.lat) * t;
  const lon = start.lon + (end.lon - start.lon) * t;
  const latHemi = lat >= 0 ? 'N' : 'S';
  const lonHemi = lon >= 0 ? 'E' : 'W';

  return {
    lat,
    lon,
    formatted: `${Math.abs(lat).toFixed(4)}° ${latHemi}, ${Math.abs(lon).toFixed(4)}° ${lonHemi}`,
    shortFormatted: `· ${Math.abs(lat).toFixed(2)}°${latHemi} ${Math.abs(lon).toFixed(2)}°${lonHemi}`,
  };
}

/**
 * Selects the current voyage leg description based on eased and raw scroll progress.
 *
 * @param {number} easedProgress
 * @param {number} [rawProgress]
 * @returns {string}
 */
export function getVoyageLeg(easedProgress, rawProgress = easedProgress) {
  const t = clampProgress(easedProgress);
  const raw = clampProgress(rawProgress);
  if (raw > 0.985) return VOYAGE_LEGS[5];
  return VOYAGE_LEGS[Math.min(4, Math.floor(t * 5))];
}

/**
 * Computes ship speed in knots (clamped to [0, 30]) from progress delta and elapsed ms.
 *
 * @param {number} prevProgress
 * @param {number} nextProgress
 * @param {number} elapsedMs
 * @returns {number}
 */
export function computeKnots(prevProgress, nextProgress, elapsedMs) {
  if (!Number.isFinite(prevProgress) || !Number.isFinite(nextProgress) || !Number.isFinite(elapsedMs)) {
    return 0;
  }
  const dt = Math.max(1, elapsedMs);
  const delta = Math.abs(clampProgress(nextProgress) - clampProgress(prevProgress));
  return Math.min(30, (delta / dt) * 60000);
}

/**
 * Builds a smooth cubic Bezier SVG path string through the provided waypoint coordinates.
 *
 * @param {Array<{ x: number, y: number }>} points
 * @returns {string}
 */
export function buildRouteSvgPath(points) {
  if (!Array.isArray(points) || points.length < 2) return '';

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}
