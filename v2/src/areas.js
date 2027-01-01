import * as THREE from 'three';

/* ============================================================
   أماكن مصرية جديدة: السوق القديم، الميناء والفلوكة، المعبد القديم، الواحة
   كل حاجة مولّدة بالكود (مفيش أصول خارجية) — خفيفة على الموبايل
   ============================================================ */

const texLoader = new THREE.TextureLoader();

function cvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function canvasTex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ---------- تكستشر رمل ---------- */
function sandTex(rx = 10, ry = 10) {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#c8ab7a';
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const g = 190 + Math.random() * 50;
    x.fillStyle = `rgba(${g},${g * 0.87},${g * 0.63},${0.25 + Math.random() * 0.35})`;
    const r = 1 + Math.random() * 3.4;
    x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, r, 0, 6.283); x.fill();
  }
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = 'rgba(180,150,100,0.22)';
    x.lineWidth = 1 + Math.random() * 2;
    x.beginPath();
    const y0 = Math.random() * 256;
    x.moveTo(0, y0);
    x.bezierCurveTo(80, y0 + 12, 170, y0 - 12, 256, y0 + 4);
    x.stroke();
  }
  return canvasTex(c, rx, ry);
}

/* ---------- تكستشر قماش الخيام (خطوط مصرية) ---------- */
function clothTex() {
  const c = cvs(128, 128), x = c.getContext('2d');
  const cols = ['#b23a2e', '#f2e6c8', '#1f6f4a', '#f2e6c8'];
  for (let i = 0; i < 8; i++) {
    x.fillStyle = cols[i % cols.length];
    x.fillRect(0, i * 16, 128, 16);
  }
  x.fillStyle = 'rgba(0,0,0,0.14)';
  for (let i = 0; i < 128; i += 8) x.fillRect(i, 0, 1, 128);
  return canvasTex(c, 3, 1);
}

/* ---------- تكستشر حجر رملي بخرطوش ---------- */
function hieroTex() {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#cbb187';
  x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    x.fillStyle = `rgba(150,120,80,${Math.random() * 0.25})`;
    x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  x.strokeStyle = '#5d4a2c';
  x.fillStyle = '#5d4a2c';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const px = 18 + col * 38, py = 24 + row * 60;
      x.lineWidth = 2.4;
      const kind = Math.floor(Math.random() * 5);
      x.beginPath();
      if (kind === 0) { x.ellipse(px + 12, py + 18, 9, 14, 0, 0, 6.283); x.stroke(); }
      else if (kind === 1) { x.moveTo(px, py + 30); x.lineTo(px + 12, py); x.lineTo(px + 24, py + 30); x.stroke(); }
      else if (kind === 2) { x.rect(px + 2, py + 6, 20, 24); x.stroke(); x.beginPath(); x.moveTo(px + 12, py + 6); x.lineTo(px + 12, py + 30); x.stroke(); }
      else if (kind === 3) { x.arc(px + 12, py + 14, 7, 0, 6.283); x.stroke(); x.beginPath(); x.moveTo(px + 12, py + 21); x.lineTo(px + 12, py + 32); x.stroke(); }
      else { x.moveTo(px + 2, py + 10); x.bezierCurveTo(px + 10, py, px + 16, py + 26, px + 24, py + 14); x.stroke(); }
    }
  }
  return canvasTex(c, 1, 1);
}

/* ============================================================
   نخلة
   ============================================================ */
const palmMats = {};
function palmMaterials() {
  if (!palmMats.trunk) {
    palmMats.trunk = new THREE.MeshStandardMaterial({ color: 0x8a6b45, roughness: 0.95 });
    palmMats.leaf = new THREE.MeshStandardMaterial({ color: 0x3f7a34, roughness: 0.85, side: THREE.DoubleSide });
    palmMats.date = new THREE.MeshStandardMaterial({ color: 0xb5761f, roughness: 0.8 });
  }
  return palmMats;
}

