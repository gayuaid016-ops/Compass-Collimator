/**
 * Angle, vector, and ray intersection geometry helpers.
 */

export function normalizeAngleDeg(deg) {
  return ((deg % 360) + 360) % 360;
}

export function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad) {
  return (rad * 180) / Math.PI;
}

/**
 * Signed shortest angular difference (b - a) in degrees within [-180, 180].
 */
export function shortestAngleDiffDeg(a, b) {
  let diff = normalizeAngleDeg(b) - normalizeAngleDeg(a);
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff;
}

export function angleToVector(deg) {
  const rad = degToRad(deg);
  return { x: Math.cos(rad), y: Math.sin(rad) };
}

export function vectorToAngleDeg(dx, dy) {
  return normalizeAngleDeg(radToDeg(Math.atan2(dy, dx)));
}

export function distance(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Computes nearest positive intersection between a normalized ray (ox, oy) + t*(dx, dy)
 * and a circle centered at (cx, cy) with radius r.
 */
export function rayCircleIntersection(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const a = dx * dx + dy * dy;
  if (a === 0) return null;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return null;

  const sqrtDisc = Math.sqrt(discriminant);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);

  const t = t1 > 0.001 ? t1 : t2 > 0.001 ? t2 : null;
  if (t === null) return null;

  return {
    t,
    x: ox + dx * t,
    y: oy + dy * t,
  };
}

export function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq === 0) return distance(px, py, x1, y1);
  const t = clamp(((px - x1) * vx + (py - y1) * vy) / lenSq, 0, 1);
  return distance(px, py, x1 + t * vx, y1 + t * vy);
}

/**
 * Computes intersection between ray (ox, oy) + t*(dx, dy) (t > 0.001)
 * and line segment (x1, y1)-(x2, y2).
 */
export function raySegmentIntersection(ox, oy, dx, dy, x1, y1, x2, y2) {
  const sx = x2 - x1;
  const sy = y2 - y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-7) return null;

  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t > 0.5 && u >= 0 && u <= 1) {
    return {
      t,
      u,
      x: ox + dx * t,
      y: oy + dy * t,
    };
  }
  return null;
}
