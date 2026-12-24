"use client";

import { useMemo, type CSSProperties } from "react";
import type { GallerySettings } from "@/lib/gallery-settings";
import { InteractiveNoise, type NoiseSettings } from "./InteractiveNoise";

const backgroundSettings: NoiseSettings = {
  density: 0.55, size: 1.75, brightness: 1.5, speed: 1.9,
  movement: 23, horizontal: 1.3, vertical: 2.7, flowScale: 2,
  variation: 0.1, trails: 0.92, trailHueA: 211, trailHueB: 291,
  trailSaturation: 45, trailIntensity: 1.4, trailSeparation: 1.4,
  radius: 10, strength: 0.9,
};

export function frameVariables(settings: GallerySettings) {
  return {
    "--desktop-width": settings.FRAME_WIDTH + "px",
    "--phone-width": settings.MOBILE_FRAME_WIDTH + "px",
    "--card-radius": settings.FRAME_RADIUS + "px",
    "--frame-gap": settings.FRAME_GAP + "px",
  } as CSSProperties;
}

export function ProjectParticles({ settings, onDraw }: {
  settings: GallerySettings;
  onDraw: (canvas: HTMLCanvasElement) => void;
}) {
  const noise = useMemo(() => ({
    ...backgroundSettings,
    density: settings.BACKGROUND_DENSITY,
    size: settings.BACKGROUND_SIZE,
    speed: settings.BACKGROUND_SPEED,
    trails: settings.BACKGROUND_TRAILS,
  }), [settings.BACKGROUND_DENSITY, settings.BACKGROUND_SIZE, settings.BACKGROUND_SPEED, settings.BACKGROUND_TRAILS]);
  return <InteractiveNoise settings={noise} interactionParent scrollParallax={settings.BACKGROUND_PARALLAX} onDraw={onDraw} />;
}
