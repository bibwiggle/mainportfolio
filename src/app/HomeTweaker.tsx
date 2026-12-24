"use client";

import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Check, ChevronDown, Copy, RotateCcw, Settings2, X } from "lucide-react";
import { DEFAULTS, type Cfg } from "./home-settings";
import styles from "./HomeTweaker.module.css";

const tabs = ["Projects", "Model", "Layout", "Nav"] as const;
type Tab = typeof tabs[number];
type Alignment = "left" | "center" | "right";
type KeysMatching<T> = { [K in keyof Cfg]: Cfg[K] extends T ? K : never }[keyof Cfg];
type Control =
  | { key: KeysMatching<number>; label: string; min: number; max: number; step: number }
  | { key: KeysMatching<boolean>; label: string };

const groups: { tab: Tab; title: string; controls: Control[] }[] = [
  { tab: "Projects", title: "Card borders", controls: [
    { key: "FRAME_WIDTH", label: "Border thickness (px)", min: 0, max: 24, step: 1 },
    { key: "MOBILE_FRAME_WIDTH", label: "Phone thickness (px)", min: 0, max: 14, step: 1 },
    { key: "FRAME_RADIUS", label: "Corner radius (px)", min: 0, max: 40, step: 1 },
    { key: "FRAME_GAP", label: "Gap from card (px)", min: 0, max: 12, step: 1 },
    { key: "FRAME_HIGHLIGHT", label: "Edge highlights", min: 0, max: 2, step: 0.05 },
  ] },
  { tab: "Projects", title: "Glass refraction", controls: [
    { key: "FRAME_IOR", label: "Glass IOR", min: 1, max: 2.4, step: 0.01 },
    { key: "FRAME_BEND", label: "Refraction bend", min: 0, max: 0.4, step: 0.005 },
    { key: "FRAME_DISPERSION", label: "Color separation", min: 0, max: 0.25, step: 0.005 },
    { key: "FRAME_MIX", label: "Refraction mix", min: 0, max: 1, step: 0.05 },
  ] },
  { tab: "Projects", title: "Particle background", controls: [
    { key: "BACKGROUND_PARALLAX", label: "Scroll parallax", min: 0, max: 1, step: 0.01 },
    { key: "BACKGROUND_OPACITY", label: "Background opacity", min: 0, max: 1, step: 0.01 },
    { key: "BACKGROUND_BLUR", label: "Background blur (px)", min: 0, max: 6, step: 0.25 },
    { key: "BACKGROUND_DENSITY", label: "Particle density", min: 0, max: 2, step: 0.05 },
    { key: "BACKGROUND_SPEED", label: "Particle speed", min: 0, max: 5, step: 0.05 },
    { key: "BACKGROUND_SIZE", label: "Particle size (px)", min: 0.25, max: 6, step: 0.25 },
    { key: "BACKGROUND_TRAILS", label: "Trails", min: 0, max: 0.99, step: 0.01 },
  ] },
  { tab: "Model", title: "Motion", controls: [
    { key: "RIGHT_ROTATION", label: "Rotation (degrees)", min: -180, max: 180, step: 1 },
    { key: "PARALLAX_SPEED", label: "Scroll movement (1 = text)", min: 0, max: 2, step: 0.01 },
    { key: "IDLE_FPS", label: "Idle frames / sec", min: 0, max: 60, step: 1 },
    { key: "SCROLL_SPEED", label: "Scrub frames / px", min: 0, max: 2, step: 0.01 },
    { key: "SCRUB_LAG_MS", label: "Scrub lag (ms)", min: 0, max: 500, step: 10 },
  ] },
  { tab: "Model", title: "Lighting", controls: [
    { key: "MODEL_EMISSION", label: "Cylinder glow", min: 0, max: 5, step: 0.05 },
    { key: "MODEL_LIGHT_STRENGTH", label: "Reflected light", min: 0, max: 5, step: 0.05 },
    { key: "MODEL_LIGHT_REACH", label: "Light reach", min: 0.1, max: 10, step: 0.1 },
    { key: "MODEL_LIGHT_DEPTH", label: "Light depth", min: -5, max: 5, step: 0.1 },
    { key: "MODEL_LIGHT_HUE", label: "Light hue", min: 0, max: 360, step: 1 },
    { key: "MODEL_LIGHT_SATURATION", label: "Light saturation", min: 0, max: 1, step: 0.01 },
  ] },
  { tab: "Model", title: "Material", controls: [
    { key: "MODEL_REFLECTION_STRENGTH", label: "Chrome reflection", min: 0, max: 3, step: 0.05 },
    { key: "MODEL_HIGHLIGHT_SHARPNESS", label: "Highlight sharpness", min: 2, max: 80, step: 1 },
    { key: "MODEL_BAND_STRENGTH", label: "Chrome bands", min: 0, max: 3, step: 0.05 },
    { key: "MODEL_FRESNEL_STRENGTH", label: "Edge reflection", min: 0, max: 3, step: 0.05 },
  ] },
  { tab: "Model", title: "Model refraction", controls: [
    { key: "REFRACTION_ENABLED", label: "Refraction + color separation" },
    { key: "REFRACTION_INTERMESH", label: "Refract other model surfaces" },
    { key: "REFRACTION_IOR", label: "Index of refraction", min: 1, max: 2.4, step: 0.01 },
    { key: "REFRACTION_AMOUNT", label: "Refraction bend", min: 0, max: 0.3, step: 0.005 },
    { key: "REFRACTION_DISPERSION", label: "Color separation", min: 0, max: 0.25, step: 0.005 },
    { key: "REFRACTION_MIX", label: "Refraction mix", min: 0, max: 1, step: 0.05 },
    { key: "REFRACTION_LAYER_GAP", label: "Layer separation", min: 0, max: 0.01, step: 0.0001 },
  ] },
  { tab: "Model", title: "Bloom", controls: [
    { key: "BLOOM_AMOUNT", label: "Bloom amount", min: 0, max: 3, step: 0.05 },
    { key: "BLOOM_THRESHOLD", label: "Bloom threshold", min: 0, max: 0.99, step: 0.01 },
    { key: "BLOOM_SIZE", label: "Bloom size (px)", min: 0, max: 60, step: 1 },
  ] },
  { tab: "Model", title: "Quality", controls: [
    { key: "RENDER_PIXEL_RATIO", label: "Desktop pixel density (max)", min: 1, max: 2, step: 0.25 },
    { key: "REFRACTION_QUALITY", label: "Desktop refraction resolution", min: 0.25, max: 1, step: 0.05 },
    { key: "MOBILE_RENDER_PIXEL_RATIO", label: "Phone pixel density (max)", min: 1, max: 3, step: 0.25 },
    { key: "MOBILE_REFRACTION_QUALITY", label: "Phone refraction resolution", min: 0.25, max: 1, step: 0.05 },
  ] },
  { tab: "Model", title: "Meshes", controls: [
    { key: "MESH_CYLINDER_008", label: "Desktop cylinder (emitter)" },
    { key: "MOBILE_MESH_CYLINDER_008", label: "Phone cylinder (center emitter)" },
    { key: "MESH_PLANE", label: "Plane" },
    { key: "MESH_PLANE_014", label: "Plane.014" },
    { key: "MESH_PLANE_015", label: "Plane.015" },
    { key: "MESH_PLANE_016", label: "Plane.016" },
    { key: "MESH_PLANE_001", label: "Plane.001" },
    { key: "MESH_PLANE_002", label: "Plane.002" },
    { key: "MESH_PLANE_003", label: "Plane.003" },
    { key: "MESH_PLANE_017", label: "Plane.017" },
  ] },
  { tab: "Layout", title: "Desktop placement", controls: [
    { key: "ANIMATION_WIDTH_VW", label: "Desktop width (% screen)", min: 50, max: 800, step: 1 },
    { key: "ANIMATION_MAX_PX", label: "Laptop reference max width (px)", min: 600, max: 4000, step: 20 },
    { key: "ANIMATION_GAP", label: "Visible gap below bio (px)", min: -300, max: 500, step: 2 },
    { key: "MODEL_ANCHOR_X", label: "Model anchor X (%)", min: 0, max: 100, step: 0.5 },
    { key: "ANIMATION_X", label: "Desktop horizontal nudge (px)", min: -1200, max: 600, step: 1 },
    { key: "MODEL_ZOOM", label: "Desktop model crop / zoom", min: 0.5, max: 3, step: 0.05 },
  ] },
  { tab: "Layout", title: "Phone placement", controls: [
    { key: "MOBILE_ANIMATION_WIDTH_VW", label: "Phone width (% screen)", min: 50, max: 800, step: 1 },
    { key: "MOBILE_ANIMATION_MAX_PX", label: "Phone maximum width (px)", min: 600, max: 4000, step: 20 },
    { key: "MOBILE_ANIMATION_GAP", label: "Phone visible gap (px)", min: -300, max: 500, step: 2 },
    { key: "MOBILE_ANIMATION_X", label: "Phone horizontal nudge (px)", min: -1200, max: 600, step: 1 },
    { key: "MOBILE_MODEL_ZOOM", label: "Phone model crop / zoom", min: 0.5, max: 3, step: 0.05 },
  ] },
  { tab: "Layout", title: "Text & arrow", controls: [
    { key: "HERO_PT", label: "Hero Top Pad (px)", min: 0, max: 300, step: 2 },
    { key: "ARROW_X", label: "Arrow X", min: -200, max: 200, step: 1 },
    { key: "ARROW_BOTTOM", label: "Arrow Bottom", min: 0, max: 200, step: 2 },
    { key: "TEXT_WIDTH_VW", label: "Text Width", min: 5, max: 100, step: 1 },
    { key: "TEXT_MIN_PX", label: "Text minimum width (px)", min: 240, max: 900, step: 8 },
    { key: "TEXT_Y", label: "Desktop Text Y (vh)", min: -50, max: 50, step: 1 },
    { key: "MOBILE_TEXT_Y", label: "Mobile Text Y (vh)", min: -50, max: 50, step: 1 },
  ] },
  { tab: "Layout", title: "Heading & bio", controls: [
    { key: "HEADING_MIN", label: "H Min px", min: 10, max: 100, step: 1 },
    { key: "HEADING_VW", label: "H vw", min: 0, max: 20, step: 0.1 },
    { key: "HEADING_MAX", label: "H Max px", min: 20, max: 200, step: 1 },
    { key: "BIO_MIN", label: "Bio Min px", min: 8, max: 48, step: 1 },
    { key: "BIO_VW", label: "Bio vw", min: 0, max: 10, step: 0.1 },
    { key: "BIO_MAX", label: "Bio Max px", min: 12, max: 72, step: 1 },
  ] },
  { tab: "Nav", title: "Chrome", controls: [
    { key: "CHROME_REFLECTION", label: "Reflection strength", min: 0, max: 2, step: 0.05 },
    { key: "CHROME_SCALE", label: "Pattern size", min: 0.25, max: 4, step: 0.05 },
    { key: "CHROME_SPEED", label: "Movement speed", min: 0, max: 5, step: 0.05 },
    { key: "CHROME_DISTORTION", label: "Surface distortion", min: 0, max: 5, step: 0.05 },
    { key: "CHROME_SHARPNESS", label: "Reflection sharpness", min: 1, max: 64, step: 1 },
    { key: "CHROME_DARKNESS", label: "Background darkness", min: 0, max: 0.95, step: 0.01 },
  ] },
  { tab: "Nav", title: "Pixels", controls: [
    { key: "CHROME_PIXEL_SIZE", label: "Pixel size (px)", min: 1, max: 48, step: 1 },
    { key: "CHROME_PIXEL_AMOUNT", label: "Pixel amount", min: 0, max: 1, step: 0.05 },
  ] },
  { tab: "Nav", title: "Noise", controls: [
    { key: "CHROME_NOISE_AMOUNT", label: "Noise amount", min: 0, max: 2, step: 0.05 },
    { key: "CHROME_NOISE_HARMONICS", label: "Noise harmonics", min: 1, max: 6, step: 1 },
    { key: "CHROME_NOISE_PERIOD", label: "Noise period / size", min: 0.5, max: 8, step: 0.1 },
    { key: "CHROME_NOISE_ROUGHNESS", label: "Noise roughness", min: 0, max: 0.9, step: 0.05 },
    { key: "CHROME_NOISE_LACUNARITY", label: "Noise lacunarity", min: 1.2, max: 2.5, step: 0.05 },
    { key: "CHROME_NOISE_SPEED", label: "Noise evolution speed", min: 0, max: 3, step: 0.05 },
    { key: "CHROME_NOISE_SEED", label: "Noise seed", min: 0, max: 100, step: 1 },
  ] },
];

