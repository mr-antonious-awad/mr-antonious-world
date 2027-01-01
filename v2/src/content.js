import * as THREE from 'three';

/* ============================================================
   محتوى العالم الكبير: قرية، بحيرة، تلال، جواهر، صناديق، سباق، ألغاز
   ============================================================ */

const texLoader = new THREE.TextureLoader();
function tex(file, rx, ry, srgb = true) {
  const t = texLoader.load('./assets/' + file);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}
function pbr(name, rx, ry) {
  return {
    map: tex(name + '_diff.jpg', rx, ry, true),
    normalMap: tex(name + '_norm.jpg', rx, ry, false),
    roughnessMap: tex(name + '_rough.jpg', rx, ry, false)
  };
}

export const AREAS = {
  village: { x: 62, z: 26, r: 30, name: 'كفر النخيل' },
  forest: { x: -62, z: 34, r: 34, name: 'غابة السنط' },
  lake: { x: 84, z: -78, r: 34, name: 'شط النيل' },
  hill: { x: -84, z: -86, r: 40, name: 'تل الفراعنة' },
  castle: { x: 0, z: -45, r: 30, name: 'القلعة' },
  bazaar: { x: 0, z: 92, r: 34, name: 'السوق القديم' },
  harbor: { x: 84, z: -40, r: 28, name: 'الميناء والفلوكة' },
  temple: { x: 130, z: 60, r: 32, name: 'المعبد القديم' },
  oasis: { x: -140, z: 60, r: 38, name: 'الواحة والصحرا' }
};

/* ---------------- القرية ---------------- */
export function makeVillage(scene, colliders, heightAt) {
  const g = new THREE.Group();
  scene.add(g);
  const wallMat = new THREE.MeshStandardMaterial(Object.assign(pbr('brick', 2, 1.2), { color: 0xd8cbb4, roughness: 1 }));
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7a3a2a, roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial(Object.assign(pbr('wood', 1.5, 1.5), { color: 0xd9c3a2, roughness: 0.9 }));
  const stoneMat = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 2, 2), { color: 0xc8c2b4, roughness: 1 }));

  const VY = heightAt(62, 26);
  // ساحة مستوية تحت القرية
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(30, 40),
    new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 9, 9), { color: 0xc9c0ac, roughness: 1 })));
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(62, VY + 0.08, 26);
  plaza.receiveShadow = true;
  g.add(plaza);
  const houses = [
    { x: 52, z: 34, w: 9, d: 8, h: 5.2, rot: 0.2 },
    { x: 70, z: 36, w: 8, d: 9, h: 4.6, rot: -0.3 },
    { x: 78, z: 20, w: 9, d: 8, h: 5.6, rot: 1.4 },
    { x: 46, z: 16, w: 8, d: 8, h: 4.8, rot: 0.9 },
    { x: 62, z: 8, w: 10, d: 8, h: 5.0, rot: 0.05 }
  ];
  houses.forEach((h) => {
    const y = VY;
    const house = new THREE.Group();
    house.position.set(h.x, y, h.z);
    house.rotation.y = h.rot;
    const body = new THREE.Mesh(new THREE.BoxGeometry(h.w, h.h, h.d), wallMat);
    body.position.y = h.h / 2;
    body.castShadow = body.receiveShadow = true;
    house.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(h.w, h.d) * 0.78, 3.2, 4), roofMat);
    roof.position.y = h.h + 1.5;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    house.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.25), woodMat);
    door.position.set(0, 1.3, h.d / 2 + 0.05);
    house.add(door);
    [-1, 1].forEach((s) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xffd88a, emissive: 0xffb347, emissiveIntensity: 0.6, roughness: 0.6 }));
      win.position.set(s * h.w * 0.28, h.h * 0.62, h.d / 2 + 0.04);
      house.add(win);
    });
    g.add(house);
    colliders.circles.push({ x: h.x, z: h.z, r: Math.max(h.w, h.d) * 0.55 });
  });

  // بئر
  const wellY = VY;
  const well = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 1.6, 16), stoneMat);
  well.position.set(62, wellY + 0.8, 24);
  well.castShadow = well.receiveShadow = true;
  g.add(well);
  const wellWater = new THREE.Mesh(new THREE.CircleGeometry(1.9, 18),
    new THREE.MeshStandardMaterial({ color: 0x1b4f6e, roughness: 0.1, metalness: 0.4 }));
  wellWater.rotation.x = -Math.PI / 2;
  wellWater.position.set(62, wellY + 1.35, 24);
  g.add(wellWater);
  colliders.circles.push({ x: 62, z: 24, r: 2.6 });

  // أسوار وأعمدة نور
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const x = 62 + Math.cos(a) * 24, z = 26 + Math.sin(a) * 22;
    const y = VY;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.2, 6), woodMat);
    post.position.set(x, y + 1.6, z);
    post.castShadow = true;
    g.add(post);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffb347, emissiveIntensity: 2.4 }));
    lamp.position.set(x, y + 3.4, z);
    g.add(lamp);
  }

  // كشك الأركيد (لعبة جوه اللعبة)
  const arcY = VY;
  const booth = new THREE.Group();
  booth.position.set(74, arcY, 30);
  booth.rotation.y = -2.2;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(5.4, 4.6, 4.2), woodMat);
  frame.position.y = 2.3;
  frame.castShadow = frame.receiveShadow = true;
  booth.add(frame);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x39d6c0, emissive: 0x39d6c0, emissiveIntensity: 1.6, roughness: 0.4 }));
  screen.position.set(0, 2.9, 2.15);
  booth.add(screen);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.3, 5), new THREE.MeshStandardMaterial({ color: 0x1b2a4a, roughness: 0.8 }));
  canopy.position.y = 4.7;
  booth.add(canopy);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.9, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xd4af37, emissive: 0x8f6f1d, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.4 }));
  sign.position.set(0, 5.3, 1.9);
  booth.add(sign);
  g.add(booth);
  colliders.circles.push({ x: 74, z: 30, r: 3.4 });

  return { group: g, arcadePos: new THREE.Vector3(74, arcY, 30), screen };
}

