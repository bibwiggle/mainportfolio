import assert from "node:assert/strict";
import test from "node:test";
import { createRenderMonitor } from "../src/lib/render-profile.ts";

function clock(hints = {}) {
  const sample = createRenderMonitor(hints);
  let time = 0;
  sample(time);
  return {
    current: () => sample().name,
    run(ms, interval, canvases = 1) {
      const end = time + ms;
      while (time < end) {
        time += interval;
        for (let i = 0; i < canvases; i++) sample(time);
      }
      return sample().name;
    },
  };
}

test("starts from available hardware hints, not screen width", () => {
  assert.equal(clock().current(), "full");
  assert.equal(clock({ hardwareConcurrency: 8 }).current(), "full");
  assert.equal(clock({ deviceMemory: 4 }).current(), "balanced");
  assert.equal(clock({ hardwareConcurrency: 2 }).current(), "light");
  assert.equal(clock({ connection: { saveData: true } }).run(30000, 16), "light");
});

test("sustained slow frames reduce load one step at a time across multiple effects", () => {
  const device = clock();
  assert.equal(device.run(1600, 45, 3), "full");
  assert.equal(device.run(1000, 45, 3), "balanced");
  assert.equal(device.run(3000, 45, 3), "light");
  assert.equal(device.run(4000, 16), "light");
  assert.equal(device.run(5200, 16), "balanced");
  assert.equal(device.run(9000, 16), "full");
});

test("ignores individual stalls and long pauses and accepts steady 30 Hz", () => {
  const device = clock();
  for (let i = 0; i < 4; i++) {
    device.run(1100, 16);
    device.run(250, 250);
    device.run(40000, 40000);
  }
  assert.equal(device.run(9000, 33.34), "full");
});

test("avoids repeatedly promoting an overloaded device", () => {
  const device = clock({ hardwareConcurrency: 4 });
  assert.equal(device.run(9000, 16), "full");
  assert.equal(device.run(2000, 80), "balanced");
  assert.equal(device.run(30000, 16), "balanced");
  assert.equal(device.run(32000, 16), "full");
});