export function makePalm(heightAt, x, z, scale = 1) {
  const M = palmMaterials();
  const g = new THREE.Group();
  const y = heightAt(x, z);
  g.position.set(x, y, z);
  const h = 7.6 * scale;
  const segs = 8;
  const bend = 0.16 * scale;
  for (let i = 0; i < segs; i++) {
    const r0 = (0.44 - i * 0.034) * scale;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(r0 * 0.9, r0, (h / segs) * 1.08, 9), M.trunk);
    seg.position.y = (i + 0.5) * (h / segs);
    seg.position.x = Math.sin(i * 0.4) * bend;
    seg.castShadow = true;
    g.add(seg);
  }
  const crown = new THREE.Group();
  crown.position.set(Math.sin(segs * 0.4) * bend, h - 0.1, 0);
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const len = (3.4 + (i % 3) * 0.5) * scale;
    const droop = 0.95 + (i % 2) * 0.18;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.46 * scale, len, 4, 1, true), M.leaf);
    frond.position.set(Math.cos(a) * len * 0.40, -0.3 - (i % 2) * 0.22, Math.sin(a) * len * 0.40);
    frond.rotation.z = Math.PI / 2 - droop;
    frond.rotation.y = -a;
    frond.castShadow = true;
    crown.add(frond);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.5;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.27 * scale, 8, 7), M.date);
    nut.position.set(Math.cos(a) * 0.55 * scale, -0.55, Math.sin(a) * 0.55 * scale);
    nut.castShadow = true;
    crown.add(nut);
  }
  g.add(crown);
  return g;
}

/* ---------- شوال توابل بشكل شوال حقيقي ---------- */
function makeSack(color, scale = 1) {
  const pts = [
    new THREE.Vector2(0.02, 0),
    new THREE.Vector2(0.30, 0.03),
    new THREE.Vector2(0.42, 0.26),
    new THREE.Vector2(0.40, 0.55),
    new THREE.Vector2(0.24, 0.74),
    new THREE.Vector2(0.13, 0.84),
    new THREE.Vector2(0.10, 0.90)
  ];
  const bag = new THREE.Mesh(new THREE.LatheGeometry(pts, 10),
    new THREE.MeshStandardMaterial({ color, roughness: 0.96 }));
  bag.scale.setScalar(scale);
  bag.castShadow = bag.receiveShadow = true;
  const grp = new THREE.Group();
  grp.add(bag);
  const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.10 * scale, 0.13 * scale, 0.12 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0xd8c9a6, roughness: 1 }));
  tie.position.y = 0.9 * scale;
  tie.castShadow = true;
  grp.add(tie);
  return grp;
}

/* ============================================================
   السوق القديم — خيام وقماش وفخار وتوابل
   ============================================================ */
