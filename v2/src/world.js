import * as THREE from 'three';
import { makeVillage, makeLake, makeGems, makeHiddenChests, makeRace, makeLeverPuzzle } from './content.js';
import { makeBazaar, makeHarbor, makeTemple, makeOasis, makeIsland, makeDayNight } from './areas.js';

/* ============================================================
   عالم «قلعة القواعد» — كل حاجة مولّدة بالكود (مفيش أصول خارجية)
   ============================================================ */

export const CASTLE = { x: 0, z: -45, half: 23, wallH: 11, gateHalf: 4.5 };
const WORLD_R = 188;

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function smoothstep(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function terrainHeight(x, z) {
  const base =
    1.9 * Math.sin(x * 0.052 + 1.3) * Math.cos(z * 0.047 - 0.6) +
    1.05 * Math.sin(x * 0.11 - z * 0.07 + 2.1) +
    0.45 * Math.cos(x * 0.21 + z * 0.17);
  const corridor = smoothstep(9, 26, Math.abs(x));
  const plateau = smoothstep(34, 54, Math.hypot(x, z - CASTLE.z));
  const village = smoothstep(26, 44, Math.hypot(x - 62, z - 26));
  // أماكن مصرية جديدة: سوق، معبد، واحة — أرض مستوية زي القرية
  const bazaarFlat = smoothstep(26, 46, Math.hypot(x - 0, z - 92));
  const templeFlat = smoothstep(26, 46, Math.hypot(x - 130, z - 60));
  const oasisFlat = smoothstep(32, 54, Math.hypot(x + 140, z - 60));
  const harborFlat = smoothstep(26, 46, Math.hypot(x - 84, z + 40));
  const rim = 1 + smoothstep(120, 180, Math.hypot(x, z)) * 1.3;
  let h = base * Math.min(corridor, plateau, village, bazaarFlat, templeFlat, oasisFlat, harborFlat) * rim;
  // جبل
  const dh = Math.hypot(x + 84, z + 86);
  h += smoothstep(52, 8, dh) * 17;
  // بحيرة
  const dl = Math.hypot(x - 84, z + 78);
  h -= smoothstep(46, 18, dl) * 6.5;
  // جزيرة النيل في وسط البحيرة
  const islandBump = smoothstep(15, 4, dl);
  h += islandBump * 13;
  return h;
}

/* ---------------- PBR textures (Poly Haven, CC0) ---------------- */
const texLoader = new THREE.TextureLoader();
function loadTex(file, rx, ry, srgb) {
  const t = texLoader.load('./assets/' + file);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}
function pbr(name, rx, ry) {
  return {
    map: loadTex(name + '_diff.jpg', rx, ry, true),
    normalMap: loadTex(name + '_norm.jpg', rx, ry, false),
    roughnessMap: loadTex(name + '_rough.jpg', rx, ry, false)
  };
}

/* ---------------- textures (procedural canvases) ---------------- */
function cvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function toTex(c, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function groundNoiseTex() {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#cfcfcf'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const g = 150 + Math.random() * 105 | 0;
    x.fillStyle = `rgba(${g},${g},${g},${0.25 + Math.random() * 0.4})`;
    const s = 1 + Math.random() * 3;
    x.fillRect(Math.random() * 256, Math.random() * 256, s, s);
  }
  return toTex(c, 70, 70);
}

function stoneTex(rx, ry) {
  const c = cvs(512, 512), x = c.getContext('2d');
  x.fillStyle = '#6d6559'; x.fillRect(0, 0, 512, 512);
  const rows = 9, bh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 40;
    for (let i = -1; i < 7; i++) {
      const bw = 512 / 6, bx = i * bw + off, by = r * bh;
      const g = 128 + Math.random() * 46;
      x.fillStyle = `rgb(${(g * 1.02) | 0},${(g * 0.96) | 0},${(g * 0.86) | 0})`;
      x.fillRect(bx + 3, by + 3, bw - 6, bh - 6);
      for (let s = 0; s < 55; s++) {
        x.fillStyle = `rgba(0,0,0,${Math.random() * 0.13})`;
        x.fillRect(bx + Math.random() * bw, by + Math.random() * bh, 2 + Math.random() * 6, 1 + Math.random() * 3);
      }
      for (let s = 0; s < 22; s++) {
        x.fillStyle = `rgba(255,255,255,${Math.random() * 0.1})`;
        x.fillRect(bx + Math.random() * bw, by + Math.random() * bh, 1 + Math.random() * 3, 1 + Math.random() * 2);
      }
    }
  }
  return toTex(c, rx, ry);
}