const hints: Partial<Record<keyof Cfg, string>> = {
  MODEL_ANCHOR_X: "Chooses which part of the model sits at the crop center.",
  MODEL_EMISSION: "Brightens the cylinder and the light it casts on the shapes.",
  MODEL_BAND_STRENGTH: "Lower this to see more of the cylinder reflections.",
  REFRACTION_QUALITY: "Higher quality sharpens the effect but uses more graphics power.",
  RENDER_PIXEL_RATIO: "Lower values reduce rendering work. Desktop canvases are capped at 1.5 million pixels.",
  MOBILE_RENDER_PIXEL_RATIO: "Limited by the device pixel density and a 2 million pixel canvas budget.",
  MOBILE_REFRACTION_QUALITY: "1 renders the phone reflection passes at full canvas resolution.",
  REFRACTION_LAYER_GAP: "Skips the front surface to sample a layer behind it. Higher values skip nearby layers.",
  BACKGROUND_PARALLAX: "0 fixes the background in place. At 1 it scrolls with the cards.",
  FRAME_GAP: "Leaves a strip of visible background between each card and its border.",
  MOBILE_FRAME_WIDTH: "Applies to windows up to 700 px wide.",
  FRAME_IOR: "Only affects the card borders. The sculpture has its own refraction controls.",
};