export function makeBazaar(scene, colliders, heightAt, center) {
  const g = new THREE.Group();
  scene.add(g);
  const cx = center.x, cz = center.z;
  const CY = heightAt(cx, cz);

  const sandMat = new THREE.MeshStandardMaterial({ map: sandTex(9, 9), color: 0xac8d60, roughness: 1 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(34, 40), sandMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(cx, CY + 0.06, cz);
  ground.receiveShadow = true;
  g.add(ground);

  const cloth = new THREE.MeshStandardMaterial({ map: clothTex(), roughness: 0.9, side: THREE.DoubleSide });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6b4a2c, roughness: 0.9 });
  const clay = new THREE.MeshStandardMaterial({ color: 0xa9613c, roughness: 0.85 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 0.9 });
  const spiceCols = [0xc0392b, 0xd4a017, 0x8e5a1f, 0x6b8e23, 0xb5651d];

  // 6 أكشاك حوالين الساحة
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const r = 13 + (i % 2) * 2.5;
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    const y = heightAt(x, z);
    const stall = new THREE.Group();
    stall.position.set(x, y, z);
    stall.rotation.y = -a + Math.PI / 2;

    // منضدة
    const table = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.25, 1.5), wood);
    table.position.y = 1.05; table.castShadow = table.receiveShadow = true;
    stall.add(table);
    [-1.4, 1.4].forEach((sx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), wood);
      leg.position.set(sx, 0.52, 0);
      stall.add(leg);
    });
    // أعمدة + شمسية
    [-1.7, 1.7].forEach((sx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.1, 6), wood);
      post.position.set(sx, 1.55, -0.75);
      post.castShadow = true;
      stall.add(post);
    });
    // شمسية قماش بتتهدّل بين العمودين (فيها تجويف مش مستوى مسطح)
    const cg = new THREE.PlaneGeometry(4.4, 3.4, 10, 8);
    const cp = cg.attributes.position;
    for (let vi = 0; vi < cp.count; vi++) {
      const vx = cp.getX(vi), vy = cp.getY(vi);
      const sagX = 0.55 * (1 - Math.pow(vx / 2.2, 2));
      const sagY = 0.22 * Math.cos((vy / 1.7) * Math.PI * 0.5);
      cp.setZ(vi, sagX + sagY + Math.sin(vx * 2.1 + vy * 1.7) * 0.06);
    }
    cg.computeVertexNormals();
    const canopy = new THREE.Mesh(cg, cloth);
    canopy.rotation.x = -Math.PI / 2 + 0.12;
    canopy.position.set(0, 3.28, 0.1);
    canopy.castShadow = true;
    stall.add(canopy);
    // طراف القماش المتدلية من قدام
    const valance = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.55, 10, 1), cloth);
    valance.position.set(0, 3.0, 1.72);
    valance.castShadow = true;
    stall.add(valance);
    // بضاعة على المنضدة
    const kind = i % 3;
    if (kind === 0) {
      for (let k = 0; k < 5; k++) {
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.62, 10), clay);
        jar.position.set(-1.2 + k * 0.6, 1.5, 0);
        jar.castShadow = true;
        stall.add(jar);
      }
    } else if (kind === 1) {
      for (let k = 0; k < 4; k++) {
        const sack = makeSack(spiceCols[k % spiceCols.length], 0.95);
        sack.position.set(-1.15 + k * 0.76, 1.17, 0);
        sack.rotation.y = k * 0.7;
        stall.add(sack);
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.5, 8), cloth);
        roll.rotation.z = Math.PI / 2;
        roll.position.set(0, 1.28 + k * 0.42, 0);
        stall.add(roll);
      }
    }
    g.add(stall);
    colliders.circles.push({ x, z, r: 1.9 });
  }

  // بضائع وسط الساحة: صناديق وفخار وتوابل
  const mid = [
    { x: cx + 3, z: cz - 2 }, { x: cx - 4, z: cz + 3 }, { x: cx + 1, z: cz + 6 },
    { x: cx - 6, z: cz - 4 }, { x: cx + 7, z: cz + 2 }
  ];
  mid.forEach((p, i) => {
    const y = heightAt(p.x, p.z);
    if (i % 2 === 0) {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1, 1.2), crateMat);
      crate.position.set(p.x, y + 0.5, p.z);
      crate.rotation.y = i;
      crate.castShadow = crate.receiveShadow = true;
      g.add(crate);
      colliders.circles.push({ x: p.x, z: p.z, r: 0.9 });
    } else {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.62, 1.25, 12), clay);
      jar.position.set(p.x, y + 0.62, p.z);
      jar.castShadow = true;
      g.add(jar);
      colliders.circles.push({ x: p.x, z: p.z, r: 0.8 });
    }
  });

  // عربة خشب بحجرين
  const cart = new THREE.Group();
  const cartX = cx - 11, cartZ = cz + 9;
  cart.position.set(cartX, heightAt(cartX, cartZ), cartZ);
  cart.rotation.y = 0.6;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 1.7), wood);
  bed.position.y = 1.0; bed.castShadow = bed.receiveShadow = true;
  cart.add(bed);
  [-1, 1].forEach((side) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 0.12), wood);
    rail.position.set(0, 1.35, side * 0.8);
    cart.add(rail);
  });
  [-1.1, 1.1].forEach((wx) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.14, 8, 14), wood);
    wheel.position.set(wx, 0.62, 0.92);
    wheel.castShadow = true;
    cart.add(wheel);
    const wheel2 = wheel.clone();
    wheel2.position.z = -0.92;
    cart.add(wheel2);
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 6), wood);
  shaft.rotation.z = Math.PI / 2.4;
  shaft.position.set(2.2, 0.95, 0);
  cart.add(shaft);
  for (let k = 0; k < 3; k++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.75, 10), clay);
    jar.position.set(-1 + k * 0.9, 1.5, 0);
    jar.castShadow = true;
    cart.add(jar);
  }
  g.add(cart);
  colliders.circles.push({ x: cartX, z: cartZ, r: 2.2 });

  // حبل فوانيس معلّقة بين كشكين
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffd08a, emissive: 0xffa733, emissiveIntensity: 1.2 });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x7a6a4a, roughness: 1 });
  const a1 = 0.3, a2 = 0.3 + Math.PI / 3;
  const p1 = new THREE.Vector3(cx + Math.cos(a1) * 15, 0, cz + Math.sin(a1) * 15);
  const p2 = new THREE.Vector3(cx + Math.cos(a2) * 15, 0, cz + Math.sin(a2) * 15);
  const ropeMid = p1.clone().add(p2).multiplyScalar(0.5);
  const ropeLen = p1.distanceTo(p2);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, ropeLen, 5), ropeMat);
  rope.position.set(ropeMid.x, heightAt(ropeMid.x, ropeMid.z) + 3.4, ropeMid.z);
  rope.rotation.z = Math.PI / 2;
  rope.rotation.y = -Math.atan2(p2.z - p1.z, p2.x - p1.x);
  g.add(rope);
  for (let k = 1; k <= 3; k++) {
    const t = k / 4;
    const lx = p1.x + (p2.x - p1.x) * t, lz = p1.z + (p2.z - p1.z) * t;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lampMat);
    lamp.position.set(lx, heightAt(lx, lz) + 3.0, lz);
    g.add(lamp);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 4), ropeMat);
    chain.position.set(lx, heightAt(lx, lz) + 3.25, lz);
    g.add(chain);
  }

  // صرّاف/بائع وسط السوق + فانوس معلّق
  const stallCenter = new THREE.Group();
  stallCenter.position.set(cx, CY, cz + 1.5);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 1.4), wood);
  counter.position.y = 0.55;
  counter.castShadow = counter.receiveShadow = true;
  stallCenter.add(counter);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd08a, emissive: 0xffa733, emissiveIntensity: 1.1 }));
  lantern.position.set(0, 2.5, 0);
  stallCenter.add(lantern);
  const lampLight = new THREE.PointLight(0xffb14d, 8, 16, 2);
  lampLight.position.set(0, 2.4, 0);
  stallCenter.add(lampLight);
  g.add(stallCenter);
  colliders.circles.push({ x: cx, z: cz + 1.5, r: 1.7 });

  // نخل حوالين السوق
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * 6.283;
    const r = 20 + Math.random() * 10;
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    g.add(makePalm(heightAt, x, z, 0.85 + Math.random() * 0.35));
    colliders.circles.push({ x, z, r: 0.6 });
  }

  return { group: g, center: new THREE.Vector3(cx, CY, cz), standPos: new THREE.Vector3(cx, CY, cz + 3.4) };
}