function woodTex(rx = 1, ry = 1) {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#5a3a1e'; x.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 6; p++) {
    const w = 256 / 6, px = p * w;
    const g = 70 + Math.random() * 40;
    x.fillStyle = `rgb(${(g * 1.35) | 0},${(g * 0.92) | 0},${(g * 0.6) | 0})`;
    x.fillRect(px + 1, 0, w - 2, 256);
    for (let i = 0; i < 40; i++) {
      x.strokeStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.12})`;
      x.beginPath();
      const y = Math.random() * 256;
      x.moveTo(px, y); x.bezierCurveTo(px + w * 0.3, y + 6, px + w * 0.7, y - 6, px + w, y + 2);
      x.stroke();
    }
  }
  return toTex(c, rx, ry);
}

function dirtTex(rx = 1, ry = 1) {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#8b7350'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) {
    const g = 90 + Math.random() * 80;
    x.fillStyle = `rgba(${g | 0},${(g * 0.85) | 0},${(g * 0.6) | 0},${0.3 + Math.random() * 0.5})`;
    const s = 1 + Math.random() * 4;
    x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, s, 0, 7); x.fill();
  }
  return toTex(c, rx, ry);
}

function bannerTex() {
  const c = cvs(256, 340), x = c.getContext('2d');
  x.fillStyle = '#0b0f1c'; x.fillRect(0, 0, 256, 340);
  x.strokeStyle = '#d4af37'; x.lineWidth = 10; x.strokeRect(12, 12, 232, 316);
  x.beginPath(); x.arc(128, 140, 66, 0, 7); x.fillStyle = '#d4af37'; x.fill();
  x.fillStyle = '#0b0f1c'; x.font = 'bold 68px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('AA', 128, 142);
  x.fillStyle = '#d4af37'; x.font = 'bold 30px Georgia,serif';
  x.fillText('GRAMMAR', 128, 240);
  x.fillText('CASTLE', 128, 278);
  return toTex(c, 1, 1);
}

function cloudTex() {
  const c = cvs(256, 256), x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 126);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return toTex(c, 1, 1);
}

/* ---------------- builders ---------------- */
function makeSky(scene) {
  const geo = new THREE.SphereGeometry(500, 32, 18);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: new THREE.Color(0x2a63bd) },
      uBottom: { value: new THREE.Color(0xd8e9ff) },
      uOff: { value: 0.14 }
    },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 uTop; uniform vec3 uBottom; uniform float uOff;
      void main(){ float h = normalize(vP).y; float k = clamp((h + uOff) / 0.72, 0.0, 1.0);
      vec3 c = mix(uBottom, uTop, pow(k, 0.9)); gl_FragColor = vec4(c, 1.0); }`,
    side: THREE.BackSide, depthWrite: false, fog: false
  });
  const sky = new THREE.Mesh(geo, mat);
  sky.frustumCulled = false;
  scene.add(sky);
  return sky;
}

function makeClouds(scene, quality) {
  const tex = cloudTex();
  const n = quality.trees > 120 ? 14 : 9;
  const group = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false, fog: false }));
    const a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 150;
    s.position.set(Math.cos(a) * r, 62 + Math.random() * 40, Math.sin(a) * r - 40);
    const sc = 40 + Math.random() * 60;
    s.scale.set(sc, sc * 0.55, 1);
    group.add(s);
  }
  scene.add(group);
  return group;
}

