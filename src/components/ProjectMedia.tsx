"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Media } from "@/lib/projects";
import VideoPlayer from "./VideoPlayer";
import { MediaZoom } from "./MediaZoom";
import styles from "./ProjectGallery.module.css";

const number = (n: number) => String(n).padStart(2, "0");

function Player({ media, title, reduced, framed }: { media: Media; title: string; reduced: boolean; framed: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const player = video.current;
    if (!player || !framed) return;
    // Keep the chapters below the fold from opening several video streams at once.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        player.pause();
      } else if (!player.poster) {
        player.preload = "metadata";
      }
    });
    observer.observe(player);
    return () => observer.disconnect();
  }, [framed, media]);

  if (media.type === "image") {
    const photo = <Image src={media.src} alt={media.alt} fill sizes="(max-width: 700px) 92vw, (max-width: 1600px) 50vw, 840px" quality={85} />;
    return framed ? <MediaZoom src={media.src} label={media.alt}>{photo}</MediaZoom> : photo;
  }
  const label = title + " — " + media.title;
  if (media.type === "local") {
    return <video ref={video} aria-label={label} src={media.src} controls playsInline muted autoPlay={!reduced && !framed}
      preload={framed ? "none" : "auto"} loop
      poster={framed && !media.poster.startsWith("/projects/thumbs/") ? media.poster : undefined} />;
  }
  if (framed) return <VideoPlayer videoId={media.videoId} label={label} />;
  return (
    <iframe
      title={label}
      referrerPolicy="strict-origin-when-cross-origin"
      src={"https://www.youtube.com/embed/" + media.videoId + "?rel=0&playsinline=1&mute=1&autoplay=" + (reduced ? 0 : 1)}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );
}

function MediaThumbnail({ media }: { media: Media }) {
  const src = media.type === "youtube" ? `https://img.youtube.com/vi/${media.videoId}/mqdefault.jpg`
    : media.type === "local" ? media.poster : media.src;
  return (
    <>
      <Image src={src} alt="" fill sizes="68px" unoptimized={media.type === "youtube" || src.startsWith("/projects/thumbs/")}
        onError={event => { event.currentTarget.hidden = true; }} />
      {media.type !== "image" && <Play size={14} fill="currentColor" aria-hidden="true" />}
    </>
  );
}

export function ProjectMedia({ items, title, layoutId, index, onSelect, framed = false }: {
  items: Media[];
  title: string;
  layoutId?: string;
  index: number;
  onSelect: (index: number) => void;
  framed?: boolean;
}) {
  const reduced = useReducedMotion();
  const media = items[index];
  const total = items.length;
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  function move(delta: number) {
    onSelect((index + delta + total) % total);
  }

  useEffect(() => {
    const row = strip.current;
    if (!row) return;
    const selected = row.children[index] as HTMLButtonElement;
    if (row.contains(document.activeElement)) selected.focus({ preventScroll: true });
    // Scroll only the thumbnail strip, keeping the expanded card in place.
    row.scrollTo({
      left: selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [index, reduced]);

  return (
    <div className={styles.media} role="group" aria-label={title + " media"}
      aria-roledescription={total > 1 ? "carousel" : undefined}
      onKeyDown={event => {
        if (total < 2 || event.target instanceof HTMLVideoElement || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        event.stopPropagation();
        move(event.key === "ArrowRight" ? 1 : -1);
      }}>
      <div
        onTouchStart={event => {
          touch.current = null;
          if (total < 2 || event.touches.length !== 1) return;
          const { clientX: x, clientY: y } = event.touches[0];
          // Leave the native video seek bar alone.
          if (event.target instanceof HTMLVideoElement && y > event.target.getBoundingClientRect().bottom - 60) return;
          touch.current = { x, y };
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          const start = touch.current;
          touch.current = null;
          if (!start || event.touches.length) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
        }}
      >
        <div className={framed ? styles.glassStage : undefined} data-glass={framed || undefined}>
          <motion.div className={styles.stage} layoutId={layoutId}>
            <div className={styles.player} key={index}>
              <Player media={media} title={title} reduced={!!reduced} framed={framed} />
            </div>
          </motion.div>
        </div>
        {total > 1 && (
          <div className={styles.mediaLabel} aria-live="polite" aria-atomic="true">
            <span>{media.title.replace("Spiritual Mercury — ", "")}</span>
            <span>{number(index + 1)} / {number(total)}</span>
          </div>
        )}
      </div>
      {total > 1 && (
        <div className={styles.mediaNav}>
          <button onClick={() => move(-1)} aria-label="Previous media"><ChevronLeft /></button>
          <div className={styles.strip} ref={strip}>
            {items.map((item, i) => (
              <button key={item.title} onClick={() => onSelect(i)} tabIndex={index === i ? 0 : -1}
                aria-pressed={index === i} title={item.title}
                aria-label={`${item.type === "image" ? "Image" : "Video"} ${i + 1} of ${total}, ${item.title}`}>
                <MediaThumbnail media={item} />
              </button>
            ))}
          </div>
          <button onClick={() => move(1)} aria-label="Next media"><ChevronRight /></button>
        </div>
      )}
    </div>
  );
}
