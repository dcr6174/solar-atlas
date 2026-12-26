// Camera framing and on-screen label placement.
// Kept free of DOM and Three.js so the maths can be tested on its own.

/**
 * Distance from the system centre for the overview camera.
 * `base` is the framing the site has always used on wide screens; on narrow
 * screens the base grows with the aspect ratio so the outer orbits still fit
 * across the viewport instead of running off the right edge.
 */
export function overviewDistance(maxRadius, aspect, mobile, fov = 48) {
  const a = Math.max(0.35, aspect || 1);
  const base = maxRadius * (mobile ? 2.1 : 1.72) * Math.max(1, 1.25 / a);
  const halfFov = (fov * Math.PI) / 360;
  const fit = (maxRadius * 1.06) / (Math.tan(halfFov) * a);
  return Math.max(base, fit);
}

/**
 * Where a planet label goes so it stays inside the viewport: to the right of
 * the planet by default, flipped to the left when it would spill past the
 * right edge, and clamped on every side.
 */
export function placeLabel({ x, y, width, height, viewWidth, viewHeight, gap = 10, margin = 6 }) {
  let left = x + gap;
  if (left + width > viewWidth - margin) left = x - gap - width;
  left = Math.max(margin, Math.min(viewWidth - margin - width, left));
  let top = y - height / 2;
  top = Math.max(margin, Math.min(viewHeight - margin - height, top));
  return { left, top };
}