function makeTerrain(scene) {
  const size = 300, seg = 130;
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cGrass = new THREE.Color(0xa8c48e);
  const cGrass2 = new THREE.Color(0xc6d9a8);
  const cDirt = new THREE.Color(0xc9b189);
  const cRock = new THREE.Color(0xbfbcae);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = terrainHeight(x, z);
    pos.setY(i, y);
    const n = (Math.sin(x * 0.31) * Math.cos(z * 0.27) + 1) * 0.5;
    tmp.copy(cGrass).lerp(cGrass2, n * 0.85);
    const dCorridor = smoothstep(7.5, 13, Math.abs(x)) * smoothstep(34, 26, z);
    const dCastle = smoothstep(21, 27, Math.hypot(x, z - CASTLE.z));
    const dirt = 1 - Math.min(dCorridor, dCastle);
    if (dirt > 0.01) tmp.lerp(cDirt, dirt * 0.85);
    if (y > 3.2) tmp.lerp(cRock, smoothstep(3.2, 5.5, y) * 0.6);
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial(Object.assign(pbr('grass', 46, 46), {
    vertexColors: true, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(0.8, 0.8)
  }));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function makePath(scene) {
  const pts = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const z = 40 - (i / N) * 60;
    const x = Math.sin(z * 0.07) * 2.4;
    pts.push({ x, z });
  }
  const positions = [], uvs = [], indices = [];
  const W = 3.4;
  for (let i = 0; i <= N; i++) {
    const p = pts[i];
    const p2 = pts[Math.min(N, i + 1)], p1 = pts[Math.max(0, i - 1)];
    const dx = p2.x - p1.x, dz = p2.z - p1.z;
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len, nz = dx / len;
    const y1 = terrainHeight(p.x + nx * W, p.z + nz * W) + 0.06;
    const y2 = terrainHeight(p.x - nx * W, p.z - nz * W) + 0.06;
    positions.push(p.x + nx * W, y1, p.z + nz * W);
    positions.push(p.x - nx * W, y2, p.z - nz * W);
    const v = i / N * 12;
    uvs.push(0, v, 1, v);
    if (i < N) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 2, 12), { roughness: 1, metalness: 0, color: 0xd8cdb8 })));
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function leafTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#2f4d22'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 900; i++) {
    const g = 40 + Math.random() * 90;
    x.fillStyle = `rgba(${(g * 0.65) | 0},${g | 0},${(g * 0.45) | 0},${0.35 + Math.random() * 0.5})`;
    const s = 1 + Math.random() * 4;
    x.beginPath(); x.arc(Math.random() * 128, Math.random() * 128, s, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeTrees(scene, count, rnd) {
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.42, 3.6, 8);
  trunkGeo.translate(0, 1.8, 0);
  const blobGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3524, roughness: 1 });
  const leafTex = leafTexture();
  const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, color: 0x5f8f45, roughness: 1, metalness: 0, flatShading: false });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const BLOBS = 5;
  const blobs = new THREE.InstancedMesh(blobGeo, leafMat, count * BLOBS);
  trunks.castShadow = trunks.receiveShadow = true;
  blobs.castShadow = blobs.receiveShadow = true;

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let placed = 0, guard = 0, bi = 0;
  const col = new THREE.Color();
  while (placed < count && guard < count * 40) {
    guard++;
    const x = (rnd() * 2 - 1) * 128, z = (rnd() * 2 - 1) * 128;
    if (Math.abs(x) < 9 && z > -26) continue;
    if (Math.hypot(x, z - CASTLE.z) < 33) continue;
    if (Math.hypot(x, z - 28) < 7) continue;
    const sc = 0.85 + rnd() * 0.8;
    const y0 = terrainHeight(x, z) - 0.2;
    p.set(x, y0, z);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * Math.PI * 2);
    s.set(sc, sc * (0.9 + rnd() * 0.35), sc);
    m.compose(p, q, s);
    trunks.setMatrixAt(placed, m);
    // كتل أوراق حقيقية الشكل (5 كتل بمواضع وأحجام مختلفة)
    const baseY = y0 + 4.2 * sc;
    const spread = 1.5 * sc;
    for (let b = 0; b < BLOBS; b++) {
      const ang = (b / BLOBS) * Math.PI * 2 + rnd();
      const rad = b === 0 ? 0 : spread * (0.6 + rnd() * 0.6);
      const bs = (b === 0 ? 2.3 : 1.5 + rnd() * 0.8) * sc;
      p.set(x + Math.cos(ang) * rad, baseY + (b === 0 ? 0.9 : -0.3 + rnd() * 1.6) * sc, z + Math.sin(ang) * rad);
      q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3));
      s.set(bs, bs * 0.85, bs);
      m.compose(p, q, s);
      blobs.setMatrixAt(bi, m);
      col.setHSL(0.24 + rnd() * 0.08, 0.35 + rnd() * 0.25, 0.32 + rnd() * 0.22);
      blobs.setColorAt(bi, col);
      bi++;
    }
    placed++;
  }
  trunks.count = placed;
  blobs.count = bi;
  trunks.instanceMatrix.needsUpdate = true;
  blobs.instanceMatrix.needsUpdate = true;
  if (blobs.instanceColor) blobs.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere(); blobs.computeBoundingSphere();
  trunks.frustumCulled = false; blobs.frustumCulled = false;
  scene.add(trunks, blobs);
  return [trunks, blobs];
}

function makeRocks(scene, count, rnd) {
  const geo = new THREE.IcosahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a8b84, roughness: 0.95, flatShading: true });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.castShadow = mesh.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  let placed = 0, guard = 0;
  while (placed < count && guard < count * 40) {
    guard++;
    const x = (rnd() * 2 - 1) * 120, z = (rnd() * 2 - 1) * 120;
    if (Math.hypot(x, z - CASTLE.z) < 26) continue;
    if (Math.abs(x) < 6 && z > -22) continue;
    const sc = 0.5 + rnd() * 1.5;
    p.set(x, terrainHeight(x, z) - 0.2, z);
    q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3));
    s.set(sc, sc * (0.5 + rnd() * 0.5), sc);
    m.compose(p, q, s);
    mesh.setMatrixAt(placed, m);
    placed++;
  }
  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  scene.add(mesh);
  return mesh;
}

function makeMountains(scene, rnd) {
  const g = new THREE.Group();
  // هضاب بعيدة بلون الصحرا (مش مثلثات زرقا)
  const hillMat = new THREE.MeshStandardMaterial({ color: 0xcdb693, roughness: 1, flatShading: true });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + rnd() * 0.2;
    const r = 168 + rnd() * 44;
    const h = 9 + rnd() * 15;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(h * 1.9, h, 9), hillMat);
    cone.position.set(Math.cos(a) * r, h / 2 - 6, Math.sin(a) * r - 40);
    cone.rotation.y = rnd() * 3;
    g.add(cone);
  }
  // أهرامات ساندستون حقيقية في الصحرا الغربية
  const sand1 = new THREE.MeshStandardMaterial({ color: 0xe0c795, roughness: 0.95 });
  const sand2 = new THREE.MeshStandardMaterial({ color: 0xd6bb85, roughness: 0.95 });
  const sand3 = new THREE.MeshStandardMaterial({ color: 0xcdb27c, roughness: 0.95 });
  [[-238, 46, 30, 38, sand1], [-272, 8, 24, 30, sand2], [-214, 96, 16, 20, sand3]].forEach(([x, z, rad, h, mat]) => {
    const pyr = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 4, 1), mat);
    pyr.position.set(x, h / 2 - 4, z);
    pyr.rotation.y = Math.PI / 4;
    pyr.castShadow = false;
    pyr.receiveShadow = true;
    g.add(pyr);
    // وش مضيء خفيف على الضلع الشمالي
    const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.34, h * 0.34, 4, 1), sand1);
    cap.position.set(x, h - 4 - h * 0.17, z);
    cap.rotation.y = Math.PI / 4;
    g.add(cap);
  });
  scene.add(g);
  return g;
}