/* ============================================================
   الميناء والفلوكة — رصيف خشب ومركب شراعي وشباك
   ============================================================ */
export function makeHarbor(scene, colliders, heightAt, center) {
  const g = new THREE.Group();
  scene.add(g);
  const cx = center.x, cz = center.z;
  const HY = heightAt(cx, cz);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6f5133, roughness: 0.92 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf3e7cd, roughness: 0.95, side: THREE.DoubleSide });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x9c8a63, roughness: 1 });

  // رصيف
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 26), woodMat);
  deck.position.set(cx, HY + 0.55, cz - 9);
  deck.castShadow = deck.receiveShadow = true;
  g.add(deck);
  for (let i = 0; i < 8; i++) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.4, 6), woodMat);
    post.position.set(cx - 1.7, HY - 0.9, cz + 3 - i * 3.2);
    g.add(post);
    const post2 = post.clone();
    post2.position.x = cx + 1.7;
    g.add(post2);
  }
  colliders.boxes.push({ x1: cx - 2.1, x2: cx + 2.1, z1: cz - 22, z2: cz + 4 });

  // فلوكة
  const boat = new THREE.Group();
  boat.position.set(cx + 8.5, HY - 0.5, cz - 17);
  boat.rotation.y = 0.15;
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.75, 9, 10, 1, false, 0, Math.PI), woodMat);
  hull.rotation.z = Math.PI / 2;
  hull.rotation.y = Math.PI / 2;
  hull.scale.set(1, 1, 0.62);
  hull.castShadow = true;
  boat.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 9, 6), woodMat);
  mast.position.set(0, 4.6, 0.2);
  mast.castShadow = true;
  boat.add(mast);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(6.2, 0.4);
  sailShape.lineTo(0.2, 8.4);
  sailShape.lineTo(0, 0);
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), sailMat);
  sail.position.set(0.1, 0.6, 0);
  sail.castShadow = true;
  boat.add(sail);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 6.4, 6), woodMat);
  boom.rotation.z = Math.PI / 2;
  boom.position.set(3.1, 0.8, 0);
  boat.add(boom);
  g.add(boat);
  colliders.circles.push({ x: cx + 8.5, z: cz - 17, r: 4.5 });

  // صناديق وشباك وبراميل على الرصيف
  for (let i = 0; i < 4; i++) {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, 1.1), woodMat);
    crate.position.set(cx - 1 + (i % 2) * 1.4, HY + 1.2, cz + 2 - i * 2.4);
    crate.rotation.y = i * 0.4;
    crate.castShadow = true;
    g.add(crate);
  }
  for (let i = 0; i < 2; i++) {
    const net = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2, 6, 4),
      new THREE.MeshStandardMaterial({ color: 0xd8cfae, roughness: 1, transparent: true, opacity: 0.85, side: THREE.DoubleSide, wireframe: true }));
    net.position.set(cx + 1.6, HY + 1.6, cz - 2 - i * 4);
    net.rotation.y = Math.PI / 2 + 0.2;
    g.add(net);
  }
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 10), woodMat);
  barrel.position.set(cx + 1.5, HY + 1.15, cz + 3.5);
  barrel.castShadow = true;
  g.add(barrel);

  // كوخ صغير عند بداية الرصيف
  const hut = new THREE.Group();
  hut.position.set(cx - 5, HY, cz + 7);
  const hutBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 3.6),
    new THREE.MeshStandardMaterial({ color: 0xd9c9a8, roughness: 1 }));
  hutBody.position.y = 1.4;
  hutBody.castShadow = hutBody.receiveShadow = true;
  hut.add(hutBody);
  const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.6, 4),
    new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 0.95 }));
  hutRoof.position.y = 3.6;
  hutRoof.rotation.y = Math.PI / 4;
  hutRoof.castShadow = true;
  hut.add(hutRoof);
  g.add(hut);
  colliders.circles.push({ x: cx - 5, z: cz + 7, r: 2.6 });

  // نخل على الشط
  for (let i = 0; i < 6; i++) {
    const x = cx - 14 + i * 5.5;
    const z = cz + 9 + Math.sin(i) * 3;
    g.add(makePalm(heightAt, x, z, 0.9 + Math.random() * 0.4));
    colliders.circles.push({ x, z, r: 0.6 });
  }

  return { group: g, center: new THREE.Vector3(cx, HY, cz), boatPos: new THREE.Vector3(cx + 8.5, HY, cz - 17) };
}

