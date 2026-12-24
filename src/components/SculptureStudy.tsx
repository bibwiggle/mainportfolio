"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactElement } from "react";
import { DEFAULT_GALLERY_SETTINGS as settings } from "@/lib/gallery-settings";
import { projects, type Media } from "@/lib/projects";
import { getRenderProfile } from "@/lib/render-profile";
import { AnimatedHeader } from "./AnimatedHeader";
import { MediaZoom } from "./MediaZoom";
import { useProjectFrames } from "./ProjectFrame";
import { ProjectMedia } from "./ProjectMedia";
import { ProjectParticles, frameVariables } from "./ProjectParticles";
import styles from "./SculptureStudy.module.css";

const navigation = [
  { href: "/", label: "Home" },
  { href: "/#fabrication", label: "Fabrication" },
  { href: "/#visual-works", label: "Visual Works" },
  { href: "/contact", label: "Contact" },
];
const fabrication = projects.filter(project => project.category === "fabrication");

type Chapter = {
  label: string;
  title: string;
  text: string[];
  media: Media[] | ReactElement;
  id?: string;
  link?: { href: string; label: string };
};

type Study = {
  slug: "spiritual-mercury" | "dancing-dancheong" | "doki-helmet" | "beat-bowl";
  date: string;
  korean?: string;
  intro?: string;
  shortcut?: { href: string; label: string };
  animation: string;
  poster: string;
  chapters: Chapter[];
  tools: string[];
};

function MotionStudy({ src, poster, title }: { src: string; poster: string; title: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const label = title + " motion study";

  useEffect(() => {
    const player = video.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let paused = false;
    function sync() {
      if (visible && !paused && !reduced.matches && getRenderProfile().name !== "light") player.play().catch(() => {});
      else player.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(player);
    reduced.addEventListener("change", sync);
    const rememberPause = () => { if (visible && !reduced.matches) paused = true; };
    const resume = () => { paused = false; };
    player.addEventListener("pause", rememberPause);
    player.addEventListener("play", resume);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", sync);
      player.removeEventListener("pause", rememberPause);
      player.removeEventListener("play", resume);
    };
  }, []);

  return (
    <figure className={styles.art}>
      <video ref={video} src={src} poster={poster} preload="none" loop muted playsInline aria-label={label}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <figcaption className={styles.controls}>
        <button aria-label={(playing ? "Pause " : "Play ") + label}
          onClick={() => playing ? video.current?.pause() : video.current?.play().catch(() => {})}>
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <MediaZoom src={src} video label={label} />
      </figcaption>
    </figure>
  );
}

function ProcessChapter({ chapter, number }: { chapter: Chapter; number: number }) {
  const [index, setIndex] = useState(0);
  const current = Array.isArray(chapter.media) ? chapter.media[index] : null;
  return (
    <section id={chapter.id} className={styles.chapter} aria-labelledby={"part-" + number}>
      <div className={styles.copy}>
        <p className={styles.eyebrow}><span>{String(number).padStart(2, "0")}</span>{chapter.label}</p>
        <h2 id={"part-" + number}>{chapter.title}</h2>
        {chapter.text.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {chapter.link && (
          <a className={styles.studio} href={chapter.link.href}>{chapter.link.label} <ArrowUpRight size={18} /></a>
        )}
      </div>
      <div className={styles.gallery}>
        {Array.isArray(chapter.media)
          ? <ProjectMedia title={chapter.title} items={chapter.media} framed index={index} onSelect={setIndex} />
          : chapter.media}
        {current?.type === "youtube" && (
          <a className={styles.youtube} href={"https://youtu.be/" + current.videoId} target="_blank" rel="noreferrer">
            Watch on YouTube ↗
          </a>
        )}
      </div>
    </section>
  );
}

export function SculptureStudy({ slug, date, korean, intro, shortcut, animation, poster, chapters, tools }: Study) {
  const content = useRef<HTMLDivElement>(null);
  const frames = useProjectFrames(content, settings);
  const index = fabrication.findIndex(project => project.slug === slug);
  const project = fabrication[index];

  return (
    <main id="top" className={styles.study}>
      <AnimatedHeader navLinks={navigation} />
      <section className={styles.shell} aria-labelledby="title">
        <div className={styles.noise} style={{ opacity: settings.BACKGROUND_OPACITY, filter: `blur(${settings.BACKGROUND_BLUR}px)` }}>
          <ProjectParticles settings={settings} onDraw={frames.onDraw} />
        </div>
        <div className={styles.content} ref={content} style={frameVariables(settings)}>
          <canvas ref={frames.canvas} className={styles.frames} aria-hidden="true" />
          <header className={styles.hero} data-project={slug}>
            <div className={styles.intro}>
              <p className={styles.eyebrow}><span>{project.discipline}</span>{date}</p>
              <h1 id="title">{project.title}</h1>
              {korean && <p className={styles.korean} lang="ko">{korean}</p>}
              <p className={styles.summary}>{intro ?? project.concept}</p>
            </div>
            <MotionStudy src={animation} poster={poster} title={project.title} />
            <div className={styles.jumps}>
              <a className={styles.explore} href="#process"><ArrowDown size={18} /> Explore the process</a>
              {shortcut && <a className={styles.explore} href={shortcut.href}><ArrowDown size={18} /> {shortcut.label}</a>}
            </div>
          </header>
          <div id="process" className={styles.process}>
            {chapters.map((chapter, i) => <ProcessChapter key={chapter.title} chapter={chapter} number={i + 1} />)}
          </div>
          <div className={styles.tools}>
            <h2>Tools &amp; techniques</h2>
            <ul>{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
          </div>
          <nav className={styles.adjacent} aria-label="Fabrication projects">
            {[-1, 1].map(direction => {
              const item = fabrication[(index + direction + fabrication.length) % fabrication.length];
              return (
                <a key={item.slug} href={item.href}>
                  <div className={styles.preview}>
                    <Image src={"/projects/" + item.slug + ".webp"} alt="" fill unoptimized />
                  </div>
                  <div>
                    <span>{direction < 0 ? <><ArrowLeft size={16} /> Previous project</> : <>Next project <ArrowRight size={16} /></>}</span>
                    {item.title}
                  </div>
                </a>
              );
            })}
          </nav>
          <footer className={styles.footer}>
            <a href="/#projects"><ArrowLeft size={16} /> All projects</a>
            <a href="#top">Back to top <ArrowUp size={16} /></a>
          </footer>
        </div>
      </section>
    </main>
  );
}
