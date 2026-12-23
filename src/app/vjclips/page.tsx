"use client";

import { AnimatedHeader } from "@/components/AnimatedHeader";
import VideoPlayer from "@/components/VideoPlayer";
import LocalVideoPlayer from "@/components/LocalVideoPlayer";

import { clips as visualClips, type VisualClip } from "@/lib/visual-clips";

const clips: readonly VisualClip[] = visualClips;
const TITLE = "Visual Works";
const SUBTITLE = "Video work spanning live visual performance, editing, and original footage. Made with Resolume, TouchDesigner, Blender, and Adobe suite.";

const SKILLS = ["TouchDesigner", "Blender", "Resolume", "Projection Mapping", "Video Editing", "Camera Work"];

const navLinks = [
  { href: "/", label: "Home", colorClass: "text-white" },
  { href: "/fabrication", label: "Fabrication", colorClass: "text-white" },
  { href: "/vjclips", label: "Visual Works", colorClass: "text-white" },
  { href: "/contact", label: "Contact", colorClass: "text-white" },
];

export default function VJClips() {
  return (
    <div className="bg-black text-white min-h-screen">
      <AnimatedHeader navLinks={navLinks} />

      <section className="pt-32 pb-12 px-8">
        <h1 className="text-5xl font-bold tracking-tight mb-6">{TITLE}</h1>
        <p className="text-white/50 text-lg leading-relaxed max-w-2xl">{SUBTITLE}</p>
        <div className="mt-8 space-y-3">
          <h2 className="text-xs uppercase tracking-widest text-white/40">Tools &amp; Tech</h2>
          <div className="flex flex-wrap gap-3">
            {SKILLS.map((skill) => (
              <span key={skill} className="px-4 py-2 border border-white/20 rounded-full text-sm text-white/80">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="px-8 pb-16" aria-label="Visual work collections">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 items-start">
          {clips.map((clip) => (
            <article key={clip.id}>
              <div className="overflow-hidden rounded-lg bg-white/5" style={{ aspectRatio: "9 / 16" }}>
                {clip.type === "youtube"
                  ? <VideoPlayer videoId={clip.videoId} />
                  : <LocalVideoPlayer src={clip.src} poster={clip.poster} />}
              </div>
              <h2 className="mt-2 text-base font-medium">{clip.title}</h2>
              {clip.type === "youtube" && clip.description && (
                <p className="mt-1 text-sm leading-relaxed text-white/50">{clip.description}</p>
              )}
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
