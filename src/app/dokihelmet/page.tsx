"use client";
import { AnimatedHeader } from "@/components/AnimatedHeader";
import VideoPlayer from "@/components/VideoPlayer";
import { LightboxImage } from "@/components/LightboxImage";
import { LightboxVideo } from "@/components/LightboxVideo";

// ─── EDIT THESE ───────────────────────────────────────────────────────────────
const TITLE    = "Doki Helmet";
const SUBTITLE = "A fully mechanical helmet built around the Dokkaebi of Korean folklore, filtered through the design language of Iron Man, Power Rangers, and Titanfall.";

const CONCEPT = `The Dokkaebi is a mischievous, powerful figure from Korean folk tradition. This helmet takes that creature and runs it through the visual logic of Titanfall, Iron Man, and Power Rangers Dino Thunder, three franchises that defined what it means for armor to feel alive.

The visor follows the Power Rangers approach of using the creature's mouth as the primary lens, making the face of the Dokkaebi the literal window to the wearer's own. The mechanical movements reference Iron Man's layered panel articulation and Titanfall's visor-lift. At the center is a four-bar linkage system that drives the cheek panels outward in a controlled arc, chosen as much for the drama it creates in motion as for what it does mechanically.`;

const SKILLS: string[] = [
  "Fusion 360",
  "3D Printing",
  "Mechanical Design",
  "Fabrication",
  "Arduino",
  "Electronics & Wiring",
];

const LOCAL_VIDEOS: { src: string; label?: string }[] = [
  { src: "/doki assets/rendered rotation_web.mp4" },
  { src: "/doki assets/Rendered video_web.mp4" },
];

const PROOF_OF_CONCEPT = { src: "/doki assets/proof of concept doki helmet_web.mp4", label: "Proof of concept, 3D-printed lower half" };

const CONCEPT_MEDIA: { src: string; label?: string; type: "video" | "image" }[] = [
  { src: "/doki assets/4bar_web.mp4", label: "Four-bar linkage — cheek opening and closing mechanism", type: "video" },
  { src: "/doki assets/Bevel gear.png", label: "Bevel gear, chin open/close mechanism", type: "image" },
];

const YOUTUBE_VIDEOS: string[] = [];
// ─────────────────────────────────────────────────────────────────────────────

const navLinks = [
  { href: "/",          label: "Home",     colorClass: "text-white" },
  { href: "/fabrication", label: "Fabrication", colorClass: "text-white" },
  { href: "/vjclips", label: "Visual Works", colorClass: "text-white" },
  { href: "/contact",   label: "Contact",  colorClass: "text-white" },
];

export default function DokiHelmet() {
  return (
    <div className="bg-black text-white min-h-screen">
      <AnimatedHeader navLinks={navLinks} />

      <section className="pt-32 pb-16 px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">

        {/* LEFT: title, subtitle, concept, tools, 4bar + bevel gear */}
        <div>
          <h1 className="text-5xl font-bold tracking-tight mb-2">{TITLE}</h1>
          <p className="text-white/30 text-lg mb-2">도깨비</p>
          <p className="mb-6 text-xs uppercase tracking-widest text-white/40"><time dateTime="2025-10">October 2025</time></p>

          {SUBTITLE && <p className="text-white/50 text-lg leading-relaxed">{SUBTITLE}</p>}

          {CONCEPT && (
            <div className="mt-8 space-y-4">
              <h2 className="text-xs uppercase tracking-widest text-white/40">Concept</h2>
              {CONCEPT.split("\n\n").map((p, i) => (
                <p key={i} className="text-white/60 text-sm leading-relaxed">{p}</p>
              ))}
            </div>
          )}

          <div className="mt-8 space-y-3">
            <h2 className="text-xs uppercase tracking-widest text-white/40">Tools & Tech</h2>
            <div className="flex flex-wrap gap-3">
              {SKILLS.map((s) => (
                <span key={s} className="px-4 py-2 border border-white/20 rounded-full text-sm text-white/80">{s}</span>
              ))}
            </div>
          </div>

          {/* 4bar video + bevel gear image side by side */}
          <div className="mt-8 flex gap-4">
            {CONCEPT_MEDIA.map(({ src, label, type }) => (
              <div key={src} style={{ width: "48%" }}>
                {type === "video" ? (
                  <LightboxVideo src={src} className="w-full rounded-lg" />
                ) : (
                  <LightboxImage
                    src={src}
                    alt={label ?? ""}
                    className="w-full rounded-lg"
                    style={{ aspectRatio: "1424 / 1552" }}
                  />
                )}
                {label && <p className="mt-2 text-xs text-white/30 uppercase tracking-widest">{label}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: renders + proof of concept below */}
        <div>
          <div style={{ display: "flex", gap: 0 }}>
            {LOCAL_VIDEOS.map(({ src, label }) => (
              <div key={src} style={{ width: `${100 / LOCAL_VIDEOS.length}%`, flexShrink: 0 }}>
                <LightboxVideo
                  src={src}
                  className=""
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  wrapperStyle={{ width: "100%", aspectRatio: "0.71", overflow: "hidden", borderRadius: 8 }}
                />
                {label && <p className="mt-2 text-xs text-white/30 uppercase tracking-widest">{label}</p>}
              </div>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <div style={{ width: "60%" }}>
              <LightboxVideo src={PROOF_OF_CONCEPT.src} className="w-full rounded-lg" />
              {PROOF_OF_CONCEPT.label && (
                <p className="mt-2 text-xs text-white/30 uppercase tracking-widest text-center">{PROOF_OF_CONCEPT.label}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {YOUTUBE_VIDEOS.map((id) => (
        <section key={id} className="w-full aspect-video">
          <VideoPlayer videoId={id} />
        </section>
      ))}
    </div>
  );
}
