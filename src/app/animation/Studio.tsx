"use client";

import { ArrowLeft, Check, ChevronDown, Copy, Maximize, MoveHorizontal, Pause, Play, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { LampCanvas } from "@/components/LampCanvas";
import { lampMaterialProps } from "@/lib/lamp-settings";
import { compositions, defaults, framing, materials, motion, sliders, type Settings, type Slider } from "./presets";
import styles from "./Studio.module.css";

const keys = <T extends object>(obj: T) => Object.keys(obj) as Array<keyof T>;
const looks = keys(materials);
const sections = keys(sliders);
const visibleParts = { Cylinder008: false };
const amberTint = "sepia(.95) saturate(3.6) hue-rotate(-14deg)";

function Parameter({ control, value, change }: { control: Slider; value: number; change: (value: number) => void }) {
  const { key, label, min, max, step, unit } = control;
  const [draft, setDraft] = useState<string>();
  return (
    <div className={styles.control}>
      <label htmlFor={key}>{label}</label>
      <div className={styles.value}>
        <input type="number" aria-label={label + " value"} min={min} max={max} step={step} value={draft ?? value}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter") event.currentTarget.blur();
            if (event.key === "Escape") { event.currentTarget.value = String(value); event.currentTarget.blur(); }
          }}
          onBlur={event => {
            const next = event.currentTarget.valueAsNumber;
            if (Number.isFinite(next)) change(Math.min(max, Math.max(min, next)));
            setDraft(undefined);
          }} />
        {unit}
      </div>
      <input id={key} type="range" min={min} max={max} step={step} value={value}
        style={{ "--fill": (value - min) * 100 / (max - min) + "%" } as CSSProperties}
        onChange={event => change(event.target.valueAsNumber)} />
    </div>
  );
}

