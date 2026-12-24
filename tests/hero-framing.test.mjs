import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getHeroStageLayout, getMinimumHeroCropZoom, getStudyFraming, HERO_STAGE_ASPECT, HERO_EDGE_CROP_MARGIN } from '../src/lib/hero-framing.ts';

test('keeps the laptop reference composition and scales its offset with ultrawide framing', () => {
  const laptop = getHeroStageLayout(1707, 124, 1820, -140);
  assert.equal(laptop.width, 1820);
  assert.equal(laptop.offsetX, -140);
  for (const viewport of [1920, 2560, 3440, 3840, 5120]) {
    const frame = getHeroStageLayout(viewport, 124, 1820, -140);
    assert.ok(Math.abs(frame.width / viewport - laptop.width / 1707) < 1e-10);
    assert.ok(Math.abs(frame.offsetX / frame.width - laptop.offsetX / laptop.width) < 1e-10);
    assert.equal(frame.height, frame.width / HERO_STAGE_ASPECT);
  }
  const uncappedLaptop = getHeroStageLayout(1707, 124, 4000, -140);
  assert.ok(Math.abs(getHeroStageLayout(3440, 124, 4000, -140).width / 3440 - uncappedLaptop.width / 1707) < 1e-10);
});

test('preserves the existing phone stage and covers the viewport even with a small reference maximum', () => {
  assert.equal(getHeroStageLayout(430, 391, 1420, -107).width, 1420);
  assert.equal(getHeroStageLayout(430, 391, 1420, -107).offsetX, -107);
  for (const viewport of [320, 430, 640, 768, 1024, 1366, 1707, 2560, 3440, 5120]) {
    assert.ok(getHeroStageLayout(viewport, 50, 600, 0).width >= viewport * 1.05);
  }
});

test('the camera crop hides both ends, including asymmetric anchors and horizontal nudges', () => {
  for (const viewportWidth of [320, 430, 768, 1024, 1366, 1707, 1920, 2560, 3440, 3840, 5120]) {
    for (const anchorX of [30, 42.5, 50, 60, 70]) {
      for (const offsetX of [-300, -140, -107, 0, 140]) {
        const modelWidth = 12;
        const canvasHeight = 524;
        const zoom = getMinimumHeroCropZoom({ modelWidth, canvasHeight, viewportWidth, anchorX, offsetX });
        const pixelsPerUnit = canvasHeight * zoom / 2;
        const center = (50 - anchorX) * modelWidth / 100 * pixelsPerUnit + offsetX;
        const left = center - modelWidth * pixelsPerUnit / 2;
        const right = center + modelWidth * pixelsPerUnit / 2;
        const cropEdge = viewportWidth * (0.5 + HERO_EDGE_CROP_MARGIN);
        assert.ok(left <= -cropEdge + 1e-8, `${viewportWidth}px: left end visible`);
        assert.ok(right >= cropEdge - 1e-8, `${viewportWidth}px: right end visible`);
      }
    }
  }
});

test('the shipped compact sculpture keeps both ends cropped throughout its animation loop', async () => {
  const file = await readFile(new URL('../public/models/pf-lamp-geometry-compact.glb', import.meta.url));
  const gltf = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  const model = gltf.scene;
  const emitter = model.getObjectByName('Cylinder008');
  emitter?.removeFromParent();
  model.position.sub(new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3()));
  const group = new THREE.Group();
  group.add(model);
  group.rotation.z = Math.PI / 2;
  const fitted = new THREE.Box3().setFromObject(group);
  const modelWidth = fitted.max.x - fitted.min.x;
  const centerX = (fitted.min.x + fitted.max.x) / 2;
  const mixer = new THREE.AnimationMixer(model);
  gltf.animations.forEach(clip => mixer.clipAction(clip).play());
  const duration = gltf.animations[0].duration;
  for (let sample = 0; sample <= 64; sample++) {
    mixer.setTime(duration * sample / 64);
    const bounds = new THREE.Box3().setFromObject(group);
    for (const viewportWidth of [320, 430, 768, 1024, 1366, 1707, 1920, 2560, 3440, 3840, 5120]) {
      const layout = getHeroStageLayout(viewportWidth, 124, 1820, -140);
      const zoom = getMinimumHeroCropZoom({ modelWidth, canvasHeight: layout.height, viewportWidth, anchorX: 42.5, offsetX: layout.offsetX });
      const pixelsPerUnit = layout.height * zoom / 2;
      const shift = -centerX + 0.075 * modelWidth;
      const left = (bounds.min.x + shift) * pixelsPerUnit + layout.offsetX;
      const right = (bounds.max.x + shift) * pixelsPerUnit + layout.offsetX;
      assert.ok(left <= -viewportWidth / 2 && right >= viewportWidth / 2, `visible end at ${viewportWidth}px, loop sample ${sample}`);
    }
  }
});

test('the diagonal interactive study crops the gear mounts through a full turn', async () => {
  const file = await readFile(new URL('../public/models/pf-lamp-geometry-compact.glb', import.meta.url));
  const { scene, animations } = await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '');
  scene.getObjectByName('Cylinder008').removeFromParent();
  scene.position.sub(new THREE.Box3().setFromObject(scene).getCenter(new THREE.Vector3()));
  const box = new THREE.Box3().setFromObject(scene);
  const length = box.max.y - box.min.y;
  const diameter = box.max.x - box.min.x;
  const mixer = new THREE.AnimationMixer(scene);
  animations.forEach(clip => mixer.clipAction(clip).play());
  const mounts = [];
  const point = new THREE.Vector3();
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    const positions = mesh.geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
      if (Math.abs(point.y) >= 0.95 * length / 2) mounts.push({ mesh, i });
    }
  });
  assert.ok(mounts.length > 0);
  for (const [width, height] of [[276, 456], [339, 506], [432, 533], [528, 480], [702, 420], [710, 330]]) {
    const { rotation, zoom } = getStudyFraming(width, height);
    const angle = THREE.MathUtils.degToRad(rotation);
    assert.ok(rotation < -15 && rotation >= -45);
    const scale = Math.min(width / length, height / diameter) * zoom / 1.04;
    for (let sample = 0; sample < 32; sample++) {
      mixer.setTime(animations[0].duration * sample / 32);
      scene.updateMatrixWorld();
      for (const { mesh, i } of mounts) {
        point.fromBufferAttribute(mesh.geometry.attributes.position, i).applyMatrix4(mesh.matrixWorld);
        const y = (point.x * Math.sin(angle) + point.y * Math.cos(angle)) * scale;
        assert.ok(Math.abs(y) > height / 2, `visible fitting at ${width}×${height}, sample ${sample}`);
      }
    }
  }
});
