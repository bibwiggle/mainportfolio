"use client";
import { AnimatedHeader } from "@/components/AnimatedHeader";
import VideoPlayer from "@/components/VideoPlayer";
import LocalVideoPlayer from "@/components/LocalVideoPlayer";
import { LightboxImage } from "@/components/LightboxImage";
import { LightboxVideo } from "@/components/LightboxVideo";

const TITLE    = "Dancing Dancheong";
const SUBTITLE = "A kinetic sculpture that reinterprets traditional Korean decorative painting through motion and contemporary technology.";

const SECTIONS = [
  {
    label: "Concept",
    body: `Dancing Dancheong reinterprets traditional Korean decorative painting through motion and contemporary technology. Inspired by the structured patterns of dancheong found across historic Korean architecture, the work translates these historically static designs into a dynamic, multi-axis mechanical form. By animating cultural ornamentation through robotics and digital fabrication, the piece explores how traditional visual languages can evolve and exist within contemporary technological systems.`,
  },
  {
    label: "Proof of Concept — December 2023",
    body: `The December 2023 prototype established the motion at a small scale and became my most mechanically successful version at the time. Its flat, unfinished petals proved the mechanism but left the sculptural form and surface finish unresolved.`,
  },
  {
    label: "Thesis Exhibition — May 2024",
    body: `For my thesis show, I scaled up the mechanism and developed a reflective finish for the petals. Balancing fabrication and finishing left little time to test the larger build. Although the mechanism moved, it needed more torque, and the rushed finish fell short of the mirror-like surface I had envisioned.\n\nThat experience changed how I approach the project: the mechanism needs to be tested at its intended scale, and the finish needs its own time and process. I've since learned to use cutting compound to achieve the mirror-like polish I'm aiming for in the current version.`,
  },
];

const SKILLS: string[] = [
  "Arduino Pro Micro",
  "Electronics & Wiring",
  "Stepper Motors & Drivers",
  "Fusion 360",
  "3D Printing",
  "Spray Paint & Top Coat",
];

const PROTOTYPE_VIDEOS = [
  { src: "/dancing-dancheong/current-prototype/prototype-1-sdr.mp4", poster: "/dancing-dancheong/current-prototype/prototype-1-poster.jpg", label: "Dancing Dancheong current prototype, video 1", aspect: 958 / 1080 },
  { src: "/dancing-dancheong/current-prototype/prototype-2-sdr.mp4", poster: "/dancing-dancheong/current-prototype/prototype-2-poster.jpg", label: "Dancing Dancheong current prototype, video 2", aspect: 608 / 1080 },
];

const navLinks = [
  { href: "/",          label: "Home",     colorClass: "text-white" },
  { href: "/fabrication", label: "Fabrication", colorClass: "text-white" },
  { href: "/vjclips", label: "Visual Works", colorClass: "text-white" },
  { href: "/contact",   label: "Contact",  colorClass: "text-white" },
];

export default function DancingDancheong() {
  return (
    <div className="bg-black text-white min-h-screen">
      <AnimatedHeader navLinks={navLinks} />

      <section className="pt-32 pb-16 px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

        {/* LEFT */}
        <div>
          <h1 className="text-5xl font-bold tracking-tight mb-2">{TITLE}</h1>
          <p className="text-white/30 text-lg mb-6">단청</p>

          <p className="text-white/50 text-lg leading-relaxed">{SUBTITLE}</p>

          {SECTIONS.map(({ label, body }) => (
            <div key={label} className="mt-8 space-y-4">
              <h2 className="text-xs uppercase tracking-widest text-white/40">{label}</h2>
              {body.split("\n\n").map((p, i) => (
                <p key={i} className="text-white/60 text-sm leading-relaxed">{p}</p>
              ))}
            </div>
          ))}

          <div className="mt-8 space-y-3">
            <h2 className="text-xs uppercase tracking-widest text-white/40">Tools & Tech</h2>
            <div className="flex flex-wrap gap-3">
              {SKILLS.map((s) => (
                <span key={s} className="px-4 py-2 border border-white/20 rounded-full text-sm text-white/80">{s}</span>
              ))}
            </div>
          </div>

          {/* Mobile-only: render animation first after text */}
          <LightboxVideo src="/mp4/Lottie_web.mp4" className="w-full rounded-lg" wrapperClassName="mt-8 lg:hidden" />

        </div>

        {/* RIGHT — design render */}
        <div className="space-y-4">
          <LightboxVideo src="/mp4/Lottie_web.mp4" className="w-full rounded-lg" wrapperClassName="hidden lg:block" />
        </div>
      </section>

      <section className="px-8 pb-16" aria-label="Earlier prototypes">
        <div className="grid max-w-5xl grid-cols-1 items-start gap-10 lg:grid-cols-2">
          <div>
            <h2 className="pb-4 text-xs uppercase tracking-widest text-white/40">Proof of Concept · December 2023</h2>
            <div className="grid grid-cols-2 items-start gap-4">
              <div className="overflow-hidden rounded-lg" style={{ aspectRatio: "17 / 30" }}>
                <VideoPlayer videoId="kZeOEtuZLTU" label="December 2023 proof-of-concept footage" />
              </div>
              <LightboxImage
                src="/assets/DDthumb2.png"
                alt="CAD model of the December 2023 proof of concept"
                className="w-full rounded-lg bg-black"
                imageClassName="object-contain"
                style={{ aspectRatio: "1378 / 1171" }}
              />
            </div>
          </div>
          <div>
            <h2 className="pb-4 text-xs uppercase tracking-widest text-white/40">Thesis Exhibition · May 2024</h2>
            <div className="grid grid-cols-2 items-start gap-4">
              <div className="overflow-hidden rounded-lg" style={{ aspectRatio: "17 / 30" }}>
                <VideoPlayer videoId="fNOX-ZMpEX0" label="Partially assembled 2024 thesis mechanism in motion" />
              </div>
              <LightboxImage
                src="/assets/chrome.jpg"
                alt="Finished Dancing Dancheong thesis show sculpture with reflective petals"
                className="w-full rounded-lg bg-black"
                imageClassName="object-contain"
                style={{ aspectRatio: "4 / 3" }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="px-8 pb-20" aria-labelledby="current-prototype">
        <h2 id="current-prototype" className="pb-6 text-2xl font-bold tracking-tight sm:text-3xl">Current Prototype (2026)</h2>
        <div className="grid max-w-5xl grid-cols-3 items-start gap-2 sm:gap-6">
          {PROTOTYPE_VIDEOS.map(({ src, poster, label, aspect }) => (
            <figure key={src}>
              <div className="overflow-hidden rounded-lg bg-black" style={{ aspectRatio: aspect }}>
                <LocalVideoPlayer src={src} poster={poster} label={label} muted />
              </div>
            </figure>
          ))}
          <figure>
            <LightboxImage
              src="/dancing-dancheong/current-prototype/gearbox.webp"
              alt="Gearbox housing of the current Dancing Dancheong prototype"
              className="w-full rounded-lg bg-black"
              imageClassName="object-contain"
              style={{ aspectRatio: "3 / 4" }}
            />
          </figure>
        </div>
      </section>

    </div>
  );
}