/* ============================================================
   المعبد القديم — أعمدة وجدار خرطوش وباب مقفول
   ============================================================ */
export function makeTemple(scene, colliders, heightAt, center) {
  const g = new THREE.Group();
  scene.add(g);
  const cx = center.x, cz = center.z;
  const TY = heightAt(cx, cz);

  const sand = new THREE.Mesh(new THREE.CircleGeometry(38, 40),
    new THREE.MeshStandardMaterial({ map: sandTex(10, 10), color: 0xab8c5f, roughness: 1 }));
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(cx, TY + 0.05, cz);
  sand.receiveShadow = true;
  g.add(sand);

  const stone = new THREE.MeshStandardMaterial({ color: 0xcdb489, roughness: 0.95 });
  const hieroT = hieroTex();
  const carved = new THREE.MeshStandardMaterial({ map: hieroT, bumpMap: hieroT, bumpScale: 0.45, roughness: 0.95, color: 0xd9c49a });

  // منصة
  const base = new THREE.Mesh(new THREE.BoxGeometry(24, 1.1, 20), stone);
  base.position.set(cx, TY + 0.55, cz);
  base.receiveShadow = base.castShadow = true;
  g.add(base);

  // صف أعمدة
  for (let i = 0; i < 6; i++) {
    const x = cx - 9 + (i % 3) * 9;
    const z = cz + (i < 3 ? 5 : -5);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.2, 9, 12), carved);
    col.position.set(x, TY + 5.6, z);
    col.castShadow = col.receiveShadow = true;
    g.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.7, 2.6), stone);
    cap.position.set(x, TY + 10.2, z);
    cap.castShadow = true;
    g.add(cap);
    colliders.circles.push({ x, z, r: 1.3 });
  }
  // عتبات فوق الأعمدة
  [5, -5].forEach((dz) => {
    const arch = new THREE.Mesh(new THREE.BoxGeometry(21, 1.2, 2.4), stone);
    arch.position.set(cx, TY + 11.1, cz + dz);
    arch.castShadow = true;
    g.add(arch);
  });

  // جدار الخرطوش + الباب المقفول
  const wall = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 1.4), carved);
  wall.position.set(cx, TY + 5.6, cz - 9);
  wall.castShadow = wall.receiveShadow = true;
  g.add(wall);
  colliders.boxes.push({ x1: cx - 10, x2: cx + 10, z1: cz - 9.7, z2: cz - 8.3 });

  const doorMat = new THREE.MeshStandardMaterial({ color: 0x3c2a1a, roughness: 0.85, metalness: 0.25 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.4, 0.5), doorMat);
  door.position.set(cx, TY + 3.3, cz - 8.1);
  g.add(door);
  const seal = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.18, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.3, emissive: 0x6b4a00, emissiveIntensity: 0.5 }));
  seal.position.set(cx, TY + 4.6, cz - 7.8);
  g.add(seal);

  // مسلّتان عند المدخل
  [-11, 11].forEach((dx) => {
    const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.25, 11, 4), stone);
    ob.position.set(cx + dx, TY + 5.6, cz + 10);
    ob.rotation.y = Math.PI / 4;
    ob.castShadow = true;
    g.add(ob);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.6, 4),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.35 }));
    tip.position.set(cx + dx, TY + 11.9, cz + 10);
    tip.rotation.y = Math.PI / 4;
    g.add(tip);
    colliders.circles.push({ x: cx + dx, z: cz + 10, r: 1.4 });
  });

  return { group: g, center: new THREE.Vector3(cx, TY, cz), doorPos: new THREE.Vector3(cx, TY, cz - 6.5) };
}

