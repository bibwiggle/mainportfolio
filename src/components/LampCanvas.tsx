"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { getMinimumHeroCropZoom } from "@/lib/hero-framing";
import { refractionGLSL } from "@/lib/refraction";
import { getRenderProfile } from "@/lib/render-profile";

type LampCanvasProps = {
  variant?: "compact" | "lite" | "full";
  hero?: boolean;
  cropEdges?: boolean;
  playing?: boolean;
  wireframe?: boolean;
  visible?: boolean;
  mobile?: boolean;
  desktopPixelRatio?: number;
  mobilePixelRatio?: number;
  renderScale?: number;
  refractionSamples?: number;
  filterHighlights?: boolean;
  postprocessAntialias?: boolean;
  onRenderSize?: (width: number, height: number, limited: boolean) => void;
  rotation?: number;
  rotationX?: number;
  rotationY?: number;
  fixedFraming?: boolean;
  zoom?: number;
  anchorX?: number;
  offsetX?: number;
  offsetY?: number;
  scrollSpeed?: number;
  idleFps?: number;
  scrubLagMs?: number;
  interaction?: "scroll" | "pointer";
  pointerStrength?: number;
  pointerDrag?: number;
  allowPageScroll?: boolean;
  frameOffset?: number;
  onModelStatus?: (status: "ready" | "unavailable") => void;
  bloomAmount?: number;
  bloomThreshold?: number;
  refraction?: {
    enabled: boolean;
    intermesh: boolean;
    ior: number;
    amount: number;
    dispersion: number;
    mix: number;
    quality: number;
    layerGap: number;
  };
  modelShader?: {
    emission: number;
    lightStrength: number;
    lightReach: number;
    lightDepth: number;
    lightHue: number;
    lightSaturation: number;
    reflectionStrength: number;
    highlightSharpness: number;
    bandStrength: number;
    fresnelStrength: number;
  };
  meshVisibility?: Record<string, boolean>;
  onVisualTopInset?: (pixels: number) => void;
};

const paths = {
  compact: "/models/pf-lamp-geometry-compact.glb",
  lite: "/models/pf-lamp-geometry-lite.glb",
  full: "/models/pf-lamp-geometry.glb",
};

const MOBILE_PIXEL_BUDGET = 2_000_000;
const DESKTOP_PIXEL_BUDGET = 1_500_000;

const chromeVertexShader = `
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPosition;
void main() {
  vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = -viewPosition.xyz;
  vPosition = position;
  gl_Position = projectionMatrix * viewPosition;
}`;