function makeCastle(scene, colliders, quality) {
  const root = new THREE.Group();
  root.position.set(CASTLE.x, 0, CASTLE.z);
  scene.add(root);

  const wallStone = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 5, 1.6), { color: 0xb9b6ac, roughness: 1, metalness: 0 }));
  const towerStone = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 2.4, 2.4), { color: 0xb2afa5, roughness: 1, metalness: 0 }));
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x6d1f2b, roughness: 0.75, metalness: 0.05 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial(Object.assign(pbr('wood', 1.6, 2.6), { color: 0xe8d3b4, roughness: 0.9 }));
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x33373d, roughness: 0.55, metalness: 0.7 });

  const H = CASTLE.wallH, T = 1.8, HALF = CASTLE.half, GH = CASTLE.gateHalf;

  // أرضية الفناء
  const floor = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 - 1, 0.7, HALF * 2 - 1),
    new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 7, 7), { color: 0xdcd4c2, roughness: 1, metalness: 0 })));
  floor.position.y = 0.3;
  floor.receiveShadow = true;
  root.add(floor);

  // الأسوار
  function wall(len, x, z, rotY) {
    const geo = new THREE.BoxGeometry(len, H, T);
    const mesh = new THREE.Mesh(geo, wallStone);
    mesh.position.set(x, H / 2, z);
    mesh.rotation.y = rotY;
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  const segLen = HALF - 7;
  wall(segLen, -(7 + segLen / 2), HALF, 0);            // south left
  wall(segLen, (7 + segLen / 2), HALF, 0);             // south right
  wall(HALF * 2, 0, -HALF, 0);                          // north
  wall(HALF * 2, HALF, 0, Math.PI / 2);                 // east
  wall(HALF * 2, -HALF, 0, Math.PI / 2);                // west

  // شرفات (crenellations)
  const crenGeo = new THREE.BoxGeometry(1.1, 1.15, T + 0.35);
  const crenMat = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 1, 1), { color: 0xbab7ad, roughness: 1 }));
  const crenCount = 120;
  const crens = new THREE.InstancedMesh(crenGeo, crenMat, crenCount);
  crens.castShadow = crens.receiveShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  let ci = 0;
  function crenLine(x0, z0, x1, z1, rotY) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.floor(len / 2.1);
    for (let i = 0; i <= n && ci < crenCount; i++) {
      const t = i / n;
      p.set(x0 + (x1 - x0) * t, H + 0.55, z0 + (z1 - z0) * t);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
      m.compose(p, q, s);
      crens.setMatrixAt(ci++, m);
    }
  }
  crenLine(-HALF, HALF, -7, HALF, 0);
  crenLine(7, HALF, HALF, HALF, 0);
  crenLine(-HALF, -HALF, HALF, -HALF, 0);
  crenLine(HALF, -HALF, HALF, HALF, Math.PI / 2);
  crenLine(-HALF, -HALF, -HALF, HALF, Math.PI / 2);
  crens.count = ci;
  crens.instanceMatrix.needsUpdate = true;
  root.add(crens);

  // الأبراج
  const towers = [[-HALF, -HALF], [HALF, -HALF], [HALF, HALF], [-HALF, HALF]];
  towers.forEach(([tx, tz]) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.9, 16.5, 18), towerStone);
    body.position.set(tx, 8.25, tz);
    body.castShadow = body.receiveShadow = true;
    root.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 6.4, 18), roofMat);
    roof.position.set(tx, 16.5 + 3.2, tz);
    roof.castShadow = true;
    root.add(roof);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), goldMat);
    finial.position.set(tx, 20.3, tz);
    root.add(finial);
    colliders.circles.push({ x: CASTLE.x + tx, z: CASTLE.z + tz, r: 4.2 });
  });

  // أبراج البوابة
  [[-8.5], [8.5]].forEach(([gx]) => {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.2, 13, 16), towerStone);
    body.position.set(gx, 6.5, HALF);
    body.castShadow = body.receiveShadow = true;
    root.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.7, 5.2, 16), roofMat);
    roof.position.set(gx, 13 + 2.6, HALF);
    roof.castShadow = true;
    root.add(roof);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), goldMat);
    finial.position.set(gx, 16.1, HALF);
    root.add(finial);
    colliders.circles.push({ x: CASTLE.x + gx, z: CASTLE.z + HALF, r: 3.3 });
  });

  // قوس البوابة
  const arch = new THREE.Mesh(new THREE.BoxGeometry(GH * 2 + 2.6, 2.6, T + 1.4), wallStone);
  arch.position.set(0, 9.7, HALF);
  arch.castShadow = arch.receiveShadow = true;
  root.add(arch);
  const archTop = new THREE.Mesh(new THREE.CylinderGeometry(GH + 1.3, GH + 1.3, 1.2, 20, 1, false, 0, Math.PI), wallStone);
  archTop.rotation.z = Math.PI;
  archTop.position.set(0, 11, HALF);
  root.add(archTop);

  // البوابة الخشبية
  const gateL = new THREE.Group(), gateR = new THREE.Group();
  gateL.position.set(-GH, 0, HALF);
  gateR.position.set(GH, 0, HALF);
  function panel(dir) {
    const g = new THREE.Group();
    const w = GH, h = 8.8;
    const wood = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.42), woodMat);
    wood.position.set(dir * w / 2, h / 2, 0);
    wood.castShadow = wood.receiveShadow = true;
    g.add(wood);
    for (let i = 0; i < 3; i++) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.34, 0.55), ironMat);
      band.position.set(dir * w / 2, 1.4 + i * 3.1, 0);
      g.add(band);
    }
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 14), goldMat);
    handle.position.set(dir * (w - 0.6), 4.4, 0.32);
    g.add(handle);
    return g;
  }
  gateL.add(panel(1));
  gateR.add(panel(-1));
  root.add(gateL, gateR);

  colliders.boxes.push(
    { x1: CASTLE.x - HALF, x2: CASTLE.x - 7, z1: CASTLE.z + HALF - 1.4, z2: CASTLE.z + HALF + 1.4 },
    { x1: CASTLE.x + 7, x2: CASTLE.x + HALF, z1: CASTLE.z + HALF - 1.4, z2: CASTLE.z + HALF + 1.4 },
    { x1: CASTLE.x - HALF, x2: CASTLE.x + HALF, z1: CASTLE.z - HALF - 1.4, z2: CASTLE.z - HALF + 1.4 },
    { x1: CASTLE.x + HALF - 1.4, x2: CASTLE.x + HALF + 1.4, z1: CASTLE.z - HALF, z2: CASTLE.z + HALF },
    { x1: CASTLE.x - HALF - 1.4, x2: CASTLE.x - HALF + 1.4, z1: CASTLE.z - HALF, z2: CASTLE.z + HALF }
  );
  const gateCollider = { x1: CASTLE.x - GH, x2: CASTLE.x + GH, z1: CASTLE.z + HALF - 1, z2: CASTLE.z + HALF + 1 };
  colliders.boxes.push(gateCollider);

  // الأعلام
  const flags = [];
  const flagTex = bannerTex();
  function addFlag(x, y, z, scale = 1) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4.6, 6), ironMat);
    pole.position.set(x, y, z);
    root.add(pole);
    const geo = new THREE.PlaneGeometry(3.1, 2.1, 10, 5);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: flagTex, side: THREE.DoubleSide, roughness: 0.9, transparent: true
    }));
    mesh.position.set(x + 1.62 * scale, y + 1.1, z);
    mesh.scale.setScalar(scale);
    mesh.castShadow = true;
    root.add(mesh);
    flags.push({ mesh, base: geo.attributes.position.array.slice(0), geo });
  }
  addFlag(-HALF, 17.4, -HALF, 1);
  addFlag(HALF, 17.4, -HALF, 1);
  addFlag(-8.5, 13.2, HALF, 0.85);
  addFlag(8.5, 13.2, HALF, 0.85);

  // لافتات على الأبراج
  const bTex = bannerTex();
  [-HALF, HALF].forEach((bx) => {
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.2),
      new THREE.MeshStandardMaterial({ map: bTex, side: THREE.DoubleSide, roughness: 0.9 }));
    banner.position.set(bx, 9.5, HALF + 0.95);
    root.add(banner);
  });

  // مشاعل عند البوابة
  const torches = [];
  [-1, 1].forEach((dir) => {
    const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 6), ironMat);
    bracket.position.set(dir * (GH + 1.1), 5.2, HALF + 1.1);
    root.add(bracket);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xff9a2e, emissiveIntensity: 3 }));
    flame.position.set(dir * (GH + 1.1), 5.95, HALF + 1.1);
    root.add(flame);
    const light = new THREE.PointLight(0xffa64d, 26, 20, 2);
    light.position.copy(flame.position);
    root.add(light);
    torches.push({ flame, light, base: 26 });
  });

  // نافورة في الفناء
  const fountBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.9, 20), towerStone);
  fountBase.position.set(0, 0.85, 0);
  fountBase.castShadow = fountBase.receiveShadow = true;
  root.add(fountBase);
  const water = new THREE.Mesh(new THREE.CircleGeometry(2.85, 24),
    new THREE.MeshStandardMaterial({ color: 0x2f7fb5, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.9 }));
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 1.32, 0);
  root.add(water);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 3.4, 12), towerStone);
  pillar.position.set(0, 3, 0);
  pillar.castShadow = true;
  root.add(pillar);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.7, 0.5, 14), towerStone);
  bowl.position.set(0, 4.8, 0);
  root.add(bowl);
  colliders.circles.push({ x: CASTLE.x, z: CASTLE.z, r: 3.6 });

  return {
    root, flags, torches, gateL, gateR, gateCollider,
    openProgress: 0, opening: false,
    open() { if (this.opening) return; this.opening = true; },
    update(dt, t) {
      if (this.opening && this.openProgress < 1) {
        this.openProgress = Math.min(1, this.openProgress + dt / 2.2);
        const e = this.openProgress < 0.5 ? 2 * this.openProgress * this.openProgress : 1 - Math.pow(-2 * this.openProgress + 2, 2) / 2;
        gateL.rotation.y = e * 1.95;
        gateR.rotation.y = -e * 1.95;
        if (this.openProgress >= 1) {
          const idx = colliders.boxes.indexOf(gateCollider);
          if (idx >= 0) colliders.boxes.splice(idx, 1);
        }
      }
      flags.forEach((f, i) => {
        const arr = f.geo.attributes.position.array;
        for (let v = 0; v < arr.length; v += 3) {
          const ox = f.base[v], oy = f.base[v + 1];
          const k = (ox + 1.55) / 3.1;
          arr[v + 2] = Math.sin(ox * 1.9 + t * 4.2 + i) * 0.32 * k;
          arr[v + 1] = oy + Math.sin(ox * 1.3 + t * 3.1) * 0.07 * k;
        }
        f.geo.attributes.position.needsUpdate = true;
        f.geo.computeVertexNormals();
      });
      torches.forEach((tr, i) => {
        const f = 0.85 + Math.sin(t * 9 + i * 2) * 0.1 + Math.sin(t * 23 + i) * 0.05;
        tr.flame.scale.setScalar(f);
        tr.light.intensity = tr.base * f;
      });
    }
  };
}