/* ============================================================
   الواحة والصحرا — رمل ونخل وبِركة
   ============================================================ */
export function makeOasis(scene, colliders, heightAt, center) {
  const g = new THREE.Group();
  scene.add(g);
  const cx = center.x, cz = center.z;
  const OY = heightAt(cx, cz);

  const sand = new THREE.Mesh(new THREE.CircleGeometry(52, 48),
    new THREE.MeshStandardMaterial({ map: sandTex(14, 14), color: 0x9c7f55, roughness: 1 }));
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(cx, OY + 0.04, cz);
  sand.receiveShadow = true;
  g.add(sand);

  // بركة الواحة
  const pool = new THREE.Mesh(new THREE.CircleGeometry(9, 32),
    new THREE.MeshStandardMaterial({ color: 0x1f6f8f, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.9 }));
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(cx + 4, OY + 0.3, cz - 3);
  g.add(pool);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(9, 0.7, 8, 30),
    new THREE.MeshStandardMaterial({ color: 0x9c8a63, roughness: 1 }));
  rim.rotation.x = -Math.PI / 2;
  rim.position.set(cx + 4, OY + 0.28, cz - 3);
  g.add(rim);
  colliders.circles.push({ x: cx + 4, z: cz - 3, r: 9.5 });

  // نخل حوالين البركة
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.4;
    const r = 13 + Math.random() * 6;
    const x = cx + 4 + Math.cos(a) * r, z = cz - 3 + Math.sin(a) * r;
    g.add(makePalm(heightAt, x, z, 0.95 + Math.random() * 0.45));
    colliders.circles.push({ x, z, r: 0.6 });
  }

  // كثبان رملية
  for (let i = 0; i < 7; i++) {
    const a = Math.random() * 6.283;
    const r = 22 + Math.random() * 16;
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    const dune = new THREE.Mesh(new THREE.SphereGeometry(4 + Math.random() * 4, 14, 10),
      new THREE.MeshStandardMaterial({ map: sandTex(2, 2), color: 0x7a5f3c, roughness: 1 }));
    dune.scale.set(1.6, 0.32, 1.3);
    dune.position.set(x, heightAt(x, z) + 0.2, z);
    dune.receiveShadow = true;
    g.add(dune);
  }

  return { group: g, center: new THREE.Vector3(cx, OY, cz), poolPos: new THREE.Vector3(cx + 4, OY, cz - 3) };
}