export default function AnimationStudio() {
  const [settings, setSettings] = useState(defaults);
  const [look, setLook] = useState<keyof typeof materials>("Mercury");
  const edits = useRef<Partial<Record<keyof typeof materials, Partial<Settings>>>>({});
  const [section, setSection] = useState<keyof typeof sliders>("Material");
  const [clean, setClean] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [manualCopy, setManualCopy] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [viewport, setViewport] = useState({ width: 0, height: 0, mobile: false });
  const lastSpeed = useRef(motion.IDLE_FPS);
  const copyRef = useRef<HTMLTextAreaElement>(null);
  const cleanButton = useRef<HTMLButtonElement>(null);
  const edited = keys(materials[look]).some(key => settings[key] !== materials[look][key]);
  const update = (patch: Partial<Settings>) => setSettings(current => ({ ...current, ...patch }));

  function selectLook(name: keyof typeof materials) {
    if (name === look) return;
    edits.current[look] = Object.fromEntries(keys(materials[look]).map(key => [key, settings[key]]));
    setLook(name);
    update(edits.current[name] ?? materials[name]);
  }

  useEffect(() => {
    const resize = () => setViewport({
      width: window.innerWidth, height: window.innerHeight,
      mobile: window.innerWidth <= 640 || matchMedia("(pointer: coarse)").matches,
    });
    resize();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setSettings(current => ({ ...current, IDLE_FPS: 0 }));
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setClean(false);
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.target instanceof HTMLTextAreaElement) return;
      if (event.key.toLowerCase() === "h") setClean(value => !value);
    };
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", keydown);
    };
  }, []);

  function resetSection() {
    const initial = { Material: materials[look], Frame: framing, Motion: motion };
    update(initial[section]);
  }

  const settingsExport = JSON.stringify({
    page: "Refraction studio", preset: look, interaction: "pointer momentum",
    tint: look === "Amber" ? amberTint : undefined, meshVisibility: visibleParts,
    rendering: "glb-compact", settings,
  }, null, 2);
  async function copy() {
    try {
      await navigator.clipboard.writeText(settingsExport);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setManualCopy(true);
      requestAnimationFrame(() => copyRef.current?.select());
    }
  }

  const { width, height, mobile } = viewport;
  const heading = (
    <header className={styles.heading}>
      <a href="/spiritualmercury#refraction"><ArrowLeft size={16} /> Spiritual Mercury</a>
      <h1>Refraction studio</h1>
    </header>
  );
  if (status === "unavailable") {
    return (
      <main className={styles.studio}>
        <style jsx global>{`nextjs-portal { display: none; }`}</style>
        <Image src="/projects/mercury-refraction.webp" alt="Spiritual Mercury in refracted light"
          fill unoptimized style={{ objectFit: "cover" }} />
        {heading}
        <div className={styles.still}>
          <span role="status">Still view · 3D unavailable</span>
          <button onClick={() => { setClean(false); setStatus("loading"); }}><RotateCcw size={15} /> Retry 3D</button>
        </div>
      </main>
    );
  }
  return (
    <main className={styles.studio} data-clean={clean} data-collapsed={collapsed}>
      <style jsx global>{`nextjs-portal { display: none; }`}</style>
      <div className={styles.canvas} style={{
        "--bloom": settings.BLOOM_AMOUNT > 0 ? `drop-shadow(0 0 ${settings.BLOOM_SIZE}px rgba(195,185,255,${Math.min(0.8, settings.BLOOM_AMOUNT * 0.45)}))` : undefined,
        "--tint": look === "Amber" ? amberTint : undefined,
      } as CSSProperties}>
        {width > 0 && (
          <LampCanvas
            hero fixedFraming interaction="pointer" variant="compact"
            mobile={mobile} desktopPixelRatio={1.25} mobilePixelRatio={2.75}
            meshVisibility={visibleParts} filterHighlights
            onModelStatus={setStatus}
            rotation={settings.ROTATION_Z} rotationX={settings.ROTATION_X} rotationY={settings.ROTATION_Y}
            zoom={settings.SIZE / 100} anchorX={50}
            offsetX={width * settings.POSITION_X / 100} offsetY={height * settings.POSITION_Y / 100}
            idleFps={settings.IDLE_FPS} scrubLagMs={90}
            pointerStrength={settings.POINTER_STRENGTH} pointerDrag={settings.POINTER_DRAG}
            {...lampMaterialProps(settings)}
          />
        )}
      </div>
      {status === "loading" && <p role="status" className={styles.status}>Loading sculpture…</p>}
      {clean ? (
        <button className={styles.restore} aria-label="Show controls" onClick={() => {
          setClean(false);
          requestAnimationFrame(() => cleanButton.current?.focus());
        }}>Show controls</button>
      ) : (
        <>
          {heading}
          <div className={styles.actions}>
            <button aria-label={settings.IDLE_FPS ? "Pause idle motion" : "Resume idle motion"}
              title={settings.IDLE_FPS ? "Pause idle motion" : "Resume idle motion"}
              onClick={() => {
                if (settings.IDLE_FPS) lastSpeed.current = settings.IDLE_FPS;
                update({ IDLE_FPS: settings.IDLE_FPS ? 0 : lastSpeed.current });
              }}>
              {settings.IDLE_FPS ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            </button>
            <button ref={cleanButton} onClick={() => setClean(true)} aria-keyshortcuts="h" title="H or Esc to restore controls">
              <Maximize size={16} /> Clean view <kbd>H</kbd>
            </button>
          </div>
          <div className={styles.caption}>
            <div><span>{String(looks.indexOf(look) + 1).padStart(2, "0")} / {String(looks.length).padStart(2, "0")}</span> {look}{edited && " · Edited"}</div>
            <p><MoveHorizontal size={17} /> Swipe to spin</p>
          </div>
          <aside className={styles.panel} aria-label="Sculpture controls">
            <div className={styles.panelHeader}>
              <button aria-controls="studio-controls" aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
                <SlidersHorizontal size={16} /> {collapsed ? "Show controls" : "Controls"} <ChevronDown size={17} />
              </button>
              <button onClick={copy} aria-label="Copy settings" title="Copy settings">
                {copied ? <Check size={15} /> : <Copy size={15} />} <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            {manualCopy && <textarea ref={copyRef} readOnly aria-label="Copy settings manually" value={settingsExport}
              onBlur={() => setManualCopy(false)} />}
            <div id="studio-controls" hidden={collapsed} className={styles.body}>
              <div className={styles.tabs} role="group" aria-label="Choose controls">
                {sections.map(name => <button key={name} aria-pressed={name === section} onClick={() => setSection(name)}>{name}</button>)}
              </div>
              <div className={styles.scroll} key={section}>
                {section === "Material" && (
                  <div className={styles.looks} role="group" aria-label="Material presets">
                    {looks.map(name => (
                      <button key={name} aria-pressed={name === look} onClick={() => selectLook(name)}>
                        <span className={styles.swatch} data-look={name} />
                        {name}
                      </button>
                    ))}
                  </div>
                )}
                {section === "Frame" && (
                  <div className={styles.modes} role="group" aria-label="Composition presets">
                    {keys(compositions).map(name => (
                      <button key={name} aria-pressed={keys(framing).every(key => settings[key] === compositions[name][key])}
                        onClick={() => update(compositions[name])}>{name}</button>
                    ))}
                  </div>
                )}
                {section === "Motion" && <p>Set idle speed to zero for swipe-only motion. Higher drag brings each spin to a stop sooner.</p>}
                {sliders[section].map(control => (
                  <Parameter key={control.key} control={control} value={settings[control.key]} change={value => update({ [control.key]: value })} />
                ))}
                <div className={styles.reset}>
                  <button onClick={resetSection}><RotateCcw size={14} /> Reset {section.toLowerCase()}</button>
                </div>
              </div>
            </div>
          </aside>
        </>
      )}
    </main>
  );
}
