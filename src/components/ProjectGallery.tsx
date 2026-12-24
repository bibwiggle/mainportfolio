"use client";

import { LayoutGroup, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Plus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { projects, type Media, type Project } from "@/lib/projects";
import { InteractiveNoise, type NoiseSettings } from "@/components/InteractiveNoise";
import { useProjectFrames } from "./ProjectFrame";
import type { GallerySettings } from "@/lib/gallery-settings";
import styles from "./ProjectGallery.module.css";

const filters = [
  { id: "projects", label: "All" },
  { id: "fabrication", label: "Fabrication" },
  { id: "visual-works", label: "Visual Works" },
] as const;

type Filter = typeof filters[number]["id"];
type Route = { filter: Filter; slug?: string; origin?: string };

function readLocation(): Route {
  const [section, slug] = location.hash.slice(1).split("/");
  const filter = filters.find(item => item.id === section)?.id ?? "projects";
  return { filter, slug, origin: history.state?.galleryOrigin };
}

const number = (n: number) => String(n).padStart(2, "0");
const cover = (project: Project) => "/projects/" + project.slug + ".webp";

const backgroundSettings: NoiseSettings = {
  density: 0.55, size: 1.75, brightness: 1.5, speed: 1.9,
  movement: 23, horizontal: 1.3, vertical: 2.7, flowScale: 2,
  variation: 0.1, trails: 0.92, trailHueA: 211, trailHueB: 291,
  trailSaturation: 45, trailIntensity: 1.4, trailSeparation: 1.4,
  radius: 10, strength: 0.9,
};

function Thumbnail({ project }: { project: Project }) {
  const [preview, setPreview] = useState(false);
  const reduced = useReducedMotion();

  return (
    <motion.span
      layoutId={"media-" + project.slug}
      className={styles.cover}
      onPointerEnter={event => {
        if (event.pointerType === "mouse" && !reduced) setPreview(true);
      }}
      onPointerLeave={() => setPreview(false)}
    >
      <Image src={cover(project)} alt="" fill unoptimized />
      {preview && project.preview && (
        <video aria-hidden="true" src={"/projects/" + project.slug + ".mp4"} muted autoPlay loop playsInline
          onPlaying={event => { event.currentTarget.style.opacity = "1"; }} />
      )}
    </motion.span>
  );
}

function Player({ media, title, reduced }: { media: Media; title: string; reduced: boolean }) {
  const label = title + " — " + media.title;
  if (media.type === "local") {
    return <video aria-label={label} src={media.src} controls playsInline muted autoPlay={!reduced} loop />;
  }
  return (
    <iframe
      title={label}
      src={"https://www.youtube.com/embed/" + media.videoId + "?rel=0&playsinline=1&mute=1&autoplay=" + (reduced ? 0 : 1)}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );
}

function ProjectDetail({ project }: { project: Project }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const media = project.media[index];

  return (
    <div className={styles.detail}>
      <motion.div className={styles.stage} layoutId={"media-" + project.slug}>
        <Image src={cover(project)} alt="" fill unoptimized />
        <div className={styles.player} key={index}>
          <Player media={media} title={project.title} reduced={!!reduced} />
        </div>
      </motion.div>
      <div className={styles.notes}>
        <p className={styles.type}>{project.discipline}</p>
        <h3 id="active-project">{project.title}</h3>
        {project.category === "fabrication" && (
          <>
            <p>{project.concept}</p>
            <p>{project.process}</p>
          </>
        )}
        {project.media.length > 1 && (
          <div className={styles.clips} role="group" aria-label="Choose a video">
            {project.media.map((clip, i) => (
              <button key={clip.title} aria-pressed={index === i} onClick={() => setIndex(i)}>
                {clip.title.replace("TouchDesigner Study ", "").replace("Spiritual Mercury — ", "")}
              </button>
            ))}
          </div>
        )}
        <div aria-live="polite">
          {media.description && <p>{media.description}</p>}
          {project.category === "visual-works" && project.media.length === 1 && !media.description && media.title !== project.title &&
            <p>{media.title}</p>}
        </div>
        <div className={styles.links}>
          {project.category === "fabrication" &&
            <a href={project.href}>Full case study <ArrowUpRight size={17} /></a>}
          {media.type === "youtube" &&
            <a href={"https://youtu.be/" + media.videoId} target="_blank" rel="noreferrer">
              Watch on YouTube <ArrowUpRight size={17} />
            </a>}
        </div>
      </div>
    </div>
  );
}

export function ProjectGallery({ settings }: { settings: GallerySettings }) {
  const [{ filter, slug, origin }, setRoute] = useState<Route>({ filter: "projects" });
  const [columns, setColumns] = useState(3);
  const grid = useRef<HTMLDivElement>(null);
  const frames = useProjectFrames(grid, settings);
  const noise = useMemo(() => ({
    ...backgroundSettings,
    density: settings.BACKGROUND_DENSITY,
    size: settings.BACKGROUND_SIZE,
    speed: settings.BACKGROUND_SPEED,
    trails: settings.BACKGROUND_TRAILS,
  }), [settings.BACKGROUND_DENSITY, settings.BACKGROUND_SIZE, settings.BACKGROUND_SPEED, settings.BACKGROUND_TRAILS]);
  const returnTo = useRef<{ slug: string; y: number; hash: string; width: number } | null>(null);
  const reduced = useReducedMotion();
  const items = projects.filter(item => filter === "projects" || item.category === filter);
  const index = items.findIndex(item => item.slug === slug);
  const active = items[index];

  // Keep the open project in the clicked row, even while paging through the collection.
  const ordered = items.slice();
  if (active) {
    const start = Math.max(0, items.findIndex(item => item.slug === (origin ?? slug)));
    ordered.splice(index, 1);
    ordered.splice(start - start % columns, 0, active);
  }

  useEffect(() => {
    const el = grid.current!;
    function measure() {
      setColumns(getComputedStyle(el).gridTemplateColumns.split(" ").length);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const sync = () => setRoute(readLocation());
    sync();
    window.addEventListener("hashchange", sync);
    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useEffect(() => {
    if (active) {
      const panel = document.getElementById("project-detail");
      if (!panel || !grid.current) return;
      // Offset measurements ignore the transform while the card is expanding.
      const top = grid.current.getBoundingClientRect().top + window.scrollY + panel.offsetTop - 64;
      panel.focus({ preventScroll: true });
      window.scrollTo({ top, behavior: reduced ? "instant" : "smooth" });
    } else if (returnTo.current) {
      const saved = returnTo.current;
      returnTo.current = null;
      if (saved.hash === location.hash) {
        const card = document.getElementById("card-" + saved.slug);
        card?.focus({ preventScroll: true });
        if (saved.width === window.innerWidth) {
          window.scrollTo({ top: saved.y, behavior: "instant" });
        } else {
          card?.scrollIntoView({ block: "center" });
        }
      }
    }
  }, [active, reduced]);

  function open(event: MouseEvent<HTMLAnchorElement>, project: Project) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (!active) {
      returnTo.current = { slug: project.slug, y: window.scrollY, hash: location.hash, width: window.innerWidth };
      history.pushState({ galleryOrigin: project.slug }, "", event.currentTarget.href);
    } else {
      history.replaceState({ galleryOrigin: project.slug }, "", event.currentTarget.href);
    }
    setRoute(readLocation());
  }

  function step(delta: number) {
    const next = items[(index + delta + items.length) % items.length];
    history.replaceState({ galleryOrigin: origin ?? slug }, "", "#" + filter + "/" + next.slug);
    setRoute(readLocation());
  }

  function close() {
    if (returnTo.current) {
      history.back();
    } else {
      // A shared link may be the first page in this tab.
      history.replaceState(null, "", "#" + filter);
      returnTo.current = { hash: location.hash, slug: origin ?? active.slug, y: window.scrollY, width: window.innerWidth };
      setRoute(readLocation());
    }
  }

  useEffect(() => {
    if (!active) return;
    function keydown(event: KeyboardEvent) {
      if (event.target instanceof HTMLVideoElement || event.altKey || event.ctrlKey || event.metaKey ||
        (event.target instanceof Element && event.target.closest("[data-tweaker]"))) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  });

  return (
    <section id="projects" className={styles.gallery} aria-labelledby="projects-title">
      <div className={styles.noiseBackdrop}>
        <div className={styles.noise} style={{ opacity: settings.BACKGROUND_OPACITY, filter: `blur(${settings.BACKGROUND_BLUR}px)` }}>
          <InteractiveNoise settings={noise} interactionParent scrollParallax={settings.BACKGROUND_PARALLAX} onDraw={frames.onDraw} />
        </div>
      </div>
      <span id="fabrication" className={styles.marker} />
      <span id="visual-works" className={styles.marker} />
      <div className={styles.container}>
        <div className={styles.heading}>
          <h2 id="projects-title">Projects<sup aria-live="polite"> {number(items.length)}</sup></h2>
          <nav aria-label="Filter projects">
            {filters.map(({ id, label }) => (
              <a key={id} href={"#" + id} aria-current={filter === id ? "true" : undefined}>{label}</a>
            ))}
          </nav>
        </div>
        <MotionConfig reducedMotion="user" transition={{ duration: 0.47, ease: [0.22, 1, 0.36, 1] }}>
          <LayoutGroup id="projects">
            <div className={styles.grid} ref={grid} style={{
              "--desktop-width": settings.FRAME_WIDTH + "px",
              "--phone-width": settings.MOBILE_FRAME_WIDTH + "px",
              "--card-radius": settings.FRAME_RADIUS + "px",
              "--frame-gap": settings.FRAME_GAP + "px",
            } as CSSProperties}>
              <canvas className={styles.frames} ref={frames.canvas} aria-hidden="true" />
              {ordered.map(project => {
                const expanded = active === project;
                return (
                  <motion.article
                    key={project.slug}
                    layout="position"
                    className={expanded ? styles.open : styles.card}
                    id={expanded ? "project-detail" : undefined}
                    aria-labelledby={expanded ? "active-project" : undefined}
                    tabIndex={expanded ? -1 : undefined}
                  >
                    {expanded ? (
                      <>
                        <div className={styles.tools}>
                          <span>{number(index + 1)} / {number(items.length)}</span>
                          <button onClick={() => step(-1)} aria-label="Previous project"><ArrowLeft /></button>
                          <button onClick={() => step(1)} aria-label="Next project"><ArrowRight /></button>
                          <button onClick={close} aria-label="Close project"><X /></button>
                        </div>
                        <ProjectDetail project={project} />
                      </>
                    ) : (
                      <a id={"card-" + project.slug} href={"#" + filter + "/" + project.slug}
                        onPointerMove={event => {
                          if (reduced || event.pointerType !== "mouse") return;
                          const card = event.currentTarget;
                          const rect = card.getBoundingClientRect();
                          card.style.setProperty("--light-x", `${event.clientX - rect.left}px`);
                          card.style.setProperty("--light-y", `${event.clientY - rect.top}px`);
                        }}
                        onClick={event => open(event, project)} aria-expanded="false">
                        <Thumbnail project={project} />
                        <div className={styles.caption}>
                          <h3>{project.title}</h3>
                          <Plus size={18} aria-hidden="true" />
                          <p>{project.discipline}
                            {project.category === "visual-works" && project.media.length > 1 &&
                              " · " + project.media.length + " clips"}
                          </p>
                        </div>
                        <span className={styles.frame} data-glass aria-hidden="true" />
                      </a>
                    )}
                  </motion.article>
                );
              })}
            </div>
          </LayoutGroup>
        </MotionConfig>
        <footer className={styles.footer}>
          <a href="https://www.instagram.com/bib_wig" target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={16} /></a>
          <a href="https://www.linkedin.com/in/junu-lee/" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={16} /></a>
          <a href="#top">Back to top <ArrowUp size={16} /></a>
        </footer>
      </div>
    </section>
  );
}