const chromeFragmentShader = `
precision highp float;
uniform float uBloomAmount;
uniform float uBloomThreshold;
uniform vec3 uLightStart;
uniform vec3 uLightEnd;
uniform vec3 uLightColor;
uniform float uLightStrength;
uniform float uLightReach;
uniform float uLightDepth;
uniform float uReflectionStrength;
uniform float uHighlightSharpness;
uniform float uBandStrength;
uniform float uFresnelStrength;
${refractionGLSL}
uniform vec2 uResolution;
uniform sampler2D uPeelDepthTexture;
uniform vec2 uPeelResolution;
uniform float uPeelEnabled;
uniform float uPeelEpsilon;
uniform float uFilterHighlights;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPosition;
void main() {
  float peelCoverage = 1.0;
  if (uPeelEnabled > 0.5) {
    float frontDepth = texture2D(uPeelDepthTexture, gl_FragCoord.xy / uPeelResolution).r;
    float separation = gl_FragCoord.z - frontDepth - uPeelEpsilon;
    float edgeWidth = max(fwidth(separation), 0.000001);
    if (separation <= 0.0) discard;
    if (uFilterHighlights > 0.5) peelCoverage = smoothstep(0.0, edgeWidth, separation);
  }
  vec3 normal = normalize(vNormal);
  vec3 view = normalize(vView);
  float facing = abs(dot(normal, view));
  float fresnel = pow(1.0 - facing, 2.0);
  float reflection = dot(reflect(-view, normal), normalize(vec3(0.25, 0.8, 0.55)));
  float wave = vPosition.z * 1.7 + normal.x * 2.6 + normal.y * 1.8;
  wave += sin(vPosition.y * 2.6) * 0.45;
  float silver = pow(0.5 + 0.5 * sin(wave * 2.5), 8.0);
  float fine = pow(0.5 + 0.5 * sin(wave * 8.0), 28.0);
  if (uFilterHighlights > 0.5) {
    // Fade unresolved procedural bands toward their average brightness instead
    // of letting subpixel highlights sparkle and break into dotted edges.
    silver = mix(silver, 0.196381, smoothstep(0.35, 2.0, fwidth(wave * 2.5)));
    fine = mix(fine, 0.106147, smoothstep(0.15, 1.0, fwidth(wave * 8.0)));
  }
  vec3 lightStart = uLightStart + vec3(0.0, 0.0, uLightDepth);
  vec3 lightEnd = uLightEnd + vec3(0.0, 0.0, uLightDepth);
  vec3 axis = lightEnd - lightStart;
  vec3 surface = -vView;
  float along = clamp(dot(surface - lightStart, axis) / max(dot(axis, axis), 0.0001), 0.0, 1.0);
  vec3 towardLight = lightStart + axis * along - surface;
  float lightDistance = length(towardLight);
  vec3 lightDirection = towardLight / max(lightDistance, 0.0001);
  vec3 litNormal = gl_FrontFacing ? normal : -normal;
  float specular = pow(max(dot(reflect(-lightDirection, litNormal), view), 0.0), uHighlightSharpness);
  float falloff = 1.0 / (1.0 + pow(lightDistance / max(uLightReach, 0.01), 2.0));
  float diffuse = abs(dot(normal, lightDirection));
  float cylinderLight = (specular * 1.2 + diffuse * 0.25) * falloff * uLightStrength;
  float light = clamp(pow(max(0.0, reflection), 3.0) * 0.8 * uReflectionStrength +
    (silver * 0.95 + fine * 0.5) * uBandStrength + fresnel * 0.7 * uFresnelStrength +
    cylinderLight, 0.0, 1.0);
  vec3 dark = vec3(0.012, 0.013, 0.028);
  vec3 violet = vec3(0.35, 0.31, 0.78);
  vec3 color = mix(dark, violet, clamp(light * 0.6 + fresnel * 0.18, 0.0, 1.0));
  color = mix(color, vec3(1.0, 1.0, 1.0), clamp(smoothstep(uBloomThreshold, max(0.95, uBloomThreshold + 0.01), light) * uBloomAmount, 0.0, 1.0));
  color += uLightColor * cylinderLight * 0.35;
  if (uRefractionMix > 0.001) {
    vec3 faceNormal = gl_FrontFacing ? normal : -normal;
    color = refractRGB(color, gl_FragCoord.xy / uResolution, -view, faceNormal);
  }
  gl_FragColor = vec4(color, peelCoverage);
}`;

const emitterVertexShader = `
varying float vAlong;
void main() {
  vAlong = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const emitterFragmentShader = `