function makeSage(scene) {
  const g = new THREE.Group();
  const robeMat = new THREE.MeshStandardMaterial({ color: 0x3a2a63, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.4, metalness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd8a97e, roughness: 0.7 });
  const beardMat = new THREE.MeshStandardMaterial({ color: 0xf0f0ea, roughness: 0.9 });

  const bodyG = new THREE.Group();
  g.add(bodyG);
  const robe = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.3, 14), robeMat);
  bodyG.add(robe);
  robe.position.y = 1.15; robe.castShadow = true; bodyG.add(robe);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 6, 18), trimMat);
  sash.rotation.x = Math.PI / 2; sash.position.y = 1.5; bodyG.add(sash);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 12), skinMat);
  head.position.y = 2.55; head.castShadow = true; bodyG.add(head);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.85, 10), beardMat);
  beard.position.set(0, 2.25, 0.16); beard.rotation.x = 0.12; bodyG.add(beard);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 12), robeMat);
  hat.position.y = 3.0; hat.castShadow = true; bodyG.add(hat);
  const hatTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), trimMat);
  hatTip.position.y = 3.5; bodyG.add(hatTip);

  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.9, 6), new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.9 }));
  staff.position.set(0.85, 1.45, 0.1); staff.castShadow = true; bodyG.add(staff);
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xffd24d, emissiveIntensity: 2.6 }));
  orb.position.set(0.85, 2.95, 0.1); bodyG.add(orb);
  const orbLight = new THREE.PointLight(0xffd24d, 8, 9, 2);
  orbLight.position.copy(orb.position); g.add(orbLight);

  const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.55, 28),
    new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);

  const pos = new THREE.Vector3(3.2, terrainHeight(3.2, -6), -6);
  g.position.copy(pos);
  g.rotation.y = Math.PI * 0.92;
  scene.add(g);
  return {
    group: g, pos, ring, body: bodyG,
    update(dt, t) {
      if (this.mixer) this.mixer.update(dt);
      g.position.y = pos.y + Math.sin(t * 1.6) * 0.02;
      orb.material.emissiveIntensity = 2.2 + Math.sin(t * 3.4) * 0.9;
      orbLight.intensity = 7 + Math.sin(t * 3.4) * 3;
      ring.material.opacity = 0.35 + Math.sin(t * 2) * 0.18;
      ring.rotation.z += dt * 0.4;
    }
  };
}

