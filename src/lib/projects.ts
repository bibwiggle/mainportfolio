import { clips } from "./visual-clips";

export type Media = { title: string; description?: string } & (
  | { type: "local"; src: string; poster: string }
  | { type: "youtube"; videoId: string }
  | { type: "image"; src: string; alt: string }
);

type BaseProject = {
  slug: string;
  title: string;
  discipline: string;
  preview?: boolean;
  media: Media[];
};

export type Project = BaseProject & (
  | { category: "fabrication"; href: string; concept: string; process: string }
  | { category: "fabrication"; discipline: "Cosplay" }
  | { category: "visual-works" }
);

function clip(id: typeof clips[number]["id"]): Media {
  return clips.find(item => item.id === id)!;
}

const rotation = "/doki assets/rendered rotation_web.mp4";
const prototype = "/dancing-dancheong/current-prototype/prototype-1-sdr.mp4";

export const mercuryMedia = {
  motion: { type: "local", src: "/mp4/Comp_1_web2.mp4", poster: "/projects/thumbs/mercury-motion.webp", title: "Motion study" },
  prototype: { type: "local", src: "/spirtualm assets/proof of concept_web.mp4", poster: "/projects/thumbs/mercury-prototype.webp", title: "Prototype" },
  assembly: { type: "image", src: "/spirtualm assets/sm gear design.png", title: "Gear assembly", alt: "CAD model of the drive assembly for the sculpture" },
  gear: { type: "image", src: "/spirtualm assets/Hubless gear.png", title: "Hubless gear", alt: "Ring gear with an open center for the fixed spine" },
  mount: { type: "image", src: "/spirtualm assets/hubless gear mount.png", title: "Gear mount", alt: "Mount that guides the rotating ring around the spine" },
  led: { type: "local", src: "/spirtualm assets/led poc_web.mp4", poster: "/projects/thumbs/mercury-led.webp", title: "LED test" },
  digital: { type: "youtube", videoId: "pAUZBQt2tmk", title: "TouchDesigner morph study" },
  visuals: clip("vj-6"),
} satisfies Record<string, Media>;

export const helmetMedia = {
  turntable: { type: "local", src: rotation, poster: "/projects/thumbs/helmet-turntable.webp", title: "Turntable" },
  visor: { type: "local", src: "/doki assets/Rendered video_web.mp4", poster: "/projects/thumbs/helmet-visor.webp", title: "Visor" },
  linkage: { type: "local", src: "/doki assets/4bar_web.mp4", poster: "/projects/thumbs/helmet-linkage.webp", title: "Four-bar linkage" },
  gear: { type: "image", src: "/doki assets/Bevel gear.png", title: "Chin mechanism", alt: "Bevel gear that opens and closes the helmet’s chin" },
  prototype: { type: "local", src: "/doki assets/proof of concept doki helmet_web.mp4", poster: "/projects/thumbs/helmet-prototype.webp", title: "Printed prototype" },
  cad: { type: "image", src: "/doki assets/DokiThumb.png", title: "Helmet assembly", alt: "Color-coded CAD model of the Doki Helmet with the cheek panels and chin closed" },
} satisfies Record<string, Media>;

export const dancheongMedia = {
  prototype: { type: "local", src: prototype, poster: "/dancing-dancheong/current-prototype/prototype-1-poster.jpg", title: "Current prototype" },
  exhibition: { type: "image", src: "/assets/chrome.jpg", title: "Thesis exhibition", alt: "Dancing Dancheong with its reflective petals at the thesis exhibition" },
  petals: { type: "local", src: "/dancing-dancheong/current-prototype/prototype-2-sdr.mp4", poster: "/dancing-dancheong/current-prototype/prototype-2-poster.jpg", title: "Petal movement" },
  gearbox: { type: "image", src: "/dancing-dancheong/current-prototype/gearbox.webp", title: "Gearbox", alt: "Gearbox housing on the current prototype" },
  motion: { type: "local", src: "/mp4/Lottie_web.mp4", poster: "/projects/thumbs/dancheong-motion.webp", title: "Motion study" },
  cad: { type: "image", src: "/assets/DDthumb2.png", title: "First CAD model", alt: "CAD model of the December 2023 proof of concept" },
  first: { type: "youtube", videoId: "kZeOEtuZLTU", title: "First prototype" },
  mechanism: { type: "youtube", videoId: "fNOX-ZMpEX0", title: "Exhibition mechanism" },
} satisfies Record<string, Media>;

export const beatBowlMedia = {
  session: { type: "youtube", videoId: "UpqdW8SwsuE", title: "Group session" },
  players: { type: "image", src: "/assets/DownscaleBB.jpg", title: "Four players", alt: "Four players adjusting controls on opposite sides of Beat Bowl" },
  live: { type: "youtube", videoId: "RQUgp40epTk", title: "Playing with projected visuals" },
  test: { type: "youtube", videoId: "FB9Jetnj4mQ", title: "Testing the controls" },
} satisfies Record<string, Media>;