/* ============================================================
   ليل ونهار — الشمس والسماء والفوج بيتغيروا مع الوقت
   ============================================================ */

/* ---------------- جزيرة النيل ---------------- */
export function makeIsland(scene, colliders, heightAt, center) {
  const g = new THREE.Group();
  scene.add(g);
  const cx = center.x, cz = center.z;
  const topY = heightAt(cx, cz);

  // شط رملي
  const sandMat = new THREE.MeshStandardMaterial({ map: sandTex(3, 3), color: 0xae9063, roughness: 1 });
  const beach = new THREE.Mesh(new THREE.CircleGeometry(9.5, 36), sandMat);
  beach.rotation.x = -Math.PI / 2;
  beach.position.set(cx, topY + 0.06, cz);
  beach.receiveShadow = true;
  g.add(beach);

  // نخل حوالين الجزيرة
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2 + 0.4;
    const r = 7.5 + (i % 3) * 1.6;
    g.add(makePalm(heightAt, cx + Math.cos(ang) * r, cz + Math.sin(ang) * r, 0.8 + (i % 4) * 0.09));
  }

  // shrine صغير: 4 أعمدة + سقف + صندوق دهب
  const stoneMat = new THREE.MeshStandardMaterial({ map: hieroTex(), color: 0xe4d6b4, roughness: 1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9a521, metalness: 0.9, roughness: 0.28 });
  const shrine = new THREE.Group();
  shrine.position.set(cx, topY, cz - 5.2);
  for (let i = 0; i < 4; i++) {
    const px = (i < 2 ? -1 : 1) * 2.1, pz = (i % 2 === 0 ? -1 : 1) * 1.8;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 3.4, 10), stoneMat);
    col.position.set(px, 1.7, pz);
    col.castShadow = col.receiveShadow = true;
    shrine.add(col);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 4.8), stoneMat);
  roof.position.y = 3.6;
  roof.castShadow = true;
  shrine.add(roof);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.1), goldMat);
  chest.position.set(0, 0.5, 0);
  chest.castShadow = true;
  shrine.add(chest);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.22, 1.15), goldMat);
  lid.position.set(0, 1.08, -0.1);
  lid.rotation.x = -0.35;
  shrine.add(lid);
  g.add(shrine);
  colliders.circles.push({ x: cx, z: cz - 5.2, r: 3.2 });

  // فلوكة راسية على شط الجزيرة
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6f5133, roughness: 0.92 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf3e7cd, roughness: 0.95, side: THREE.DoubleSide });
  const boat = new THREE.Group();
  boat.position.set(cx + 8.5, topY - 1.1, cz + 5.5);
  boat.rotation.y = -0.5;
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.7, 8.5, 10, 1, false, 0, Math.PI), woodMat);
  hull.rotation.z = Math.PI / 2;
  hull.rotation.y = Math.PI / 2;
  hull.scale.set(1, 1, 0.6);
  hull.castShadow = true;
  boat.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 8, 6), woodMat);
  mast.position.set(0, 4.1, 0.2);
  boat.add(mast);
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(5.6, 0.3);
  sailShape.lineTo(0.2, 7.4);
  sailShape.lineTo(0, 0);
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), sailMat);
  sail.position.set(0.1, 0.6, 0.3);
  sail.rotation.y = Math.PI / 2;
  sail.castShadow = true;
  boat.add(sail);
  g.add(boat);

  return { group: g, center: new THREE.Vector3(cx, topY, cz), boat };
}

