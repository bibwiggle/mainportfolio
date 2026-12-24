// Keep the camera, material presets and animation clock independent of GPU cost.
const profiles = [
  { name: "light", scale: 0.62, refractionScale: 0.65, particles: 0.35, backgroundFps: 15 },
  { name: "balanced", scale: 0.8, refractionScale: 0.8, particles: 0.65, backgroundFps: 24 },
  { name: "full", scale: 1, refractionScale: 1, particles: 1, backgroundFps: 30 },
] as const;

type DeviceHints = {
  hardwareConcurrency?: number;
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function createRenderMonitor(hints: DeviceHints) {
  const cores = hints.hardwareConcurrency || Infinity;
  const memory = hints.deviceMemory || Infinity;
  const saving = hints.connection?.saveData === true;
  const ceiling = saving ? 0 : memory <= 2 || cores <= 2 ? 1 : 2;
  let tier = saving || memory <= 2 || cores <= 2 ? 0 : memory <= 4 || cores <= 4 ? 1 : 2;
  let last: number | undefined;
  let elapsed = 0;
  let frames = 0;
  let slow = 0;
  let smooth = 0;
  let settleUntil = 0;
  let lastUpgrade = -Infinity;
  let retryAfter = 0;

  // Sample the browser's animation clock *before* individual effects skip frames.
  // Multiple canvases in one repaint share a timestamp and count just once.
  return (now?: number) => {
    if (now === undefined || now === last) return profiles[tier];
    const delta = last === undefined ? Infinity : now - last;
    last = now;
    if (delta > 750 || delta < 0) {
      // Initial load, a background tab, or a stationary sculpture waking up.
      elapsed = frames = slow = smooth = 0;
      settleUntil = now + 500;
    }
    if (now < settleUntil) return profiles[tier];
    elapsed += Math.min(delta, 120);
    frames++;
    if (elapsed < 1000) return profiles[tier];

    const average = elapsed / frames;
    elapsed = frames = 0;
    slow = average > 36 ? slow + 1 : 0;
    smooth = average < 21 ? smooth + 1 : 0;
    if (tier > 0 && (slow >= 2 || average > 60)) {
      tier--;
      // Back off if the previous promotion proved too expensive.
      retryAfter = now + (now - lastUpgrade < 6000 ? 60000 : 8000);
    } else if (tier < ceiling && smooth >= 8 && now >= retryAfter) {
      tier++;
      lastUpgrade = now;
    } else {
      return profiles[tier];
    }
    slow = smooth = 0;
    settleUntil = now + 750;
    return profiles[tier];
  };
}

let monitor: ReturnType<typeof createRenderMonitor> | undefined;
let active: (typeof profiles)[number] | undefined;

// Called by client effects and event handlers only. No extra RAF loop, React
// updates or model reloads when the quality changes.
export function getRenderProfile(frameTime?: number) {
  monitor ??= createRenderMonitor(navigator);
  const profile = monitor(document.hidden ? undefined : frameTime);
  if (profile !== active) {
    active = profile;
    document.documentElement.dataset.effects = profile.name;
  }
  return profile;
}
