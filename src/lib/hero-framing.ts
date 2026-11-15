// Preserve the approved laptop composition, then scale its virtual stage and
// pixel nudge together on larger screens. Rendering resolution is independent.
export const HERO_REFERENCE_WIDTH = 1707;
export const HERO_STAGE_ASPECT = 2778 / 800;
export const HERO_EDGE_CROP_MARGIN = 0.025;

export function getHeroStageLayout(
  viewportWidth: number,
  widthVw: number,
  maximumWidth: number,
  horizontalOffset: number,
) {
  const viewport = Math.max(1, viewportWidth);
  const wideScale = Math.max(1, viewport / HERO_REFERENCE_WIDTH);
  const referenceWidth = Math.min(Math.min(viewport, HERO_REFERENCE_WIDTH) * widthVw / 100, maximumWidth);
  const width = Math.max(referenceWidth * wideScale, viewport * (1 + HERO_EDGE_CROP_MARGIN * 2));
  return { width, height: width / HERO_STAGE_ASPECT, offsetX: horizontalOffset * wideScale };
}

// The orthographic camera has a two-world-unit height before zoom. Solve both
// horizontal edge constraints, including the anchor and pixel nudge, rather
// than fitting the whole object inside the viewport on a wider monitor.
export function getMinimumHeroCropZoom({
  modelWidth,
  canvasHeight,
  viewportWidth,
  anchorX,
  offsetX,
}: {
  modelWidth: number;
  canvasHeight: number;
  viewportWidth: number;
  anchorX: number;
  offsetX: number;
}) {
  const width = Math.max(0.01, modelWidth);
  const anchorShift = (50 - anchorX) * width / 100;
  const halfViewportWithMargin = Math.max(1, viewportWidth) * (0.5 + HERO_EDGE_CROP_MARGIN);
  const leftOfAnchor = Math.max(width * 0.01, width / 2 - anchorShift);
  const rightOfAnchor = Math.max(width * 0.01, width / 2 + anchorShift);
  const pixelsPerUnit = Math.max(
    0,
    (halfViewportWithMargin + offsetX) / leftOfAnchor,
    (halfViewportWithMargin - offsetX) / rightOfAnchor,
  );
  return pixelsPerUnit * 2 / Math.max(1, canvasHeight);
}