export function makeDayNight(scene, sun, hemi) {
  const dayColor = new THREE.Color(0xfff2d4);
  const duskColor = new THREE.Color(0xff9d5c);
  const nightColor = new THREE.Color(0x8fa6d8);
  const fogDay = new THREE.Color(0xd2e4fb);
  const fogNight = new THREE.Color(0x1a2540);
  const sky = scene.userData.skyMat || null;
  const state = { t: 0.32, speed: 1 / 420 }; // يوم كامل ≈ 7 دقايق
  return {
    state,
    update(dt, paused) {
      if (!paused) state.t = (state.t + dt * state.speed) % 1;
      const a = state.t;
      const day = Math.max(0, Math.sin(a * Math.PI * 2 - Math.PI / 2) * -1);
      const sunAngle = a * Math.PI * 2;
      const height = Math.sin(sunAngle);
      sun.position.set(Math.cos(sunAngle) * 120, Math.max(-20, height * 130), 60);
      sun.intensity = 0.5 + Math.max(0, height) * 2.2;
      const dusk = Math.max(0, 1 - Math.abs(height) * 4);
      sun.color.copy(dayColor).lerp(duskColor, dusk);
      hemi.intensity = 0.34 + Math.max(0, height) * 0.7;
      hemi.color.setHex(height > 0 ? 0xbcd8ff : 0x24324f);
      if (scene.fog) {
        scene.fog.color.copy(fogNight).lerp(fogDay, Math.max(0, height));
        scene.fog.near = 40 + Math.max(0, height) * 20;
      }
      if (sky && sky.uniforms && sky.uniforms.topColor) {
        sky.uniforms.topColor.value.copy(new THREE.Color(0x0a1230)).lerp(new THREE.Color(0x2f6fd0), Math.max(0, height));
      }
      return { day: Math.max(0, height), night: 1 - Math.max(0, height) };
    }
  };
}
