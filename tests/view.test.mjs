import test from 'node:test';
import assert from 'node:assert/strict';
import { overviewDistance, placeLabel } from '../view.js';

// A 1232x800 desktop viewport and a 390x844 phone, the two sizes the site is checked at.
const DESKTOP = { width: 1232, height: 800 };
const PHONE = { width: 390, height: 844 };
const aspectOf = ({ width, height }) => width / height;
const halfWidthAt = (distance, aspect, fov = 48) =>
  distance * Math.tan((fov * Math.PI) / 360) * aspect;

test('desktop overview framing is unchanged by the narrow-screen fit', () => {
  const maxRadius = 72;
  const aspect = aspectOf(DESKTOP);
  const legacy = maxRadius * 1.72 * Math.max(1, 1.25 / aspect);
  assert.equal(overviewDistance(maxRadius, aspect, false), legacy);
});

test('a phone keeps the outer orbit inside the horizontal view', () => {
  const maxRadius = 72;
  const aspect = aspectOf(PHONE);
  const distance = overviewDistance(maxRadius, aspect, true);
  const halfWidth = halfWidthAt(distance, aspect);
  assert.ok(halfWidth > maxRadius, `half width ${halfWidth} should clear the outer orbit`);
  assert.ok(halfWidth / maxRadius > 1.15, 'outer orbit keeps a margin from the edge');
});

test('the proportional scale stays framed too', () => {
  const aspect = aspectOf(PHONE);
  const distance = overviewDistance(400, aspect, true);
  assert.ok(halfWidthAt(distance, aspect) > 400);
});

test('labels flip to the left of a planet near the right edge', () => {
  const placed = placeLabel({ x: 380, y: 300, width: 60, height: 18, viewWidth: 390, viewHeight: 844 });
  assert.equal(placed.left, 380 - 10 - 60);
});

test('labels stay inside the viewport on every side', () => {
  const placed = placeLabel({ x: -20, y: 2, width: 60, height: 18, viewWidth: 390, viewHeight: 844 });
  assert.equal(placed.left, 6);
  assert.equal(placed.top, 6);
  const bottom = placeLabel({ x: 380, y: 840, width: 60, height: 18, viewWidth: 390, viewHeight: 844 });
  assert.equal(bottom.top, 844 - 6 - 18);
  assert.ok(bottom.left >= 6 && bottom.left + 60 <= 384);
});

test('a label that fits is left where it is', () => {
  const placed = placeLabel({ x: 200, y: 300, width: 50, height: 18, viewWidth: 390, viewHeight: 844 });
  assert.deepEqual(placed, { left: 210, top: 291 });
});