function makeChest(scene, colliders) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial(Object.assign(pbr('wood', 1.4, 1), { color: 0xf0dcc0, roughness: 0.85 }));
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.7, 1.9), woodMat);
  body.position.y = 0.85; body.castShadow = body.receiveShadow = true; g.add(body);
  [-0.85, 0, 0.85].forEach((x) => {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.78, 1.98), goldMat);
    band.position.set(x, 0.85, 0); g.add(band);
  });
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 1.7, -0.95);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.55, 1.95), woodMat);
  lid.position.set(0, 0.27, 0.95);
  lid.castShadow = true;
  lidPivot.add(lid);
  const lidBand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.6, 2.0), goldMat);
  lidBand.position.set(0, 0.27, 0.95);
  lidPivot.add(lidBand);
  g.add(lidPivot);
  const glow = new THREE.PointLight(0xffd24d, 0, 12, 2);
  glow.position.set(0, 1.4, 0);
  g.add(glow);
  const treasure = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color: 0xffe680, emissive: 0xffc93c, emissiveIntensity: 2.2, metalness: 0.6, roughness: 0.3 }));
  treasure.position.set(0, 1.2, 0);
  treasure.visible = false;
  g.add(treasure);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.35, 30),
    new THREE.MeshBasicMaterial({ color: 0xffd24d, transparent: true, opacity: 0.4, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);

  const pos = new THREE.Vector3(CASTLE.x, 0.65, CASTLE.z - 9);
  g.position.copy(pos);
  g.rotation.y = Math.PI;
  scene.add(g);
  colliders.circles.push({ x: pos.x, z: pos.z, r: 1.9 });

  return {
    group: g, pos, ring, opened: false, progress: 0,
    open() {
      if (this.opened) return;
      this.opened = true;
      treasure.visible = true;
    },
    update(dt, t) {
      if (this.opened && this.progress < 1) {
        this.progress = Math.min(1, this.progress + dt / 1.1);
        lidPivot.rotation.x = -this.progress * 1.9;
        glow.intensity = this.progress * 22;
        treasure.position.y = 1.2 + this.progress * 1.1 + Math.sin(t * 2) * 0.06;
        treasure.rotation.y += dt * 1.6;
      }
      ring.material.opacity = (this.opened ? 0.12 : 0.3) + Math.sin(t * 2.4) * 0.12;
    }
  };
}