/* ---------------- البحيرة ---------------- */
export function makeLake(scene, colliders, heightAt) {
  const g = new THREE.Group();
  scene.add(g);
  const waterGeo = new THREE.CircleGeometry(38, 48);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2a6f8f, roughness: 0.08, metalness: 0.65, transparent: true, opacity: 0.92
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(AREAS.lake.x, -1.2, AREAS.lake.z);
  g.add(water);
  // lake ring: حواف البحيرة مقفولة بالكامل، والداخل (الجزيرة) مفتوح
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    if (Math.abs(Math.sin(ang) - 1) < 0.28) continue; // سيب باب عند الرصيف
    colliders.circles.push({ x: AREAS.lake.x + Math.cos(ang) * 26, z: AREAS.lake.z + Math.sin(ang) * 26, r: 6.5 });
  }
  colliders.boxes.push({ x1: AREAS.lake.x + 2.2, x2: AREAS.lake.x + 12, z1: AREAS.lake.z + 20, z2: AREAS.lake.z + 30 });
  colliders.boxes.push({ x1: AREAS.lake.x - 12, x2: AREAS.lake.x - 2.2, z1: AREAS.lake.z + 20, z2: AREAS.lake.z + 30 });
  // جزر صغيرة وحجارة شاطئ
  const rockMat = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 2, 2), { color: 0x9a978c, roughness: 1 }));
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * Math.PI * 2, r = 36 + Math.random() * 8;
    const x = AREAS.lake.x + Math.cos(a) * r, z = AREAS.lake.z + Math.sin(a) * r;
    const s = 1 + Math.random() * 2.4;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rockMat);
    rock.position.set(x, heightAt(x, z) + s * 0.3, z);
    rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    rock.castShadow = rock.receiveShadow = true;
    g.add(rock);
  }
  // رصيف خشبي
  const woodMat = new THREE.MeshStandardMaterial(Object.assign(pbr('wood', 2, 1), { color: 0xd6bd97, roughness: 0.9 }));
  const dock = new THREE.Mesh(new THREE.BoxGeometry(4, 0.4, 14), woodMat);
  const dy = heightAt(AREAS.lake.x - 30, AREAS.lake.z + 22);
  dock.position.set(AREAS.lake.x - 30, dy + 0.6, AREAS.lake.z + 22);
  dock.castShadow = dock.receiveShadow = true;
  g.add(dock);
  return { group: g, water, center: new THREE.Vector3(AREAS.lake.x, -1.2, AREAS.lake.z) };
}

/* ---------------- جواهر قابلة للتجميع ---------------- */
export function makeGems(scene, heightAt, rnd) {
  const geo = new THREE.OctahedronGeometry(0.55, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x7ef0d0, emissive: 0x2fd6b0, emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.25 });
  const gems = [];
  const spots = [
    [46, 30], [70, 12], [58, 40], [-40, 26], [-70, 40], [-52, 46],
    [78, -66], [96, -84], [70, -92], [-70, -70], [-92, -96], [-60, -104]
  ];
  spots.forEach(([x, z], i) => {
    const mesh = new THREE.Mesh(geo, mat.clone());
    const y = heightAt(x, z);
    mesh.position.set(x, y + 1.2, z);
    mesh.castShadow = true;
    scene.add(mesh);
    const light = new THREE.PointLight(0x2fd6b0, 6, 8, 2);
    light.position.copy(mesh.position);
    scene.add(light);
    gems.push({ mesh, light, pos: new THREE.Vector3(x, y + 1.2, z), taken: false, i });
  });
  return {
    list: gems,
    update(dt, t) {
      gems.forEach((gm, i) => {
        if (gm.taken) return;
        gm.mesh.rotation.y += dt * 1.6;
        gm.mesh.position.y = gm.pos.y + Math.sin(t * 2 + i) * 0.18;
        gm.light.intensity = 5 + Math.sin(t * 3 + i) * 2;
      });
    }
  };
}

