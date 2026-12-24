"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import type { GallerySettings } from "@/lib/gallery-settings";
import { refractionGLSL } from "@/lib/refraction";
import { getRenderProfile } from "@/lib/render-profile";

const fragmentShader = `
  ${refractionGLSL}
  uniform vec2 uSize;
  uniform vec2 uBackgroundOrigin;
  uniform vec2 uBackgroundSize;
  uniform float uWidth;
  uniform float uRadius;
  uniform float uHighlight;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    // Signed distance to the rounded outer boundary, in CSS pixels.
    vec2 p = (vUv - 0.5) * uSize;
    vec2 q = abs(p) - uSize * 0.5 + uRadius;
    vec2 corner = max(q, 0.0);
    float edge = uRadius - length(corner) - min(max(q.x, q.y), 0.0);
    float aa = max(0.5 * fwidth(edge), 0.35);
    float coverage = smoothstep(-aa, aa, edge) * (1.0 - smoothstep(uWidth - aa, uWidth + aa, edge));
    if (coverage <= 0.0) discard;

    float t = clamp(edge / uWidth, 0.0, 1.0);
    vec2 axis = q.x > q.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec2 outward = sign(p) * (length(corner) > 0.001 ? normalize(corner) : axis);
    vec3 bevel = normalize(vec3(outward * (1.0 - 2.0 * t), 0.4));
    vec2 uv = (uBackgroundOrigin + vUv * uSize) / uBackgroundSize;
    vec3 base = texture2D(uRefractionTexture, uv).rgb;
    vec3 glass = refractRGB(base, uv, vec3(0.0, 0.0, -1.0), bevel);

    float shine = 0.5 + 0.5 * cos(6.0 * uv.x - 4.0 * uv.y + dot(outward, vec2(-1.0, 1.0)));
    float lip = 1.0 - smoothstep(0.0, 1.8, edge);
    float inner = 1.0 - smoothstep(0.0, 1.6, uWidth - edge);
    float glint = 0.035 + 0.12 * pow(1.0 - t, 3.0) +
      lip * (0.24 + 0.6 * shine) + inner * (0.34 - 0.2 * shine);
    vec3 color = glass * uOpacity * 1.65 + vec3(0.81, 0.85, 1.0) * glint * uHighlight;
    gl_FragColor = vec4(color * coverage, coverage);
  }
`;

// The canvas moves with the grid. Each viewport draws a single outer rim,
// sampling the same sticky particle field in screen coordinates.
function createRenderer(canvas: HTMLCanvasElement, source: HTMLCanvasElement) {
  const context = canvas.getContext("webgl2", { alpha: true, depth: false, powerPreference: "low-power" });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.autoClear = false;
  function backgroundTexture() {
    const texture = new THREE.CanvasTexture(source);
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    return texture;
  }
  let sourceWidth = source.width;
  let sourceHeight = source.height;
  const uniforms = {
    uSize: { value: new THREE.Vector2() },
    uBackgroundOrigin: { value: new THREE.Vector2() },
    uBackgroundSize: { value: new THREE.Vector2() },
    uWidth: { value: 0 },
    uRadius: { value: 0 },
    uHighlight: { value: 0 },
    uOpacity: { value: 0 },
    uRefractionTexture: { value: backgroundTexture() },
    uRefractionUvScale: { value: new THREE.Vector2() },
    uRefractionIor: { value: 1 },
    uRefractionAmount: { value: 0 },
    uRefractionDispersion: { value: 0 },
    uRefractionMix: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms, fragmentShader, depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
  });
  const quad = new FullScreenQuad(material);
  return {
    draw(grid: HTMLElement, options: GallerySettings) {
      const area = canvas.getBoundingClientRect();
      const bg = source.getBoundingClientRect();
      if (!area.width || !area.height || !bg.width || !bg.height || context.isContextLost()) return;
      const scale = getRenderProfile().scale * Math.min(window.devicePixelRatio || 1, 1.75,
        Math.sqrt(3_000_000 / (area.width * area.height)), 4096 / Math.max(area.width, area.height));
      const width = Math.round(area.width * scale);
      const height = Math.round(area.height * scale);
      if (width !== canvas.width || height !== canvas.height) renderer.setSize(width, height, false);
      renderer.clear();
      const style = getComputedStyle(grid);
      const rim = parseFloat(style.getPropertyValue("--frame-width"));
      if (!rim) return;

      // WebGL2 texture storage has fixed dimensions. Replace it on resize
      // so rotation and breakpoint changes don't leave stale pixels.
      if (sourceWidth !== source.width || sourceHeight !== source.height) {
        uniforms.uRefractionTexture.value.dispose();
        uniforms.uRefractionTexture.value = backgroundTexture();
        sourceWidth = source.width;
        sourceHeight = source.height;
      }
      uniforms.uRefractionTexture.value.needsUpdate = true;
      uniforms.uBackgroundSize.value.set(bg.width, bg.height);
      uniforms.uRefractionUvScale.value.set(960 / bg.width, 960 / bg.height);
      uniforms.uRefractionIor.value = options.FRAME_IOR;
      uniforms.uRefractionAmount.value = options.FRAME_BEND;
      uniforms.uRefractionDispersion.value = options.FRAME_DISPERSION;
      uniforms.uRefractionMix.value = options.FRAME_MIX;
      uniforms.uHighlight.value = options.FRAME_HIGHLIGHT;
      uniforms.uOpacity.value = options.BACKGROUND_OPACITY;
      uniforms.uWidth.value = rim;
      uniforms.uRadius.value = options.FRAME_RADIUS + options.FRAME_GAP + rim;
      for (const card of grid.querySelectorAll<HTMLElement>("[data-glass]")) {
        const rect = card.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > innerHeight + 100) continue;
        uniforms.uSize.value.set(rect.width, rect.height);
        uniforms.uBackgroundOrigin.value.set(rect.left - bg.left, bg.bottom - rect.bottom);
        renderer.setViewport((rect.left - area.left) * scale, (area.bottom - rect.bottom) * scale,
          rect.width * scale, rect.height * scale);
        quad.render(renderer);
      }
    },
    dispose() {
      uniforms.uRefractionTexture.value.dispose();
      quad.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

export function useProjectFrames(grid: RefObject<HTMLDivElement>, settings: GallerySettings) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createRenderer>>();
  const options = useRef(settings);
  const source = useRef<HTMLCanvasElement | null>(null);

  const draw = useCallback(() => {
    const el = grid.current;
    if (!canvas.current || !el || !source.current) return;
    // CSS rims remain visible without the full-grid texture upload.
    if (getRenderProfile().name === "light") {
      if (renderer.current) {
        renderer.current.dispose();
        renderer.current = undefined;
        canvas.current.width = canvas.current.height = 1;
      }
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    if (renderer.current === undefined) renderer.current = createRenderer(canvas.current, source.current);
    renderer.current?.draw(el, options.current);
  }, [grid]);

  const onDraw = useCallback((noise: HTMLCanvasElement) => {
    source.current = noise;
    draw();
  }, [draw]);

  useEffect(() => {
    options.current = settings;
    draw();
  }, [settings, draw]);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // Reduced motion has no particle animation loop to refresh the sample coordinates.
    const scroll = () => { if (reduced.matches) draw(); };
    const resize = new ResizeObserver(draw);
    resize.observe(grid.current!);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", scroll);
      renderer.current?.dispose();
      renderer.current = undefined;
    };
  }, [draw, grid]);

  return { canvas, onDraw };
}