type Props = {
  cfg: Cfg;
  setCfg: Dispatch<SetStateAction<Cfg>>;
  compareLite: boolean;
  setCompareLite: (value: boolean) => void;
  textAlign: Alignment;
  setTextAlign: (value: Alignment) => void;
  settingsExport: string;
  windowWidth: number;
};

export function HomeTweaker({ cfg, setCfg, windowWidth, settingsExport, compareLite, setCompareLite, textAlign, setTextAlign }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("Projects");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);
  const exportRef = useRef<HTMLTextAreaElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const query = search.trim().toLowerCase();
  const matches = (text: string) => text.toLowerCase().includes(query);
  const visible = groups.flatMap(group => {
    if (!query && tab !== group.tab) return [];
    const extras = group.title === "Meshes" ? "compare model" : group.title === "Text & arrow" ? "alignment" : "";
    const controls = matches(group.tab + " " + group.title + " " + extras)
      ? group.controls
      : group.controls.filter(c => matches(c.label + " " + c.key));
    return controls.length ? [{ ...group, controls }] : [];
  });

  function resetTab() {
    const reset = Object.fromEntries(groups.filter(g => g.tab === tab)
      .flatMap(g => g.controls.map(({ key }) => [key, DEFAULTS[key]])));
    setCfg(current => ({ ...current, ...reset }));
    if (tab === "Layout") setTextAlign("center");
    if (tab === "Model") setCompareLite(false);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(settingsExport);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      const target = exportRef.current;
      if (!target) return;
      target.closest("details")!.open = true;
      target.focus();
      target.select();
    }
  }

  if (!open) return (
    <button data-tweaker className={styles.trigger} onClick={() => setOpen(true)}>
      <Settings2 size={14} /> Show tweaker
    </button>
  );

  return (
    <aside data-tweaker aria-label="Homepage tweaker" className={styles.panel}
      onKeyDown={event => {
        if (event.key !== "Escape") return;
        if (search) setSearch("");
        else setOpen(false);
      }}>
      <header>
        <Settings2 size={16} /> Tweaker <span>{windowWidth} px</span>
        <button aria-label="Hide tweaker" onClick={() => setOpen(false)}><X size={18} /></button>
      </header>
      <nav aria-label="Tweaker sections">
        {tabs.map(name => (
          <button key={name} aria-pressed={!query && name === tab}
            onClick={() => { setTab(name); setSearch(""); controlsRef.current?.scrollTo(0, 0); }}>
            {name}
          </button>
        ))}
      </nav>
      <input type="search" placeholder="Search all controls" value={search} aria-label="Search all controls"
        onChange={e => { setSearch(e.target.value); controlsRef.current?.scrollTo(0, 0); }} />
      <div className={styles.controls} ref={controlsRef}>
        {!visible.length && <p>No matching controls</p>}
        {visible.map(({ tab: section, title, controls }, i) => (
          <details key={title + Boolean(query)} open={!!query || i === 0 || title === "Particle background"}>
            <summary>{query && section + " / "}{title}<ChevronDown size={14} /></summary>
            {title === "Meshes" && <label className={styles.toggle}>
              <input type="checkbox" checked={compareLite} onChange={e => setCompareLite(e.target.checked)} />
              Compare 1.49 MB model
            </label>}
            {title === "Text & arrow" && <div className={styles.align}>
              {(["left", "center", "right"] as const).map(a => (
                <button key={a} aria-pressed={textAlign === a} onClick={() => setTextAlign(a)}>{a}</button>
              ))}
            </div>}
            {controls.map(control => {
              const { key, label } = control;
              if (!("min" in control)) return (
                <label key={key} className={styles.toggle}>
                  <input type="checkbox" checked={cfg[control.key]}
                    onChange={e => setCfg({ ...cfg, [key]: e.target.checked })} />{label}
                </label>
              );
              const { min, max, step } = control;
              const value = cfg[control.key];
              const set = (n: number) => {
                if (Number.isFinite(n)) setCfg({ ...cfg, [key]: Math.min(max, Math.max(min, n)) });
              };
              return <div key={key} className={styles.slider}>
                <label htmlFor={key}>{label}</label>
                <input type="number" aria-label={label + " value"} min={min} max={max} step={step} value={value}
                  onChange={e => set(e.target.valueAsNumber)} />
                <input id={key} type="range" min={min} max={max} step={step} value={value}
                  onChange={e => set(e.target.valueAsNumber)} />
                {hints[key] && <p>{hints[key]}</p>}
              </div>;
            })}
          </details>
        ))}
        <details>
          <summary>Settings to share<ChevronDown size={14} /></summary>
          <p>Copy your settings into chat to save them as the defaults.</p>
          <textarea ref={exportRef} readOnly value={settingsExport} aria-label="Settings to share in chat" />
          <button onClick={() => { setCfg(DEFAULTS); setCompareLite(false); setTextAlign("center"); }}>Reset all settings</button>
        </details>
      </div>
      <footer>
        {!query && <button onClick={resetTab}><RotateCcw size={13} /> Reset {tab}</button>}
        <button onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy settings"}</button>
      </footer>
    </aside>
  );
}