/* ---------------- صناديق مخبّية ---------------- */
export function makeHiddenChests(scene, colliders, heightAt) {
  const spots = [[-66, 44], [92, -88], [-88, -100]];
  const chests = [];
  const woodMat = new THREE.MeshStandardMaterial(Object.assign(pbr('wood', 1.4, 1), { color: 0xf0dcc0, roughness: 0.85 }));
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.85 });
  spots.forEach(([x, z], i) => {
    const y = heightAt(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = i * 1.3;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 1.6), woodMat);
    body.position.y = 0.7;
    body.castShadow = body.receiveShadow = true;
    g.add(body);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.45, 1.65), woodMat);
    lid.position.y = 1.55;
    g.add(lid);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 1.7), goldMat);
    band.position.y = 0.75;
    g.add(band);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.1, 26),
      new THREE.MeshBasicMaterial({ color: 0xffd24d, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    g.add(ring);
    scene.add(g);
    chests.push({ group: g, pos: new THREE.Vector3(x, y, z), lid, ring, open: false, i });
  });
  return {
    list: chests,
    update(dt, t) {
      chests.forEach((c, i) => {
        c.ring.material.opacity = (c.open ? 0.08 : 0.25) + Math.sin(t * 2 + i) * 0.1;
        if (c.open && c.lid.rotation.x > -1.8) c.lid.rotation.x -= dt * 2;
      });
    }
  };
}

/* ---------------- سباق بالوقت ---------------- */
export function makeRace(scene, heightAt) {
  const pts = [[20, 10], [34, -6], [30, -30], [6, -34], [-14, -14]];
  const rings = [];
  const mat = new THREE.MeshStandardMaterial({ color: 0xffd24d, emissive: 0xd4af37, emissiveIntensity: 1.2, roughness: 0.35, metalness: 0.6 });
  pts.forEach(([x, z], i) => {
    const y = heightAt(x, z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.28, 10, 28), mat.clone());
    ring.position.set(x, y + 2.8, z);
    ring.rotation.y = Math.atan2(x, z) * 0.1;
    scene.add(ring);
    rings.push({ mesh: ring, pos: new THREE.Vector3(x, y + 2.8, z), hit: false, i });
  });
  return {
    rings,
    start: new THREE.Vector3(20, heightAt(20, 16), 16),
    reset() { rings.forEach((r) => { r.hit = false; r.mesh.material.emissiveIntensity = 1.2; r.mesh.material.color.setHex(0xffd24d); }); },
    update(dt, t) {
      rings.forEach((r, i) => { r.mesh.rotation.z += dt * 0.6; r.mesh.position.y = r.pos.y + Math.sin(t * 2 + i) * 0.15; });
    }
  };
}

/* ---------------- لغز الرافعات ---------------- */
export function makeLeverPuzzle(scene, colliders, heightAt) {
  const baseX = -26, baseZ = -18;
  const y0 = heightAt(baseX, baseZ);
  const g = new THREE.Group();
  g.position.set(baseX, y0, baseZ);
  scene.add(g);
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x3a3f47, metalness: 0.8, roughness: 0.45 });
  const stoneMat = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 1, 1), { color: 0xb8b5ab, roughness: 1 }));
  const levers = [];
  for (let i = 0; i < 3; i++) {
    const x = i * 3.2 - 3.2;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), stoneMat);
    base.position.set(x, 0.5, 0);
    base.castShadow = base.receiveShadow = true;
    g.add(base);
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.0, 0);
    g.add(pivot);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.7, 8), ironMat);
    handle.position.y = 0.85;
    pivot.add(handle);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), ironMat);
    knob.position.y = 1.7;
    pivot.add(knob);
    pivot.rotation.x = -0.5;
    levers.push({ pivot, pulled: false, pos: new THREE.Vector3(baseX + x, y0 + 1, baseZ) });
  }
  // بوابة حجرية مقفولة
  const gate = new THREE.Group();
  const gy = heightAt(baseX, baseZ - 9);
  gate.position.set(baseX, gy, baseZ - 9);
  const gmat = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 1, 2), { color: 0xb0ada3, roughness: 1 }));
  const panel = new THREE.Mesh(new THREE.BoxGeometry(5.4, 5.2, 0.5), gmat);
  panel.position.y = 2.6;
  panel.castShadow = true;
  gate.add(panel);
  scene.add(gate);
  const collider = { x1: baseX - 2.7, x2: baseX + 2.7, z1: baseZ - 9.3, z2: baseZ - 8.7 };
  colliders.boxes.push(collider);
  return {
    levers, gate, panel, collider, open: false, opened: 0,
    pull(i) {
      const l = levers[i];
      if (l.pulled) return false;
      l.pulled = true;
      l.pivot.rotation.x = 0.6;
      if (levers.every((x) => x.pulled)) this.open = true;
      return true;
    },
    update(dt) {
      if (this.open && this.opened < 1) {
        this.opened = Math.min(1, this.opened + dt * 0.5);
        panel.position.y = 2.6 + this.opened * 5.2;
        if (this.opened >= 1) {
          const i = colliders.boxes.indexOf(collider);
          if (i >= 0) colliders.boxes.splice(i, 1);
        }
      }
    }
  };
}
