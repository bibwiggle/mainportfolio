"use client";

import { useEffect, useRef } from "react";
import { getRenderProfile } from "@/lib/render-profile";

export type NoiseSettings = {
  density: number;
  size: number;
  brightness: number;
  speed: number;
  movement: number;
  horizontal: number;
  vertical: number;
  flowScale: number;
  variation: number;
  trails: number;
  trailHueA: number;
  trailHueB: number;
  trailSaturation: number;
  trailIntensity: number;
  trailSeparation: number;
  radius: number;
  strength: number;
};

// A quiet field of moving points that parts around the pointer.
export function InteractiveNoise({ settings, interactionParent = false, scrollParallax = 0, onDraw }: {
  settings: NoiseSettings;
  interactionParent?: boolean;
  scrollParallax?: number;
  onDraw?: (canvas: HTMLCanvasElement) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef(settings);
  const parallaxRef = useRef(scrollParallax);
  const onDrawRef = useRef(onDraw);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    settingsRef.current = settings;
    parallaxRef.current = scrollParallax;
    onDrawRef.current = onDraw;
    redrawRef.current?.();
  }, [settings, scrollParallax, onDraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = canvas?.parentElement;
    const interactionTarget = interactionParent ? card?.closest("section") : card;
    const context = canvas?.getContext("2d");
    if (!canvas || !card || !context || !interactionTarget) return;
    const trailCanvas = document.createElement("canvas");
    const trailContext = trailCanvas.getContext("2d");
    if (!trailContext) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastDraw = 0;
    let lastTime = 0;
    let phaseTime = 0;
    let visible = false;
    let pointer: { x: number; y: number } | null = null;
    let particles: { x: number; y: number; phase: number; size: number; shade: number }[] = [];
    let positions = new Float32Array(0);
    let profile = getRenderProfile();

    const sizeBuffers = () => {
      // The gallery also uploads this soft field as a live refraction texture.
      const scale = profile.scale * Math.min(window.devicePixelRatio || 1, interactionParent ? 1.25 : 2,
        Math.sqrt(3_000_000 / (width * height)), 4096 / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      trailCanvas.width = canvas.width;
      trailCanvas.height = canvas.height;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      trailContext.setTransform(scale, 0, 0, scale, 0, 0);
      context.fillStyle = "#050505";
      context.fillRect(0, 0, width, height);
    };

    const resize = () => {
      const rect = card.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      sizeBuffers();
      // Generate enough points for the full density range without reshuffling on each adjustment.
      const count = Math.min(9000, Math.max(900, Math.round(width * height / 250 * 3)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
        size: 0.5 + Math.random() * 1.1,
        shade: 0.22 + Math.random() * 0.55,
      }));
      positions = new Float32Array(count * 2);
      if (motionPreference.matches) draw(0);
    };

    const draw = (time: number) => {
      const { density, size, brightness, speed, movement, horizontal, vertical, flowScale, variation, trails, trailHueA, trailHueB, trailSaturation, trailIntensity, trailSeparation, radius: radiusPercent, strength } = settingsRef.current;
      if (lastTime && !motionPreference.matches) {
        phaseTime += Math.min(100, Math.max(0, time - lastTime)) * 0.00025 * speed;
      }
      lastTime = time;
      const t = motionPreference.matches ? 0 : phaseTime;
      const radius = Math.min(width, height) * radiusPercent / 100;
      const count = Math.round(Math.min(particles.length, Math.max(0, width * height / 250 * density)) * profile.particles);
      const scrollOffset = !motionPreference.matches && height > 0
        ? (window.scrollY * parallaxRef.current) % height
        : 0;

      trailContext.globalCompositeOperation = "destination-out";
      trailContext.fillStyle = `rgba(0, 0, 0, ${motionPreference.matches ? 1 : 1 - trails ** (30 / profile.backgroundFps)})`;
      trailContext.fillRect(0, 0, width, height);
      trailContext.globalCompositeOperation = "source-over";
      for (let i = 0; i < count; i++) {
        const particle = particles[i];
        const phase = particle.phase * variation;
        let x = particle.x + Math.sin(particle.y * 0.012 * flowScale + phase + t) * movement * horizontal;
        let y = particle.y + Math.cos(particle.x * 0.01 * flowScale + phase - t) * movement * vertical;
        if (interactionParent && height > 0) y = ((y - scrollOffset) % height + height) % height;
        if (pointer) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < radius && distance > 0.01) {
            const displacement = (1 - distance / radius) * radius * strength;
            x += (dx / distance) * displacement;
            y += (dy / distance) * displacement;
          }
        }
        positions[i * 2] = x;
        positions[i * 2 + 1] = y;
      }
      if (trails > 0 && !motionPreference.matches) {
        // Offset the two colors in opposite directions, then draw white particle heads on top.
        for (const [hue, offset] of [[trailHueA, -trailSeparation], [trailHueB, trailSeparation]]) {
          trailContext.fillStyle = `hsl(${hue}, ${trailSaturation}%, 65%)`;
          for (let i = 0; i < count; i++) {
            const particle = particles[i];
            trailContext.globalAlpha = Math.min(1, particle.shade * trailIntensity);
            trailContext.fillRect(positions[i * 2] + offset, positions[i * 2 + 1], particle.size * size, particle.size * size);
          }
        }
      }
      trailContext.globalAlpha = 1;
      context.fillStyle = "#050505";
      context.fillRect(0, 0, width, height);
      context.drawImage(trailCanvas, 0, 0, width, height);
      context.fillStyle = "#dae0ed";
      for (let i = 0; i < count; i++) {
        const particle = particles[i];
        context.globalAlpha = Math.min(1, particle.shade * brightness);
        context.fillRect(positions[i * 2], positions[i * 2 + 1], particle.size * size, particle.size * size);
      }
      context.globalAlpha = 1;
      onDrawRef.current?.(canvas);
    };

    const tick = (time: number) => {
      const nextProfile = getRenderProfile(motionPreference.matches ? undefined : time);
      if (nextProfile !== profile) {
        profile = nextProfile;
        sizeBuffers();
        lastDraw = 0;
      }
      if (time - lastDraw >= 1000 / profile.backgroundFps - 1 || motionPreference.matches) {
        draw(time);
        lastDraw = time;
      }
      if (visible && !motionPreference.matches) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (motionPreference.matches) draw(0);
    };
    const leave = () => {
      pointer = null;
      if (motionPreference.matches) draw(0);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(card);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(frame);
    });
    visibilityObserver.observe(interactionTarget);
    interactionTarget.addEventListener("pointermove", move);
    interactionTarget.addEventListener("pointerdown", move);
    interactionTarget.addEventListener("pointerleave", leave);
    interactionTarget.addEventListener("pointerup", leave);
    interactionTarget.addEventListener("pointercancel", leave);
    motionPreference.addEventListener("change", start);
    redrawRef.current = () => draw(performance.now());
    resize();

    return () => {
      cancelAnimationFrame(frame);
      redrawRef.current = null;
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      interactionTarget.removeEventListener("pointermove", move);
      interactionTarget.removeEventListener("pointerdown", move);
      interactionTarget.removeEventListener("pointerleave", leave);
      interactionTarget.removeEventListener("pointerup", leave);
      interactionTarget.removeEventListener("pointercancel", leave);
      motionPreference.removeEventListener("change", start);
    };
  }, [interactionParent]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full pointer-events-none bg-black" />;
}
