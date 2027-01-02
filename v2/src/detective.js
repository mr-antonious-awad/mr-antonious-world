import * as THREE from 'three';

/* ============================================================
   لبس المحقق على موديل Quaternius Farmer (CC0) — بالاد
   ============================================================ */

function clothShell(pts, opts = {}) {
  const seg = opts.seg || 34, gap = opts.gap || 0;
  const folds = opts.folds || 0, foldN = opts.foldN || 9, zs = opts.zScale || 1;
  const verts = [], uvs = [], idx = [];
  const t0 = gap / 2, t1 = Math.PI * 2 - gap / 2;
  for (let i = 0; i < pts.length; i++) {
    const r = pts[i][0], y = pts[i][1];
    for (let j = 0; j <= seg; j++) {
      const th = t0 + (t1 - t0) * (j / seg);
      const f = 1 + folds * Math.sin(th * foldN + y * 2.4) + folds * 0.45 * Math.sin(th * (foldN * 2 + 3) - y * 1.7);
      verts.push(Math.sin(th) * r * f, y, Math.cos(th) * r * f * zs);
      uvs.push(j / seg, i / (pts.length - 1));
    }
  }
  for (let i = 0; i < pts.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function dressDetective(model) {
  const cloth = (col, rough = 0.94) => new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: 0.0, side: THREE.DoubleSide });
  const COAT = 0x1d2740;
  const COAT_DARK = 0x141b2e;
  const HAT = 0x2a2118;
  const BAND = 0xb8912f;

  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const H = box.max.y - box.min.y || 1;
  const y0 = box.min.y;

  // شيل قشة الفلاح
  const hidden = new THREE.MeshStandardMaterial({ visible: false });
  model.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const isHead = /head/i.test(o.name || '');
    const conv = (mt) => {
      const c = mt.clone();
      const n = (mt.name || '').toLowerCase();
      if (isHead && /beige/i.test(n)) return hidden;
      if (/skin/i.test(n)) c.color = new THREE.Color(0xc98d5f);
      else if (/eye|brow/i.test(n)) { /* سيبها */ }
      else c.color = new THREE.Color(0x2b3450);
      c.roughness = 0.95; c.metalness = 0;
      return c;
    };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    o.castShadow = true; o.receiveShadow = true;
  });

  const mesh = (geo, col, rough) => {
    const m = new THREE.Mesh(geo, cloth(col, rough));
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };

  const headObj = model.getObjectByName('Head');
  model.updateMatrixWorld(true);
  const hp = new THREE.Vector3(0, y0 + H * 0.885, 0);
  if (headObj) hp.setFromMatrixPosition(headObj.matrixWorld);
  const hx = hp.x, hy = hp.y, hz = hp.z;

  // بالطو طويل بكسرة قماش + ياقة
  const hemR = H * 0.150, waistR = H * 0.104, chestR = H * 0.134;
  const coatPts = [
    [hemR * 0.90, y0 + H * 0.030],
    [hemR, y0 + H * 0.070],
    [hemR * 0.98, y0 + H * 0.180],
    [hemR * 0.90, y0 + H * 0.300],
    [waistR * 1.06, y0 + H * 0.400],
    [waistR, y0 + H * 0.480],
    [waistR * 1.10, y0 + H * 0.590],
    [chestR, y0 + H * 0.670],
    [chestR * 0.78, y0 + H * 0.740],
    [H * 0.062, y0 + H * 0.790]
  ];
  const coat = mesh(clothShell(coatPts, { folds: 0.05, foldN: 12, zScale: 0.82, seg: 40 }), COAT);
  model.add(coat);

  // ياقة مقلوبة
  const collar = mesh(new THREE.TorusGeometry(H * 0.070, H * 0.014, 8, 22), COAT_DARK);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = y0 + H * 0.788;
  model.add(collar);

  // زراير ذهبية
  for (let i = 0; i < 3; i++) {
    const b = mesh(new THREE.SphereGeometry(H * 0.011, 10, 8), BAND, 0.4);
    b.position.set(0, y0 + H * (0.700 - i * 0.075), chestR * 0.92);
    model.add(b);
  }

  // حزام
  const belt = mesh(new THREE.TorusGeometry(waistR * 1.04, H * 0.016, 8, 26), COAT_DARK);
  belt.rotation.x = Math.PI / 2; belt.position.y = y0 + H * 0.487; belt.scale.z = 0.84;
  model.add(belt);
  const buckle = mesh(new THREE.BoxGeometry(H * 0.030, H * 0.024, H * 0.010), BAND, 0.35);
  buckle.position.set(0, y0 + H * 0.487, waistR * 0.86);
  model.add(buckle);

  // ياقة مقلوبة (لفاتين)
  [-1, 1].forEach((sx) => {
    const lap = mesh(new THREE.BoxGeometry(H * 0.030, H * 0.085, H * 0.008), COAT_DARK);
    lap.position.set(sx * H * 0.030, y0 + H * 0.712, chestR * 0.86);
    lap.rotation.z = sx * 0.34;
    lap.rotation.x = -0.12;
    model.add(lap);
  });

  // كتفين
  [-1, 1].forEach((sx) => {
    const sh = mesh(new THREE.SphereGeometry(H * 0.040, 12, 10), COAT, 0.5);
    sh.position.set(sx * chestR * 0.80, y0 + H * 0.760, 0);
    sh.scale.set(1.1, 0.8, 1.0);
    model.add(sh);
  });

  // أكمام
  const sleeve = (sx) => {
    const g = clothShell([
      [H * 0.050, H * 0.030], [H * 0.056, -H * 0.045], [H * 0.066, -H * 0.130],
      [H * 0.080, -H * 0.215], [H * 0.086, -H * 0.285]
    ], { folds: 0.07, foldN: 9, seg: 20, zScale: 0.92 });
    const m = mesh(g, COAT);
    m.position.set(sx * chestR * 0.94, y0 + H * 0.730, 0);
    m.rotation.z = sx * 0.11;
    return m;
  };
  model.add(sleeve(1)); model.add(sleeve(-1));

  // قبعة فيدورا: حافة + تاج + شريط
  const brim = mesh(new THREE.CylinderGeometry(H * 0.135, H * 0.135, H * 0.012, 24), HAT);
  brim.position.set(hx, hy + H * 0.098, hz);
  brim.rotation.z = 0.04;
  model.add(brim);
  const crown = mesh(clothShell([
    [H * 0.084, hy + H * 0.102],
    [H * 0.088, hy + H * 0.150],
    [H * 0.080, hy + H * 0.196],
    [H * 0.050, hy + H * 0.222],
    [H * 0.006, hy + H * 0.232]
  ], { folds: 0.012, foldN: 8, seg: 26, zScale: 0.94 }), HAT);
  crown.position.set(hx, 0, hz);
  model.add(crown);
  const band = mesh(new THREE.TorusGeometry(H * 0.086, H * 0.010, 8, 26), BAND, 0.5);
  band.rotation.x = Math.PI / 2;
  band.position.set(hx, hy + H * 0.118, hz);
  model.add(band);

  return model;
}
