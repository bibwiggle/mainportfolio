export type VisualClip =
  | { id: string; title: string; description?: string; type: "youtube"; videoId: string }
  | { id: string; title: string; type: "local"; src: string; poster: string };

export const clips = [
  { id: "fort-tryon-colonnade", type: "youtube", videoId: "28qqlMo-acU", title: "Fort Tryon Park — Colonnade Projection Mapping" },
  { id: "anime-rave", type: "youtube", videoId: "ckRolrJ5SKI", title: "Anime Rave VJ Highlights" },
  { id: "vj-3", type: "youtube", videoId: "VeDs-DxPeUk", title: "TouchDesigner Study #04" },
  { id: "vj-2", type: "youtube", videoId: "3YqU2R2awY0", title: "TouchDesigner Study #03" },
  { id: "vj-1", type: "youtube", videoId: "kThJ-WOY3SI", title: "TouchDesigner Study #02" },
  { id: "vj-4", type: "youtube", videoId: "rG-gCH8Vhus", title: "TouchDesigner Study #01" },
  { id: "vj-5", type: "youtube", videoId: "vlvMBKK9rqE", title: "Canopy of Light", description: "Tree projection mapping in Fort Tryon Park, made with TouchDesigner." },
  { id: "vj-6", type: "youtube", videoId: "Dxh-egyEjxM", title: "Spiritual Mercury — Visual Artifacts", description: "I used TouchDesigner and MediaPipe to morph the Spiritual Mercury 3D model in real time and connected the visuals to Ableton Live." },
  { id: "vj-7", type: "youtube", videoId: "v8VdSTnSmL4", title: "Ceiling Constellations", description: "A particle simulation projected onto my apartment ceiling, controlled with MediaPipe in TouchDesigner." },
  { id: "vj-8", type: "youtube", videoId: "-Kx1qlzHYl4", title: "Mercer Labs — Promo", description: "Promotional visuals made with Resolume." },
  { id: "vj-9", type: "youtube", videoId: "J2KjAoztyIA", title: "Resolume Study #01" },
  { id: "techwear-1", type: "local", src: "/mp4/v09044ce0000bu2k28rrspql4e61ee10.mp4", poster: "/mp4/v09044ce0000bu2k28rrspql4e61ee10_thumb.jpg", title: "Techwear video collaboration" },
  { id: "techwear-2", type: "local", src: "/mp4/export_1730350545125.mp4", poster: "/mp4/export_1730350545125_thumb.jpg", title: "Techwear video collaboration" },
] as const satisfies readonly VisualClip[];
