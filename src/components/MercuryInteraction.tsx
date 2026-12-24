"use client";

import { RotateCcw, RotateCw } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getStudyFraming } from "@/lib/hero-framing";
import { HOMEPAGE_LAMP_APPEARANCE, lampMaterialProps } from "@/lib/lamp-settings";
import gallery from "./ProjectGallery.module.css";
import styles from "./SculptureStudy.module.css";

const LampCanvas = dynamic(() => import("./LampCanvas").then(module => module.LampCanvas), { ssr: false });
const material = lampMaterialProps(HOMEPAGE_LAMP_APPEARANCE);
// The homepage crops off the long ends of the light tube. Keep its light
// on the glass here without drawing the tube outside the sculpture.
const visibleParts = { Cylinder008: false };

export function MercuryInteraction() {
  const stage = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [offset, setOffset] = useState(0);
  const [framing, setFraming] = useState(getStudyFraming(1, 1));

  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setFraming(getStudyFraming(width, height));
    });
    resize.observe(stage.current!);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setMounted(true);
      setVisible(entry.isIntersecting);
    });
    observer.observe(stage.current!);
    return () => { resize.disconnect(); observer.disconnect(); };
  }, []);

  return (
    <figure className={gallery.glassStage} data-glass>
      <div ref={stage} className={styles.interaction} role="img" aria-label="Spiritual Mercury, a glass sculpture rotating around a glowing spine">
        {status !== "ready" && <Image src="/projects/mercury-refraction.webp" fill alt="" unoptimized />}
        {mounted && status !== "unavailable" && (
          <LampCanvas
            hero fixedFraming variant="compact" interaction="pointer" allowPageScroll
            visible={visible} desktopPixelRatio={2} filterHighlights meshVisibility={visibleParts}
            {...framing} idleFps={0} frameOffset={offset}
            pointerStrength={2.5} pointerDrag={2} scrubLagMs={75}
            onModelStatus={setStatus}
            {...material}
          />
        )}
      </div>
      <figcaption className={styles.spinControls}>
        {status === "ready" ? (
          <>
            <button aria-label="Spin sculpture left" onClick={() => setOffset(value => value - 12)}><RotateCcw size={18} /></button>
            <span>Swipe to spin</span>
            <button aria-label="Spin sculpture right" onClick={() => setOffset(value => value + 12)}><RotateCw size={18} /></button>
          </>
        ) : <span role="status">{status === "loading" ? "Loading sculpture…" : "Still view · 3D unavailable"}</span>}
      </figcaption>
    </figure>
  );
}