function makePortal(scene, colliders) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.8 });
  const stoneMat = new THREE.MeshStandardMaterial(Object.assign(pbr('cobble', 1, 2), { color: 0xb8b5ab, roughness: 1 }));
  [-1, 1].forEach((d) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 6.4, 10), stoneMat);
    col.position.set(d * 3.3, 3.2, 0); col.castShadow = true; g.add(col);
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.9, 1.1), stoneMat);
  top.position.y = 6.6; top.castShadow = true; g.add(top);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.28, 12, 40), goldMat);
  ring.position.y = 3.4; g.add(ring);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uOn: { value: 0 }, uA: { value: new THREE.Color(0x39d6c0) }, uB: { value: new THREE.Color(0x2a63bd) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uT; uniform float uOn; uniform vec3 uA; uniform vec3 uB;
      void main(){ vec2 p = vUv - 0.5; float r = length(p); float a = atan(p.y, p.x);
        float sw = sin(a * 5.0 + uT * 2.2 - r * 14.0) * 0.5 + 0.5;
        float sw2 = sin(a * 3.0 - uT * 1.4 + r * 9.0) * 0.5 + 0.5;
        vec3 c = mix(uB, uA, sw * 0.6 + sw2 * 0.4);
        float edge = smoothstep(0.5, 0.24, r);
        float alpha = edge * uOn;
        c += vec3(0.25) * pow(sw, 6.0) * uOn;
        gl_FragColor = vec4(c, alpha * 0.92); }`,
    transparent: true, side: THREE.DoubleSide, depthWrite: false
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.55, 40), mat);
  disc.position.y = 3.4;
  g.add(disc);
  const light = new THREE.PointLight(0x39d6c0, 0, 18, 2);
  light.position.set(0, 3.4, 1);
  g.add(light);

  const pos = new THREE.Vector3(CASTLE.x, 0.65, CASTLE.z - 18);
  g.position.copy(pos);
  scene.add(g);
  colliders.circles.push({ x: pos.x - 3.3, z: pos.z, r: 0.9 }, { x: pos.x + 3.3, z: pos.z, r: 0.9 });

  return {
    group: g, pos, unlocked: false, on: 0,
    unlock() { this.unlocked = true; },
    update(dt, t) {
      const target = this.unlocked ? 1 : 0;
      this.on += (target - this.on) * Math.min(1, dt * 2.2);
      mat.uniforms.uT.value = t;
      mat.uniforms.uOn.value = this.on;
      light.intensity = this.on * 26;
      ring.material.emissive = new THREE.Color(0xd4af37).multiplyScalar(this.on);
    }
  };
}

function makeRune(scene) {
  const g = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const outer = new THREE.Mesh(new THREE.RingGeometry(4.4, 5.0, 48), ringMat);
  outer.rotation.x = -Math.PI / 2;
  g.add(outer);
  const inner = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.45, 40), ringMat);
  inner.rotation.x = -Math.PI / 2;
  g.add(inner);
  const runes = new THREE.Group();
  const runeMat = new THREE.MeshBasicMaterial({ color: 0xffe9a3 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.9), runeMat);
    r.position.set(Math.cos(a) * 3.4, 0.03, Math.sin(a) * 3.4);
    r.rotation.y = -a;
    runes.add(r);
  }
  g.add(runes);
  const pos = new THREE.Vector3(CASTLE.x, terrainHeight(CASTLE.x, CASTLE.z + 33), CASTLE.z + 33);
  g.position.copy(pos);
  scene.add(g);
  return {
    group: g, pos, active: true,
    update(dt, t) {
      if (!this.active) { g.visible = false; return; }
      runes.rotation.y += dt * 0.55;
      ringMat.opacity = 0.55 + Math.sin(t * 2.4) * 0.22;
      g.position.y = pos.y + 0.04 + Math.sin(t * 1.7) * 0.03;
    }
  };
}

export function resolveCollisions(pos, radius, colliders) {
  for (const b of colliders.boxes) {
    const cx = clamp(pos.x, b.x1, b.x2), cz = clamp(pos.z, b.z1, b.z2);
    const dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius) {
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        pos.x = cx + (dx / d) * radius;
        pos.z = cz + (dz / d) * radius;
      } else {
        // جوه الصندوق: اطلع من أقرب حرف
        const l = pos.x - b.x1, r = b.x2 - pos.x, u = pos.z - b.z1, dn = b.z2 - pos.z;
        const mn = Math.min(l, r, u, dn);
        if (mn === l) pos.x = b.x1 - radius;
        else if (mn === r) pos.x = b.x2 + radius;
        else if (mn === u) pos.z = b.z1 - radius;
        else pos.z = b.z2 + radius;
      }
    }
  }
  for (const c of colliders.circles) {
    const dx = pos.x - c.x, dz = pos.z - c.z;
    const rr = radius + c.r;
    const d2 = dx * dx + dz * dz;
    if (d2 < rr * rr && d2 > 1e-6) {
      const d = Math.sqrt(d2);
      pos.x = c.x + (dx / d) * rr;
      pos.z = c.z + (dz / d) * rr;
    }
  }
  const dist = Math.hypot(pos.x, pos.z);
  if (dist > WORLD_R) { pos.x *= WORLD_R / dist; pos.z *= WORLD_R / dist; }
}

export function buildWorld(scene, quality) {
  const rnd = mulberry32(20270101);
  const colliders = { boxes: [], circles: [] };

  scene.fog = new THREE.Fog(0xd2e4fb, 60, quality.fogFar);
  const sky = makeSky(scene);
  const clouds = makeClouds(scene, quality);
  makeTerrain(scene);
  makePath(scene);
  makeMountains(scene, rnd);
  makeTrees(scene, quality.trees, rnd);
  makeRocks(scene, Math.round(quality.trees * 0.35), rnd);

  const hemi = new THREE.HemisphereLight(0xbcd8ff, 0x4a5a34, 0.85);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2d4, 2.6);
  sun.position.set(60, 95, 45);
  sun.castShadow = !!quality.shadows;
  if (quality.shadows) {
    sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
    const d = 46;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 220;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.035;
  }
  scene.add(sun);
  scene.add(sun.target);

  const castle = makeCastle(scene, colliders, quality);
  const village = makeVillage(scene, colliders, terrainHeight);
  const lake = makeLake(scene, colliders, terrainHeight);
  const gems = makeGems(scene, terrainHeight, rnd);
  const chests = makeHiddenChests(scene, colliders, terrainHeight);
  const race = makeRace(scene, terrainHeight);
  const levers = makeLeverPuzzle(scene, colliders, terrainHeight);
  /* المناطق المصرية بتتبني عند الحاجة (lazy) عشان التحميل يبقى أخف */
  const AREA_DEFS = [
    ['bazaar', 0, 92, () => makeBazaar(scene, colliders, terrainHeight, { x: 0, z: 92 })],
    ['harbor', 84, -40, () => makeHarbor(scene, colliders, terrainHeight, { x: 84, z: -40 })],
    ['temple', 130, 60, () => makeTemple(scene, colliders, terrainHeight, { x: 130, z: 60 })],
    ['oasis', -140, 60, () => makeOasis(scene, colliders, terrainHeight, { x: -140, z: 60 })],
    ['island', 84, -78, () => makeIsland(scene, colliders, terrainHeight, { x: 84, z: -78 })]
  ];
  const areas = {};
  function ensureAreas(x, z, force) {
    let built = 0;
    AREA_DEFS.forEach(([key, ax, az, build]) => {
      if (areas[key]) return;
      if (force || Math.hypot(x - ax, z - az) < 150) { areas[key] = build(); built++; }
    });
    return built;
  }
  ensureAreas(0, 28, true);
  const dayNight = makeDayNight(scene, sun, hemi);
  const sage = makeSage(scene);
  const chest = makeChest(scene, colliders);
  const portal = makePortal(scene, colliders);
  const rune = makeRune(scene);

  const sunOffset = new THREE.Vector3(60, 95, 45);
  return {
    colliders, sky, sun, hemi, castle, sage, chest, portal, rune,
    village, lake, gems, chests, race, levers, dayNight,
    areas, ensureAreas, isAreaBuilt: (k) => !!areas[k],
    heightAt: terrainHeight,
    followShadow(p) {
      sun.position.copy(p).add(sunOffset);
      sun.target.position.copy(p);
      sun.target.updateMatrixWorld();
    },
    update(dt, t) {
      castle.update(dt, t);
      sage.update(dt, t);
      chest.update(dt, t);
      portal.update(dt, t);
      rune.update(dt, t);
      gems.update(dt, t);
      chests.update(dt, t);
      race.update(dt, t);
      levers.update(dt);
      dayNight.update(dt, false);
      if (lake.water) lake.water.material.opacity = 0.88 + Math.sin(t * 0.8) * 0.05;
      clouds.rotation.y += dt * 0.004;
    }
  };
}
