"use client";

import { ProjectGallery } from "@/components/ProjectGallery";
import { AnimatedHeader } from "@/components/AnimatedHeader";
import { LampCanvas } from "@/components/LampCanvas";
import { DEFAULTS, type Cfg } from "./home-settings";
import { HomeTweaker } from "./HomeTweaker";
import { getHeroStageLayout } from "@/lib/hero-framing";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    || window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

const HEADING_FULL = "Hello,\nI'm Junu";

const blend = (desktop: number, phone: number, phoneMix: number) => desktop + (phone - desktop) * phoneMix;

export default function Page() {
  const [cfg, setCfg] = useState<Cfg>(DEFAULTS);
  const [windowWidth, setWindowWidth] = useState(1920);
  const [compareLite, setCompareLite] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [textAlign, setTextAlign] = useState<"left" | "center" | "right">("center");
  const [typedCount, setTypedCount] = useState(0);
  const typingDone = typedCount >= HEADING_FULL.length;

  const rightPanelRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [animationTop, setAnimationTop] = useState(500);
  const [modelTopInset, setModelTopInset] = useState(0);
  const [still, setStill] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setHeroVisible(visible);

      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mobile = isMobileDevice();
    setIsMobile(mobile);
  }, []);

  // A native scroll timeline lets the compositor position the sculpture even
  // while the main thread is busy rendering its WebGL animation.
  useEffect(() => {
    const panel = rightPanelRef.current;
    if (!panel) return;
    const root = document.scrollingElement || document.documentElement;
    if (CSS.supports("animation-timeline", "scroll(root block)")) {
      const measure = () => {
        const scrollRange = Math.max(0, root.scrollHeight - root.clientHeight);
        panel.style.setProperty("--hero-scroll-end", `${-scrollRange * cfg.PARALLAX_SPEED}px`);
      };
      measure();
      panel.style.removeProperty("transform");
      panel.dataset.scrollPosition = "native";
      const observer = new ResizeObserver(measure);
      observer.observe(document.body);
      observer.observe(document.documentElement);
      window.addEventListener("resize", measure, { passive: true });
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", measure);
        delete panel.dataset.scrollPosition;
        panel.style.removeProperty("--hero-scroll-end");
      };
    }

    // Older browsers retain the existing coalesced scroll updates.
    let frame: number | null = null;
    const update = () => {
      frame = null;
      const scrollY = Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight));
      const offset = -scrollY * cfg.PARALLAX_SPEED;
      panel.style.transform = `translate3d(0, ${offset}px, 0)`;
    };
    const handleScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      panel.style.removeProperty("transform");
    };
  }, [cfg.PARALLAX_SPEED]);

  useEffect(() => {
    setWindowWidth(window.innerWidth);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize, { passive: true });
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Typewriter effect for heading
  useEffect(() => {
    if (typedCount >= HEADING_FULL.length) return;
    const id = setTimeout(() => setTypedCount(c => c + 1), 75);
    return () => clearTimeout(id);
  }, [typedCount]);

  // ── Computed transforms ───────────────────────────────────────────────────
  const compactWindow = windowWidth > 640 && windowWidth <= 1366;
  const headingFontSize = compactWindow
    ? `clamp(${cfg.HEADING_MIN * 0.8}px, min(${cfg.HEADING_VW * 0.7}vw, 9vh), ${Math.min(cfg.HEADING_MAX * 0.8, 61)}px)`
    : `clamp(${cfg.HEADING_MIN}px, min(${cfg.HEADING_VW}vw, 12vh), ${cfg.HEADING_MAX}px)`;
  const bioFontSize = compactWindow
    ? `clamp(${cfg.BIO_MIN * 0.9}px, min(${cfg.BIO_VW * 0.8}vw, 3.2vh), ${Math.min(cfg.BIO_MAX * 0.8, 21)}px)`
    : `clamp(${cfg.BIO_MIN}px, min(${cfg.BIO_VW}vw, 4vh), ${cfg.BIO_MAX}px)`;
  const phoneHeadingFontSize = `clamp(${Math.min(cfg.HEADING_MIN * 0.62, 28)}px, min(${cfg.HEADING_VW * 0.8}vw, 5.5vh), ${Math.min(cfg.HEADING_MAX * 0.5, 38)}px)`;
  const phoneBioFontSize = `clamp(${Math.min(cfg.BIO_MIN * 0.8, 14)}px, min(${cfg.BIO_VW * 2.2}vw, 3.2vh), ${Math.min(cfg.BIO_MAX * 0.65, 18)}px)`;

  // Full phone settings below 640px, smoothly blending to desktop at 1024px.
  const phoneMix = Math.max(0, Math.min(1, (1024 - windowWidth) / 384));
  const usePhoneRendering = isMobile || windowWidth <= 640;
  const modelZoom = blend(cfg.MODEL_ZOOM, cfg.MOBILE_MODEL_ZOOM, phoneMix);
  const referenceOffsetX = blend(cfg.ANIMATION_X, cfg.MOBILE_ANIMATION_X, phoneMix);
  const cylinderVisible = phoneMix >= 0.5 ? cfg.MOBILE_MESH_CYLINDER_008 : cfg.MESH_CYLINDER_008;
  const responsiveWidth = cfg.ANIMATION_WIDTH_VW + (cfg.MOBILE_ANIMATION_WIDTH_VW - cfg.ANIMATION_WIDTH_VW) * phoneMix;
  const responsiveMaximum = cfg.ANIMATION_MAX_PX + (cfg.MOBILE_ANIMATION_MAX_PX - cfg.ANIMATION_MAX_PX) * phoneMix;
  const responsiveGap = cfg.ANIMATION_GAP + (cfg.MOBILE_ANIMATION_GAP - cfg.ANIMATION_GAP) * phoneMix;
  const { width: animationWidth, height: animationHeight, offsetX: modelOffsetX } = getHeroStageLayout(
    windowWidth, responsiveWidth, responsiveMaximum, referenceOffsetX,
  );

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;
    const update = () => setAnimationTop(text.getBoundingClientRect().bottom + window.scrollY + responsiveGap - modelTopInset);
    const observer = new ResizeObserver(update);
    observer.observe(text);
    update();
    window.addEventListener("resize", update);
    return () => { observer.disconnect(); window.removeEventListener("resize", update); };
  }, [cfg, windowWidth, responsiveGap, modelTopInset]);

  const bioText = "a designer and maker in NYC, specializing in fabrication and visual media.";

  // ── Dev tweaker helpers ───────────────────────────────────────────────────
  const settingsExport = JSON.stringify({
    page: "Homepage",
    viewport: { width: windowWidth, height: typeof window === "undefined" ? null : window.innerHeight },
    rendering: compareLite ? "glb-lite" : "glb-compact",
    bloomRendering: "shader + css",
    refractionRendering: cfg.REFRACTION_ENABLED ? (cfg.REFRACTION_INTERMESH ? "depth peel + rgb dispersion" : "fbo + rgb dispersion") : "off",
    settings: cfg,
    effectiveAtViewport: {
      FRAME_WIDTH: windowWidth <= 700 ? cfg.MOBILE_FRAME_WIDTH : cfg.FRAME_WIDTH,
      ANIMATION_WIDTH_VW: responsiveWidth,
      ANIMATION_MAX_PX: responsiveMaximum,
      ANIMATION_GAP: responsiveGap,
      ANIMATION_X: modelOffsetX,
      MODEL_ZOOM: modelZoom,
      ANIMATION_STAGE_WIDTH_PX: animationWidth,
      ANIMATION_STAGE_HEIGHT_PX: animationHeight,
      RENDER_PIXEL_RATIO: usePhoneRendering ? cfg.MOBILE_RENDER_PIXEL_RATIO : cfg.RENDER_PIXEL_RATIO,
      REFRACTION_QUALITY: usePhoneRendering ? cfg.MOBILE_REFRACTION_QUALITY : cfg.REFRACTION_QUALITY,
      MODEL_LIGHT_STRENGTH: cfg.MODEL_LIGHT_STRENGTH,
      MODEL_REFLECTION_STRENGTH: cfg.MODEL_REFLECTION_STRENGTH,
      MODEL_HIGHLIGHT_SHARPNESS: cfg.MODEL_HIGHLIGHT_SHARPNESS,
      MODEL_BAND_STRENGTH: cfg.MODEL_BAND_STRENGTH,
      MODEL_FRESNEL_STRENGTH: cfg.MODEL_FRESNEL_STRENGTH,
      MESH_CYLINDER_008: cylinderVisible,
      BLOOM_AMOUNT: cfg.BLOOM_AMOUNT,
      BLOOM_SIZE: cfg.BLOOM_SIZE,
      IDLE_FPS: cfg.IDLE_FPS,
      SCROLL_SPEED: cfg.SCROLL_SPEED,
      SCRUB_LAG_MS: cfg.SCRUB_LAG_MS,
    },
    textAlign,
  }, null, 2);

  const isDev = process.env.NODE_ENV === "development";

  const homePageLinks = [
    { href: "#fabrication", label: "Fabrication", colorClass: "text-white" },
    { href: "#visual-works", label: "Visual Works", colorClass: "text-white" },
    { href: "/contact",  label: "Contact",  colorClass: "text-white" },
  ];

  return (
    <div className="relative min-h-screen no-scrollbar">
      {/* Background panels */}
      <div className="fixed inset-0 z-0 overflow-hidden" style={{ opacity: heroVisible ? 1 : 0.04, transition: "opacity 0.6s ease" }}>

        {/* Right panel */}
        <div ref={rightPanelRef} className="hero-sculpture-position absolute left-1/2" style={{ top: animationTop, width: animationWidth, height: animationHeight, marginLeft: -animationWidth / 2, zIndex: 2, willChange: "transform" }}>
          {still ? (
            // The glow is baked into the still. Align the first bright edge with the bio gap.
            <Image src="/projects/mercury-hero.webp" width={1710} height={524} alt="" unoptimized
              className="relative -top-[22%] h-full w-full" />
          ) : (
            <div className="h-full w-full" style={{ filter: cfg.BLOOM_AMOUNT > 0 && cfg.BLOOM_SIZE > 0 ? `drop-shadow(0 0 ${cfg.BLOOM_SIZE}px rgba(195,185,255,${Math.min(0.8, cfg.BLOOM_AMOUNT * 0.45)}))` : undefined }}>
              <LampCanvas
                hero
                cropEdges
                variant={compareLite ? "lite" : "compact"}
                visible={heroVisible}
                mobile={usePhoneRendering}
                desktopPixelRatio={cfg.RENDER_PIXEL_RATIO}
                mobilePixelRatio={cfg.MOBILE_RENDER_PIXEL_RATIO}
                rotation={cfg.RIGHT_ROTATION}
                zoom={modelZoom}
                anchorX={cfg.MODEL_ANCHOR_X}
                offsetX={modelOffsetX}
                scrollSpeed={cfg.SCROLL_SPEED}
                idleFps={cfg.IDLE_FPS}
                scrubLagMs={cfg.SCRUB_LAG_MS}
                bloomAmount={cfg.BLOOM_AMOUNT}
                bloomThreshold={cfg.BLOOM_THRESHOLD}
                refraction={{
                  enabled: cfg.REFRACTION_ENABLED,
                  intermesh: cfg.REFRACTION_INTERMESH,
                  ior: cfg.REFRACTION_IOR,
                  amount: cfg.REFRACTION_AMOUNT,
                  dispersion: cfg.REFRACTION_DISPERSION,
                  mix: cfg.REFRACTION_MIX,
                  quality: usePhoneRendering ? cfg.MOBILE_REFRACTION_QUALITY : cfg.REFRACTION_QUALITY,
                  layerGap: cfg.REFRACTION_LAYER_GAP,
                }}
                modelShader={{
                  emission: cfg.MODEL_EMISSION,
                  lightStrength: cfg.MODEL_LIGHT_STRENGTH,
                  lightReach: cfg.MODEL_LIGHT_REACH,
                  lightDepth: cfg.MODEL_LIGHT_DEPTH,
                  lightHue: cfg.MODEL_LIGHT_HUE,
                  lightSaturation: cfg.MODEL_LIGHT_SATURATION,
                  reflectionStrength: cfg.MODEL_REFLECTION_STRENGTH,
                  highlightSharpness: cfg.MODEL_HIGHLIGHT_SHARPNESS,
                  bandStrength: cfg.MODEL_BAND_STRENGTH,
                  fresnelStrength: cfg.MODEL_FRESNEL_STRENGTH,
                }}
                meshVisibility={{
                  Cylinder008: cylinderVisible,
                  Plane: cfg.MESH_PLANE,
                  Plane014: cfg.MESH_PLANE_014,
                  Plane015: cfg.MESH_PLANE_015,
                  Plane016: cfg.MESH_PLANE_016,
                  Plane001: cfg.MESH_PLANE_001,
                  Plane002: cfg.MESH_PLANE_002,
                  Plane003: cfg.MESH_PLANE_003,
                  Plane017: cfg.MESH_PLANE_017,
                }}
                onVisualTopInset={setModelTopInset}
                onModelStatus={status => {
                  if (status === "unavailable") {
                    setModelTopInset(0);
                    setStill(true);
                  }
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        <AnimatedHeader navLinks={homePageLinks} chromeSettings={cfg} />
        <main id="top" className="relative z-10">
          <div className="relative">
          {/* Hero */}
          <section ref={heroRef} className="relative min-h-screen h-screen flex items-center justify-center pb-8 md:pb-0" style={{ paddingTop: cfg.HERO_PT }}>
            <div ref={textRef} className="px-6 sm:px-8" style={{
              width: `min(100%, max(${cfg.TEXT_MIN_PX}px, ${cfg.TEXT_WIDTH_VW}vw))`,
              textAlign,
              transform: `translateY(${windowWidth < 640 ? cfg.MOBILE_TEXT_Y : cfg.TEXT_Y}vh)`,
            }}>
              <h1 className="text-white font-bold leading-tight mb-2 md:mb-6" style={{ fontSize: windowWidth <= 640 ? phoneHeadingFontSize : headingFontSize }}>
                {HEADING_FULL.slice(0, typedCount).split("\n").map((line, i, lines) => (
                  <span key={i}>
                    {i > 0 && <br />}
                    {i === lines.length - 1 ? (
                      <>
                        {line.slice(0, -1)}
                        <span className="relative whitespace-nowrap">
                          {line.slice(-1)}
                          <span aria-hidden="true" className="animate-blink absolute" style={{ left: "100%", bottom: "0.05em", width: 2, height: "0.85em", background: "white", marginLeft: 2 }} />
                        </span>
                      </>
                    ) : line}
                  </span>
                ))}
              </h1>
              <p className="text-white/80 leading-relaxed text-balance transition-opacity duration-700"
                style={{
                  fontSize: windowWidth <= 640 ? phoneBioFontSize : bioFontSize,
                  opacity: typingDone ? 1 : 0,
                }}>
                {bioText}
              </p>
            </div>

          </section>

          {/* Native sticky positioning keeps the arrow in sync with browser scrolling. */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-2 z-20">
            <div className="sticky mx-auto h-12 w-fit" style={{
              top: `calc(100dvh - 48px - ${cfg.ARROW_BOTTOM}px)`,
              transform: `translateX(${cfg.ARROW_X}px)`,
            }}>
              <a href="#projects" className="pointer-events-auto text-white flex flex-col items-center gap-1 opacity-0 animate-fadeInBounce">
                <span className="text-sm tracking-widest uppercase">Projects</span>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 5v14M5 12l7 7 7-7" />
                </svg>
              </a>
            </div>
          </div>
          </div>

          <ProjectGallery settings={cfg} />
        </main>
      </div>

      {isDev && (
        <HomeTweaker
          cfg={cfg} setCfg={setCfg} windowWidth={windowWidth} settingsExport={settingsExport}
          compareLite={compareLite} setCompareLite={setCompareLite}
          textAlign={textAlign} setTextAlign={setTextAlign}
        />
      )}
    </div>
  );
}
