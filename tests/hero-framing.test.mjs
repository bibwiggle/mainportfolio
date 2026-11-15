import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getHeroStageLayout, getMinimumHeroCropZoom, HERO_STAGE_ASPECT, HERO_EDGE_CROP_MARGIN } from '../src/lib/hero-framing.ts';

test('keeps the laptop reference composition and scales its offset with ultrawide framing', () => {
  const laptop = getHeroStageLayout(1707, 124, 1820, -140);
  assert.equal(laptop.width, 1820);
  assert.equal(laptop.offsetX, -140);
  for (const viewport of [1920, 2560, 3440, 3840, 5120]) {
    const frame = getHeroStageLayout(viewport, 124, 1820, -140);
    assert.ok(Math.abs(frame.width / viewport - laptop.width / 1707) < 1e-10);
    assert.ok(Math.abs(frame.offsetX / frame.width - laptop.offsetX / laptop.width) < 1e-10);
    assert.equal(frame.height, frame.width / HERO_STAGE_ASPECT);
  }
});

test('preserves the existing phone stage and covers the viewport even with a small reference maximum', () => {
  assert.equal(getHeroStageLayout(430, 391, 1420, -107).width, 1420);
  assert.equal(getHeroStageLayout(430, 391, 1420, -107).offsetX, -107);
  for (const viewport of [320, 430, 640, 768, 1024, 1366, 1707, 2560, 3440, 5120]) {
    assert.ok(getHeroStageLayout(viewport, 50, 600, 0).width >= viewport * 1.05);
  }
});

test('the camera crop hides both ends, including asymmetric anchors and horizontal nudges', () => {
  for (const viewportWidth of [320, 430, 768, 1024, 1366, 1707, 1920, 2560, 3440, 3840, 5120]) {
    for (const anchorX of [30, 42.5, 50, 60, 70]) {
      for (const offsetX of [-300, -140, -107, 0, 140]) {
        const modelWidth = 12;
        const canvasHeight = 524;
        const zoom = getMinimumHeroCropZoom({ modelWidth, canvasHeight, viewportWidth, anchorX, offsetX });
        const pixelsPerUnit = canvasHeight * zoom / 2;
        const center = (50 - anchorX) * modelWidth / 100 * pixelsPerUnit + offsetX;
        const left = center - modelWidth * pixelsPerUnit / 2;
        const right = center + modelWidth * pixelsPerUnit / 2;
        const cropEdge = viewportWidth * (0.5 + HERO_EDGE_CROP_MARGIN);
        assert.ok(left <= -cropEdge + 1e-8, `${viewportWidth}px: left end visible`);
        assert.ok(right >= cropEdge - 1e-8, `${viewportWidth}px: right end visible`);
      }
    }
  }
});
