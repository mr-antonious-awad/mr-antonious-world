import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/* ============================================================
   الحيوانات — موديلات GLTF متحركة (three.js examples, مجانية)
   ============================================================ */

const loader = new GLTFLoader();

function loadModel(url) {
  return new Promise((resolve) => {
    loader.load(url, (gltf) => resolve(gltf), undefined, () => resolve(null));
  });
}

export async function makeAnimals(scene, heightAt) {
  const [horse, stork, flamingo, parrot] = await Promise.all([
    loadModel('./assets/Horse.glb'),
    loadModel('./assets/Stork.glb'),
    loadModel('./assets/Flamingo.glb'),
    loadModel('./assets/Parrot.glb')
  ]);

  const animals = [];

  function spawn(gltf, opts) {
    if (!gltf) return null;
    const model = gltf.scene.clone(true);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model, true);
    const size = new THREE.Vector3();
    box.getSize(size);
    const target = opts.height || 1.8;
    const s = Math.min(3, target / (size.y || 1));
    model.scale.setScalar(s);
    model.position.y = -box.min.y * s;
    (window.__animalDbg = window.__animalDbg || []).push({ kind: opts.kind, rawY: +size.y.toFixed(2), s: +s.toFixed(4) });
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const holder = new THREE.Group();
    holder.add(model);
    const y = heightAt(opts.x, opts.z);
    holder.position.set(opts.x, y, opts.z);
    scene.add(holder);
    let mixer = null;
    if (gltf.animations && gltf.animations.length) {
      mixer = new THREE.AnimationMixer(model);
      mixer.clipAction(gltf.animations[0]).play();
    }
    const a = {
      kind: opts.kind, group: holder, mixer,
      home: new THREE.Vector3(opts.x, y, opts.z),
      target: new THREE.Vector3(opts.x, y, opts.z),
      speed: opts.speed || 1.6,
      radius: opts.radius || 14,
      fly: !!opts.fly,
      flyHeight: opts.flyHeight || 0,
      wait: Math.random() * 2,
      angle: Math.random() * Math.PI * 2,
      name: opts.name || '',
      interactive: !!opts.interactive,
      reward: opts.reward || 3,
      used: false,
      pos: new THREE.Vector3(opts.x, y, opts.z)
    };
    animals.push(a);
    return a;
  }

  // خيول قرب القرية
  spawn(horse, { kind: 'horse', x: 52, z: 44, height: 2.1, speed: 2.2, radius: 12, name: 'حصان', interactive: true, reward: 4 });
  spawn(horse, { kind: 'horse', x: 78, z: 40, height: 2.0, speed: 1.9, radius: 10, name: 'حصان' });
  spawn(horse, { kind: 'horse', x: 40, z: 30, height: 2.0, speed: 2.0, radius: 12, name: 'حصان' });
  // طيور فوق البحيرة
  spawn(stork, { kind: 'bird', x: 84, z: -78, height: 1.1, speed: 5.5, radius: 26, fly: true, flyHeight: 14, name: 'طاير' });
  spawn(flamingo, { kind: 'bird', x: 84, z: -78, height: 1.2, speed: 4.6, radius: 20, fly: true, flyHeight: 10, name: 'فلامنجو' });
  // ببغاوات في الغابة
  spawn(parrot, { kind: 'bird', x: -58, z: 34, height: 0.9, speed: 4.0, radius: 14, fly: true, flyHeight: 7, name: 'ببغاء' });
  spawn(parrot, { kind: 'bird', x: -70, z: 44, height: 0.9, speed: 4.2, radius: 16, fly: true, flyHeight: 8, name: 'ببغاء' });
  // طيور عند البوابة
  spawn(stork, { kind: 'bird', x: 12, z: -6, height: 1.0, speed: 3.6, radius: 18, fly: true, flyHeight: 9, name: 'طاير' });

  return {
    list: animals,
    update(dt, t, playerPos) {
      animals.forEach((a, idx) => {
        if (a.mixer) a.mixer.update(dt);
        const near = playerPos ? Math.hypot(playerPos.x - a.pos.x, playerPos.z - a.pos.z) : 99;
        if (a.wait > 0) {
          a.wait -= dt;
        } else {
          // حركة نحو الهدف
          const dx = a.target.x - a.pos.x, dz = a.target.z - a.pos.z;
          const d = Math.hypot(dx, dz);
          if (d < 1.2) {
            a.wait = 1.5 + Math.random() * 3;
            const ang = Math.random() * Math.PI * 2;
            const r = Math.random() * a.radius;
            a.target.set(a.home.x + Math.cos(ang) * r, 0, a.home.z + Math.sin(ang) * r);
          } else {
            const sp = a.speed * (near < 6 ? 0.35 : 1);
            a.pos.x += (dx / d) * sp * dt;
            a.pos.z += (dz / d) * sp * dt;
            const want = Math.atan2(dx, dz);
            let diff = want - a.angle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            a.angle += diff * Math.min(1, dt * 4);
          }
        }
        const groundY = heightAt(a.pos.x, a.pos.z);
        const flyY = a.fly ? groundY + a.flyHeight + Math.sin(t * 0.8 + idx) * 0.8 : groundY;
        a.group.position.set(a.pos.x, flyY, a.pos.z);
        a.group.rotation.y = a.angle;
        if (a.fly) a.group.rotation.z = Math.sin(t * 0.6 + idx) * 0.12;
      });
    }
  };
}