precision highp float;
uniform vec3 uLightColor;
uniform float uEmission;
uniform float uEmitterMin;
uniform float uEmitterMax;
varying float vAlong;
void main() {
  float endFade = smoothstep(uEmitterMin, uEmitterMin + 1.0, vAlong) *
    (1.0 - smoothstep(uEmitterMax - 1.0, uEmitterMax, vAlong));
  gl_FragColor = vec4(uLightColor * uEmission, clamp(uEmission * endFade, 0.0, 1.0));
}`;

export function LampCanvas(props: LampCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let profile = getRenderProfile();
    let renderer: THREE.WebGLRenderer;
    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
      if (!context) throw new Error("WebGL 2 unavailable");
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
    } catch {
      if (propsRef.current.onModelStatus) propsRef.current.onModelStatus("unavailable");
      else container.textContent = "This device could not start the 3D preview.";
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.left = "50%";
    renderer.domElement.style.top = "0";
    renderer.domElement.style.transform = "translateX(-50%)";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = props.interaction === "pointer"
      ? (props.allowPageScroll ? "pan-y pinch-zoom" : "none") : "auto";
    container.appendChild(renderer.domElement);
    const refractionTarget = propsRef.current.hero
      ? new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: false })
      : null;
    if (refractionTarget) refractionTarget.depthTexture = new THREE.DepthTexture(1, 1);
    const behindTarget = propsRef.current.hero
      ? new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: false })
      : null;
    const neutralTexture = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    neutralTexture.needsUpdate = true;
    const drawingBufferSize = new THREE.Vector2();
    let finalTarget: THREE.WebGLRenderTarget | null = null;
    let edgeMaterial: THREE.ShaderMaterial | null = null;
    let edgePass: FullScreenQuad | null = null;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    camera.position.set(0, 0, 40);
    camera.lookAt(0, 0, 0);
    const group = new THREE.Group();
    scene.add(group);

    let model: THREE.Group | null = null;
    let mixer: THREE.AnimationMixer | null = null;
    let controls: OrbitControls | null = null;
    let material: THREE.Material | null = null;
    let emitterMaterial: THREE.ShaderMaterial | null = null;
    let emitter: THREE.Mesh | null = null;
    let emitterParent: THREE.Object3D | null = null;
    let emitterMin = 0;
    let emitterMax = 0;
    let uniforms: Record<string, { value: number | THREE.Vector2 | THREE.Vector3 | THREE.Color | THREE.Texture }> | null = null;
    const emitterUniforms = {
      uLightColor: { value: new THREE.Color(0xffffff) },
      uEmission: { value: 1.4 },
      uEmitterMin: { value: 0 },
      uEmitterMax: { value: 0 },
    };
    const lightStart = new THREE.Vector3();
    const lightEnd = new THREE.Vector3();
    const lightColor = new THREE.Color();
    let disposed = false;
    let contextLost = false;
    let raf = 0;
    let lastTime = performance.now();
    let lastScrollY = window.scrollY;
    let targetFrames = 0;
    let displayedFrames = 0;
    let spinVelocity = 0;
    type PointerSample = { x: number; y: number; time: number };
    let previousPointer: PointerSample | null = null;
    let pendingPointer: PointerSample | null = null;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const interactiveMeshes: THREE.Mesh[] = [];
    let duration = 1;
    let angle = propsRef.current.hero ? propsRef.current.rotation ?? 90 : 0;
    let angleX = propsRef.current.rotationX ?? 0;
    let angleY = propsRef.current.rotationY ?? 0;
    let framingSet = false;
    let lastZoom = propsRef.current.zoom ?? 1.8;
    let fittedWidth = 1;
    let fittedHeight = 1;
    let modelCenterX = 0;
    let modelTop = 0;
    let lastAnchorX = propsRef.current.anchorX ?? 50;
    let lastOffsetX = propsRef.current.offsetX ?? 0;
    let lastOffsetY = propsRef.current.offsetY ?? 0;
    let lastMobile = propsRef.current.mobile;
    let lastMobilePixelRatio = propsRef.current.mobilePixelRatio ?? 2.75;
    let lastDesktopPixelRatio = propsRef.current.desktopPixelRatio ?? 1.25;
    let lastRenderScale = propsRef.current.renderScale ?? 1;
    let lastRefractionAmount = propsRef.current.refraction?.amount ?? 0;
    let lastRefractionEnabled = propsRef.current.refraction?.enabled ?? false;
    let needsDraw = true;
    let lastProps = propsRef.current;

    const placeModel = () => {
      if (!model || !propsRef.current.hero) return;
      const pixelsPerWorldUnit = container.clientHeight * camera.zoom / 2;
      const anchorShift = (50 - (propsRef.current.anchorX ?? 50)) * fittedWidth / 100;
      const pixelNudge = (propsRef.current.offsetX ?? 0) / Math.max(0.001, pixelsPerWorldUnit);
      group.position.x = -modelCenterX + anchorShift + pixelNudge;
      group.position.y = -(propsRef.current.offsetY ?? 0) / Math.max(0.001, pixelsPerWorldUnit);
    };

    const fit = () => {
      needsDraw = true;
      const width = Math.max(1, container.clientWidth);
      const height = Math.max(1, container.clientHeight);
      const aspect = width / height;
      // Keep enough offscreen pixels for refraction to sample near the edges.
      // The orthographic zoom still uses the full layout width.
      const refraction = propsRef.current.refraction;
      const overscan = propsRef.current.hero && refraction?.enabled
        ? Math.ceil(width * Math.max(0, refraction.amount))
        : 0;
      const viewportWidth = document.documentElement.clientWidth;
      const visibleWidth = propsRef.current.hero ? Math.min(width, viewportWidth + overscan * 2) : width;
      const visibleAspect = visibleWidth / height;
      camera.left = -visibleAspect;
      camera.right = visibleAspect;
      camera.top = 1;
      camera.bottom = -1;
      camera.zoom = Math.min(2 * aspect / (fittedWidth * 1.04), 2 / (fittedHeight * 1.04)) * (propsRef.current.hero ? propsRef.current.zoom ?? 1.8 : 1);
      if (propsRef.current.hero && propsRef.current.cropEdges && model) {
        camera.zoom = Math.max(camera.zoom, getMinimumHeroCropZoom({
          modelWidth: fittedWidth,
          canvasHeight: height,
          viewportWidth,
          anchorX: propsRef.current.anchorX ?? 50,
          offsetX: propsRef.current.offsetX ?? 0,
        }));
      }
      camera.updateProjectionMatrix();
      const devicePixelRatio = window.devicePixelRatio || 1;
      const requestedPixelRatio = propsRef.current.mobile
        ? propsRef.current.mobilePixelRatio ?? 2.75
        : propsRef.current.desktopPixelRatio ?? (propsRef.current.hero ? 1.25 : 1.75);
      const pixelBudget = propsRef.current.mobile ? MOBILE_PIXEL_BUDGET : DESKTOP_PIXEL_BUDGET;
      const basePixelRatio = Math.max(propsRef.current.hero || propsRef.current.fixedFraming ? 0.25 : 1, Math.min(devicePixelRatio, requestedPixelRatio, Math.sqrt(pixelBudget / (visibleWidth * height))));
      // Change backing resolution only. The CSS dimensions and camera stay fixed.
      const requestedRatio = basePixelRatio * THREE.MathUtils.clamp(propsRef.current.renderScale ?? 1, 0.5, 10);
      const pixelRatio = Math.min(
        requestedRatio * profile.scale,
        Math.sqrt(12_000_000 / (visibleWidth * height)),
        renderer.capabilities.maxTextureSize / visibleWidth,
        renderer.capabilities.maxTextureSize / height,
      );
      // Avoid reallocating the canvas twice or clearing it when only the camera changed.
      if (renderer.getPixelRatio() !== pixelRatio ||
          renderer.domElement.width !== Math.floor(visibleWidth * pixelRatio) ||
          renderer.domElement.height !== Math.floor(height * pixelRatio)) {
        renderer.setDrawingBufferSize(visibleWidth, height, pixelRatio);
      }
      if (propsRef.current.onRenderSize) {
        renderer.getDrawingBufferSize(drawingBufferSize);
        propsRef.current.onRenderSize(drawingBufferSize.x, drawingBufferSize.y, pixelRatio < requestedRatio - 0.001);
      }
      renderer.domElement.style.width = `${visibleWidth}px`;
      if (uniforms) (uniforms.uRefractionUvScale.value as THREE.Vector2).set(width / visibleWidth, 1);
      placeModel();
      if (model && propsRef.current.hero) {
        const projectedTop = Math.min(1, modelTop * camera.zoom);
        propsRef.current.onVisualTopInset?.(Math.max(0, (1 - projectedTop) * height / 2));
      }
    };

    const getSculptureBounds = () => {
      // The source cylinder extends beyond the sculpture. Keep it in the scene,
      // but exclude it from the camera fit so the existing crop stays stable.
      if (emitter && emitterParent) emitterParent.remove(emitter);
      const box = new THREE.Box3().setFromObject(group);
      if (emitter && emitterParent) emitterParent.add(emitter);
      return box;
    };

    const refitModel = () => {
      if (!model) return;
      group.position.set(0, 0, 0);
      group.rotation.set(THREE.MathUtils.degToRad(angleX), THREE.MathUtils.degToRad(angleY), THREE.MathUtils.degToRad(angle));
      let box = getSculptureBounds();
      if (propsRef.current.fixedFraming && !framingSet) {
        group.rotation.set(0, 0, Math.PI / 2);
        box = getSculptureBounds();
        group.rotation.set(THREE.MathUtils.degToRad(angleX), THREE.MathUtils.degToRad(angleY), THREE.MathUtils.degToRad(angle));
      }
      const size = box.getSize(new THREE.Vector3());
      // Studio rotation keeps a stable camera scale and pivot. Size and
      // position controls therefore remain independent of the viewing angle.
      if (!propsRef.current.fixedFraming || !framingSet) {
        fittedWidth = Math.max(size.x, 0.01);
        fittedHeight = Math.max(size.y, 0.01);
        modelCenterX = box.getCenter(new THREE.Vector3()).x;
        modelTop = box.max.y;
        framingSet = true;
      }
      fit();
    };

    const onScroll = () => {
      const y = window.scrollY;
      targetFrames += (y - lastScrollY) * (propsRef.current.scrollSpeed ?? 0.39);
      lastScrollY = y;
    };

    const onPointerMove = (event: PointerEvent) => {
      pendingPointer = { x: event.clientX, y: event.clientY, time: performance.now() };
      if (!previousPointer) previousPointer = pendingPointer;
    };
    const resetPointer = () => { previousPointer = null; pendingPointer = null; };
    const onPointerDown = (event: PointerEvent) => {
      resetPointer();
      onPointerMove(event);
      if (event.pointerType !== "mouse") renderer.domElement.setPointerCapture(event.pointerId);
    };
    const applyPointerStroke = () => {
      if (!pendingPointer || !previousPointer) return;
      const from = previousPointer;
      const to = pendingPointer;
      previousPointer = to;
      pendingPointer = null;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      if (Math.hypot(dx, dy) < 0.5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      // Sample the stroke as well as its endpoint so a quick pass can hit a
      // thin surface. Empty background never adds momentum.
      const steps = Math.min(profile.name === "light" ? 2 : 5, Math.max(1, Math.ceil(Math.hypot(dx, dy) / 80)));
      for (let i = 0; i <= steps; i++) {
        pointer.set(((from.x + dx * i / steps - rect.left) / rect.width) * 2 - 1,
          1 - ((from.y + dy * i / steps - rect.top) / rect.height) * 2);
        raycaster.setFromCamera(pointer, camera);
        if (raycaster.intersectObjects(interactiveMeshes, false).some(hit => hit.object.visible)) {
          const elapsed = Math.max(0.016, (to.time - from.time) / 1000);
          const strokeSpeed = (dx * 0.65 - dy) / Math.max(1, Math.min(rect.width, rect.height)) / elapsed;
          spinVelocity = THREE.MathUtils.clamp(spinVelocity * 0.5 + strokeSpeed * 48 * (propsRef.current.pointerStrength ?? 1), -240, 240);
          break;
        }
      }
    };

    const loader = new GLTFLoader();
    loader.load(paths[props.variant ?? "lite"], (gltf) => {
      if (disposed) {
        gltf.scene.traverse((object) => {
          if ((object as THREE.Mesh).isMesh) (object as THREE.Mesh).geometry.dispose();
        });
        return;
      }
      model = gltf.scene;
      if (propsRef.current.hero) {
        const sourceCylinder = model.getObjectByName("Cylinder008");
        if (sourceCylinder && (sourceCylinder as THREE.Mesh).isMesh) {
          emitter = sourceCylinder as THREE.Mesh;
          emitterParent = emitter.parent;
          emitter.geometry.computeBoundingBox();
          emitterMin = emitter.geometry.boundingBox?.min.y ?? 0;
          emitterMax = emitter.geometry.boundingBox?.max.y ?? 0;
          emitterParent?.remove(emitter);
        }
      }
      const bounds = new THREE.Box3().setFromObject(model);
      model.position.sub(bounds.getCenter(new THREE.Vector3()));
      if (emitter && emitterParent) emitterParent.add(emitter);
      group.add(model);

      if (propsRef.current.hero) {
        uniforms = {
          uBloomAmount: { value: propsRef.current.bloomAmount ?? 1.2 },
          uBloomThreshold: { value: propsRef.current.bloomThreshold ?? 0.19 },
          uLightStart: { value: new THREE.Vector3() },
          uLightEnd: { value: new THREE.Vector3() },
          uLightColor: { value: lightColor },
          uLightStrength: { value: 1.2 },
          uLightReach: { value: 2.2 },
          uLightDepth: { value: 1 },
          uReflectionStrength: { value: 1 },
          uHighlightSharpness: { value: 24 },
          uBandStrength: { value: 1 },
          uFresnelStrength: { value: 1 },
          uRefractionTexture: { value: neutralTexture },
          uResolution: { value: new THREE.Vector2(1, 1) },
          uRefractionUvScale: { value: new THREE.Vector2(1, 1) },
          uRefractionIor: { value: 1.31 },
          uRefractionAmount: { value: 0.06 },
          uRefractionDispersion: { value: 0.04 },
          uRefractionMix: { value: 0 },
          uPeelDepthTexture: { value: neutralTexture },
          uPeelResolution: { value: new THREE.Vector2(1, 1) },
          uPeelEnabled: { value: 0 },
          uPeelEpsilon: { value: 0.0005 },
          uFilterHighlights: { value: propsRef.current.filterHighlights ? 1 : 0 },
        };
        material = new THREE.ShaderMaterial({ vertexShader: chromeVertexShader, fragmentShader: chromeFragmentShader, uniforms, side: THREE.DoubleSide });
        if (emitter) {
          emitterUniforms.uEmitterMin.value = emitterMin;
          emitterUniforms.uEmitterMax.value = emitterMax;
          emitterMaterial = new THREE.ShaderMaterial({ vertexShader: emitterVertexShader, fragmentShader: emitterFragmentShader, uniforms: emitterUniforms, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
        }
      } else {
        material = new THREE.MeshStandardMaterial({ color: "#bcc2c9", metalness: 0.15, roughness: 0.44, side: THREE.DoubleSide });
        scene.add(new THREE.AmbientLight(0xffffff, 1.4));
        const light = new THREE.DirectionalLight(0xffffff, 3);
        light.position.set(-8, 12, 16);
        scene.add(light);
      }
      model.traverse((object) => {
        if ((object as THREE.Mesh).isMesh) {
          (object as THREE.Mesh).material = object === emitter && emitterMaterial ? emitterMaterial : material!;
          if (object !== emitter) interactiveMeshes.push(object as THREE.Mesh);
        }
      });

      mixer = new THREE.AnimationMixer(model);
      gltf.animations.forEach((clip) => mixer!.clipAction(clip).play());
      duration = gltf.animations[0]?.duration || 1;
      refitModel();
      if (!contextLost) propsRef.current.onModelStatus?.("ready");
      if (!propsRef.current.hero) {
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.minZoom = camera.zoom * 0.4;
        controls.maxZoom = camera.zoom * 5;
      }
    }, undefined, () => {
      if (disposed) return;
      if (propsRef.current.onModelStatus) propsRef.current.onModelStatus("unavailable");
      else container.insertAdjacentText("beforeend", "Could not load the 3D model.");
    });

    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(container);
    const lost = () => {
      contextLost = true;
      propsRef.current.onModelStatus?.("unavailable");
    };
    const restored = () => {
      contextLost = false;
      fit();
      if (model) propsRef.current.onModelStatus?.("ready");
    };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    renderer.domElement.addEventListener("webglcontextrestored", restored);
    window.addEventListener("resize", fit);
    if (propsRef.current.hero && props.interaction !== "pointer") window.addEventListener("scroll", onScroll, { passive: true });
    if (props.interaction === "pointer") {
      renderer.domElement.addEventListener("pointermove", onPointerMove);
      renderer.domElement.addEventListener("pointerdown", onPointerDown);
      renderer.domElement.addEventListener("pointerleave", resetPointer);
      renderer.domElement.addEventListener("pointerup", resetPointer);
      renderer.domElement.addEventListener("pointercancel", resetPointer);
    }
    fit();

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (!model || !mixer || contextLost || document.hidden || propsRef.current.visible === false) {
        lastTime = now;
        return;
      }
      // Let a stationary, visitor-driven sculpture rest between strokes.
      if (propsRef.current.interaction === "pointer" && propsRef.current.idleFps === 0 &&
          !needsDraw && lastProps === propsRef.current &&
          !pendingPointer && Math.abs(spinVelocity) < 0.01 &&
          Math.abs(targetFrames + (propsRef.current.frameOffset ?? 0) - displayedFrames) < 0.001) {
        lastTime = now;
        return;
      }
      const nextProfile = getRenderProfile(now);
      if (nextProfile !== profile) {
        profile = nextProfile;
        fit();
      }
      // Accumulate skipped time so the lighter 30 fps path spins at the same speed.
      if (!needsDraw && profile.name === "light" && now - lastTime < 1000 / 30 - 1) return;
      const delta = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      needsDraw = false;
      lastProps = propsRef.current;

      const currentAngle = propsRef.current.hero ? propsRef.current.rotation ?? 90 : 0;
      const currentAngleX = propsRef.current.rotationX ?? 0;
      const currentAngleY = propsRef.current.rotationY ?? 0;
      if (currentAngle !== angle || currentAngleX !== angleX || currentAngleY !== angleY) {
        angle = currentAngle;
        angleX = currentAngleX;
        angleY = currentAngleY;
        refitModel();
      }
      if (propsRef.current.hero && (propsRef.current.zoom ?? 1.8) !== lastZoom) {
        lastZoom = propsRef.current.zoom ?? 1.8;
        fit();
      }
      const nextMobilePixelRatio = propsRef.current.mobilePixelRatio ?? 2.75;
      const nextDesktopPixelRatio = propsRef.current.desktopPixelRatio ?? 1.25;
      if (lastMobile !== propsRef.current.mobile || nextMobilePixelRatio !== lastMobilePixelRatio ||
          nextDesktopPixelRatio !== lastDesktopPixelRatio) {
        lastMobile = propsRef.current.mobile;
        lastMobilePixelRatio = nextMobilePixelRatio;
        lastDesktopPixelRatio = nextDesktopPixelRatio;
        fit();
      }
      const nextRenderScale = propsRef.current.renderScale ?? 1;
      if (nextRenderScale !== lastRenderScale) {
        lastRenderScale = nextRenderScale;
        fit();
      }
      const nextRefractionAmount = propsRef.current.refraction?.amount ?? 0;
      const nextRefractionEnabled = propsRef.current.refraction?.enabled ?? false;
      if (nextRefractionAmount !== lastRefractionAmount || nextRefractionEnabled !== lastRefractionEnabled) {
        lastRefractionAmount = nextRefractionAmount;
        lastRefractionEnabled = nextRefractionEnabled;
        fit();
      }
      if (propsRef.current.meshVisibility) {
        model.traverse((object) => {
          if ((object as THREE.Mesh).isMesh) object.visible = propsRef.current.meshVisibility?.[object.name] ?? true;
        });
      }
      const nextAnchorX = propsRef.current.anchorX ?? 50;
      const nextOffsetX = propsRef.current.offsetX ?? 0;
      const nextOffsetY = propsRef.current.offsetY ?? 0;
      if (nextAnchorX !== lastAnchorX || nextOffsetX !== lastOffsetX || nextOffsetY !== lastOffsetY) {
        lastAnchorX = nextAnchorX;
        lastOffsetX = nextOffsetX;
        lastOffsetY = nextOffsetY;
        if (propsRef.current.cropEdges) fit();
        else placeModel();
      }

      if (propsRef.current.hero) {
        if (propsRef.current.interaction === "pointer") {
          applyPointerStroke();
          const drag = Math.max(0.1, propsRef.current.pointerDrag ?? 2.5);
          const decay = Math.exp(-drag * delta);
          targetFrames += spinVelocity * (1 - decay) / drag;
          spinVelocity *= decay;
        }
        targetFrames += (propsRef.current.idleFps ?? 24) * delta;
        const lag = propsRef.current.scrubLagMs ?? 160;
        const alpha = lag <= 0 ? 1 : 1 - Math.exp(-delta * 1000 / lag);
        displayedFrames += (targetFrames + (propsRef.current.frameOffset ?? 0) - displayedFrames) * alpha;
        const time = ((displayedFrames / 24) % duration + duration) % duration;
        mixer.setTime(time);
        if (uniforms) {
          uniforms.uBloomAmount.value = propsRef.current.bloomAmount ?? 1.2;
          uniforms.uBloomThreshold.value = propsRef.current.bloomThreshold ?? 0.19;
          uniforms.uFilterHighlights.value = propsRef.current.filterHighlights ? 1 : 0;
          const shader = propsRef.current.modelShader;
          lightColor.setHSL((shader?.lightHue ?? 255) / 360, shader?.lightSaturation ?? 0.28, 0.7);
          uniforms.uLightStrength.value = (shader?.lightStrength ?? 1.2) * (shader?.emission ?? 1.4);
          uniforms.uLightReach.value = shader?.lightReach ?? 2.2;
          uniforms.uLightDepth.value = shader?.lightDepth ?? 1;
          uniforms.uReflectionStrength.value = shader?.reflectionStrength ?? 1;
          uniforms.uHighlightSharpness.value = shader?.highlightSharpness ?? 24;
          uniforms.uBandStrength.value = shader?.bandStrength ?? 1;
          uniforms.uFresnelStrength.value = shader?.fresnelStrength ?? 1;
          uniforms.uRefractionIor.value = propsRef.current.refraction?.ior ?? 1.31;
          uniforms.uRefractionAmount.value = propsRef.current.refraction?.amount ?? 0.06;
          uniforms.uRefractionDispersion.value = propsRef.current.refraction?.dispersion ?? 0.04;
          emitterUniforms.uEmission.value = shader?.emission ?? 1.4;
          emitterUniforms.uLightColor.value.copy(lightColor);
          if (emitter) {
            scene.updateMatrixWorld(true);
            camera.updateMatrixWorld(true);
            lightStart.set(0, emitterMin, 0);
            lightEnd.set(0, emitterMax, 0);
            emitter.localToWorld(lightStart);
            emitter.localToWorld(lightEnd);
            lightStart.applyMatrix4(camera.matrixWorldInverse);
            lightEnd.applyMatrix4(camera.matrixWorldInverse);
            (uniforms.uLightStart.value as THREE.Vector3).copy(lightStart);
            (uniforms.uLightEnd.value as THREE.Vector3).copy(lightEnd);
          }
        }
      } else if (propsRef.current.playing !== false) {
        mixer.update(delta);
      }
      if (material && "wireframe" in material) (material as THREE.MeshStandardMaterial).wireframe = !!propsRef.current.wireframe;
      controls?.update();
      const refraction = propsRef.current.refraction;
      if (refractionTarget && uniforms && refraction?.enabled && refraction.mix > 0 && refraction.amount > 0) {
        const samples = Math.min(renderer.capabilities.maxSamples, Math.max(0, Math.round(propsRef.current.refractionSamples ?? 0)));
        if (refractionTarget.samples !== samples) {
          refractionTarget.samples = samples;
          refractionTarget.dispose();
          if (behindTarget) {
            behindTarget.samples = samples;
            behindTarget.dispose();
          }
        }
        renderer.getDrawingBufferSize(drawingBufferSize);
        const quality = THREE.MathUtils.clamp(refraction.quality * profile.refractionScale, 0.25, 1);
        const targetWidth = Math.max(1, Math.round(drawingBufferSize.x * quality));
        const targetHeight = Math.max(1, Math.round(drawingBufferSize.y * quality));
        if (refractionTarget.width !== targetWidth || refractionTarget.height !== targetHeight) {
          refractionTarget.setSize(targetWidth, targetHeight);
          behindTarget?.setSize(targetWidth, targetHeight);
        }
        (uniforms.uResolution.value as THREE.Vector2).copy(drawingBufferSize);
        uniforms.uRefractionMix.value = 0;
        uniforms.uPeelEnabled.value = 0;
        // Keep both samplers off the target being written, even when their
        // shader branches are disabled; WebGL forbids texture feedback loops.
        uniforms.uRefractionTexture.value = neutralTexture;
        uniforms.uPeelDepthTexture.value = neutralTexture;
        renderer.setRenderTarget(refractionTarget);
        renderer.render(scene, camera);
        // On constrained GPUs keep RGB refraction, but skip the depth-peeling pass.
        if (profile.name !== "light" && refraction.intermesh && behindTarget) {
          const emitterVisible = emitter?.visible;
          if (emitter) emitter.visible = false;
          (uniforms.uPeelResolution.value as THREE.Vector2).set(targetWidth, targetHeight);
          uniforms.uPeelEpsilon.value = refraction.layerGap;
          uniforms.uPeelDepthTexture.value = refractionTarget.depthTexture!;
          uniforms.uPeelEnabled.value = 1;
          renderer.setRenderTarget(behindTarget);
          renderer.render(scene, camera);
          uniforms.uPeelEnabled.value = 0;
          if (emitter) emitter.visible = emitterVisible ?? true;
          uniforms.uRefractionTexture.value = behindTarget.texture;
        } else {
          uniforms.uRefractionTexture.value = refractionTarget.texture;
        }
        renderer.setRenderTarget(null);
        uniforms.uRefractionMix.value = refraction.mix;
      } else if (uniforms) {
        uniforms.uRefractionMix.value = 0;
        uniforms.uPeelEnabled.value = 0;
      }
      if (propsRef.current.postprocessAntialias) {
        if (!finalTarget) {
          finalTarget = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: false });
          edgeMaterial = new THREE.ShaderMaterial({
            uniforms: THREE.UniformsUtils.clone(FXAAShader.uniforms),
            vertexShader: FXAAShader.vertexShader,
            fragmentShader: FXAAShader.fragmentShader,
            depthTest: false,
            depthWrite: false,
          });
          edgePass = new FullScreenQuad(edgeMaterial);
        }
        renderer.getDrawingBufferSize(drawingBufferSize);
        if (finalTarget.width !== drawingBufferSize.x || finalTarget.height !== drawingBufferSize.y) finalTarget.setSize(drawingBufferSize.x, drawingBufferSize.y);
        edgeMaterial!.uniforms.tDiffuse.value = finalTarget.texture;
        edgeMaterial!.uniforms.resolution.value.set(1 / drawingBufferSize.x, 1 / drawingBufferSize.y);
        renderer.setRenderTarget(finalTarget);
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        edgePass!.render(renderer);
      } else {
        renderer.render(scene, camera);
      }
    };
    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      renderer.domElement.removeEventListener("webglcontextrestored", restored);
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", onScroll);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerleave", resetPointer);
      renderer.domElement.removeEventListener("pointerup", resetPointer);
      renderer.domElement.removeEventListener("pointercancel", resetPointer);
      controls?.dispose();
      mixer?.stopAllAction();
      model?.traverse((object) => {
        if ((object as THREE.Mesh).isMesh) (object as THREE.Mesh).geometry.dispose();
      });
      material?.dispose();
      emitterMaterial?.dispose();
      refractionTarget?.depthTexture?.dispose();
      refractionTarget?.dispose();
      behindTarget?.dispose();
      neutralTexture.dispose();
      finalTarget?.dispose();
      edgeMaterial?.dispose();
      edgePass?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [props.variant, props.hero, props.interaction, props.allowPageScroll]);

  return <div ref={containerRef} className="relative h-full w-full" aria-hidden="true" />;
}
