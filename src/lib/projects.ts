import { clips } from "./visual-clips";

export type Media = { title: string; description?: string } & (
  | { type: "local"; src: string }
  | { type: "youtube"; videoId: string }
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
  | { category: "visual-works" }
);

function clip(id: typeof clips[number]["id"]): Media {
  return clips.find(item => item.id === id)!;
}

const rotation = "/doki assets/rendered rotation_web.mp4";
const prototype = "/dancing-dancheong/current-prototype/prototype-1-sdr.mp4";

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
    media: [
      { type: "local", src: "/mp4/Comp_1_web2.mp4", title: "Motion study" },
      { type: "local", src: "/spirtualm assets/proof of concept_web.mp4", title: "Prototype" },
      { type: "local", src: "/spirtualm assets/led poc_web.mp4", title: "LED test" },
      clip("vj-6"),
    ],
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
    media: [
      { type: "local", src: rotation, title: "Turntable" },
      { type: "local", src: "/doki assets/Rendered video_web.mp4", title: "Visor" },
      { type: "local", src: "/doki assets/4bar_web.mp4", title: "Linkage" },
      { type: "local", src: "/doki assets/proof of concept doki helmet_web.mp4", title: "Prototype" },
    ],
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
    media: [
      { type: "local", src: prototype, title: "Prototype" },
      { type: "local", src: "/dancing-dancheong/current-prototype/prototype-2-sdr.mp4", title: "Detail" },
      { type: "local", src: "/mp4/Lottie_web.mp4", title: "Motion study" },
      { type: "youtube", videoId: "fNOX-ZMpEX0", title: "Thesis show" },
    ],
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
    concept: "Four people can play a techno track together. Each side of the instrument controls a different part, from kicks to arpeggios. I left some knobs unlabeled so people could discover them by ear.",
    process: "Turning one knob used to make the others jump. I ran a separate ground wire from each control to a common point and mapped the signals to Ableton Live.",
    media: [
      { type: "youtube", videoId: "UpqdW8SwsuE", title: "Group session" },
      { type: "youtube", videoId: "RQUgp40epTk", title: "Clip 02" },
      { type: "youtube", videoId: "FB9Jetnj4mQ", title: "Clip 03" },
    ],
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