// The original Fabrication page and the homepage share these video-only builds.
export const cosplayProjects = [
  {
    slug: "katakuri",
    title: "Katakuri",
    discipline: "Cosplay",
    category: "fabrication",
    media: [{
      type: "youtube", videoId: "CrrJMFowXlE", title: "Katakuri Cosplay",
      description: "I made this costume for a friend, including a shorter version of Katakuri’s spear.",
    }],
  },
  {
    slug: "deathstroke",
    title: "Deathstroke",
    discipline: "Cosplay",
    category: "fabrication",
    media: [{
      type: "youtube", videoId: "7FKx8tjO4V4", title: "Deathstroke Cosplay",
      description: "I made this Deathstroke costume for Comic Con 2025.",
    }],
  },
] satisfies Project[];

export const projects: Project[] = [
  {
    slug: "spiritual-mercury",
    title: "Spiritual Mercury",
    discipline: "Kinetic sculpture",
    category: "fabrication",
    href: "/spiritualmercury",
    preview: true,
    concept: "I wanted to make an energy artifact from the future that already felt ancient. As the mirrored forms turn, their reflections slip over one another like liquid metal.",
    process: "A stepper motor drives a hubless ring around a fixed spine. I salvaged the metal bar for that spine from an old bed frame.",
    media: Object.values(mercuryMedia),
  },
  {
    slug: "doki-helmet",
    title: "Doki Helmet",
    discipline: "Mechanical headwear",
    category: "fabrication",
    href: "/dokihelmet",
    preview: true,
    concept: "The face comes from the Dokkaebi, a mischievous figure in Korean folklore. The wearer looks out through its mouth.",
    process: "I used a four-bar linkage to sweep the cheek panels outward and a bevel gear to open the chin. I printed the lower half to test how those movements fit together.",
    media: Object.values(helmetMedia),
  },
  {
    slug: "fort-tryon",
    title: "Fort Tryon Projection",
    discipline: "Projection mapping",
    category: "visual-works",
    media: [clip("fort-tryon-colonnade")],
  },
  {
    slug: "dancing-dancheong",
    title: "Dancing Dancheong",
    discipline: "Kinetic sculpture",
    category: "fabrication",
    href: "/dancingdancheong",
    preview: true,
    concept: "Dancheong is the decorative painting found on traditional Korean buildings. I took its repeating patterns and built a flower whose petals move on several axes.",
    process: "My first prototype moved smoothly. At exhibition scale, the heavier petals needed more torque. I’ve been testing the mechanism at full size and refining the mirror finish.",
    media: Object.values(dancheongMedia),
  },
  {
    slug: "anime-rave",
    title: "Anime Rave",
    discipline: "Live VJ set",
    category: "visual-works",
    media: [clip("anime-rave")],
  },
  {
    slug: "beat-bowl",
    title: "Beat Bowl",
    discipline: "MIDI instrument",
    category: "fabrication",
    href: "/beatbowl",
    preview: true,
    concept: "Four people can play a techno track together. Each side of the instrument controls a different part, from kicks to arpeggios. I left some knobs unlabeled so people could discover them by ear.",
    process: "Turning one knob used to make the others jump. I ran a separate ground wire from each control to a common point and mapped the signals to Ableton Live.",
    media: Object.values(beatBowlMedia),
  },
  {
    slug: "touchdesigner",
    title: "TouchDesigner Studies",
    discipline: "Generative visuals",
    category: "visual-works",
    preview: true,
    media: [clip("vj-3"), clip("vj-2"), clip("vj-1"), clip("vj-4"), clip("vj-6")],
  },
  {
    slug: "canopy-of-light",
    title: "Canopy of Light",
    discipline: "Projection mapping",
    category: "visual-works",
    media: [clip("vj-5")],
  },
  {
    slug: "mercer-labs",
    title: "Mercer Labs",
    discipline: "Promotional visuals",
    category: "visual-works",
    media: [clip("vj-8")],
  },
  {
    slug: "ceiling-constellations",
    title: "Ceiling Constellations",
    discipline: "Interactive projection",
    category: "visual-works",
    media: [clip("vj-7")],
  },
  ...cosplayProjects,
  {
    slug: "techwear",
    title: "Techwear Films",
    discipline: "Fashion film",
    category: "visual-works",
    preview: true,
    media: [{ ...clip("techwear-2"), title: "Film 01" }, { ...clip("techwear-1"), title: "Film 02" }],
  },
  {
    slug: "resolume",
    title: "Resolume Study #01",
    discipline: "Live visuals",
    category: "visual-works",
    media: [clip("vj-9")],
  },
];
