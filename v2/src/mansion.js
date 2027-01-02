/* ============================================================
   MYSTERY CASE — القصر: بهو الدخول (مشهد مستقل تمامًا)
   ============================================================ */
import * as THREE from 'three';

/* ---------- تكستشرات إجرائية (بدون أي تحميل) ---------- */
function cvs(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function marbleTex() {
  const c = cvs(512, 512), x = c.getContext('2d');
  x.fillStyle = '#e9e4d8'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = `rgba(${120 + Math.random() * 60},${118 + Math.random() * 55},${112 + Math.random() * 50},${0.10 + Math.random() * 0.22})`;
    x.lineWidth = 0.6 + Math.random() * 2.4;
    x.beginPath();
    let px = Math.random() * 512, py = Math.random() * 512;
    x.moveTo(px, py);
    for (let k = 0; k < 7; k++) { px += (Math.random() - 0.5) * 150; py += (Math.random() - 0.5) * 150; x.lineTo(px, py); }
    x.stroke();
  }
  // فواصل البلاط
  x.strokeStyle = 'rgba(120,110,95,.35)'; x.lineWidth = 2;
  x.strokeRect(0, 0, 256, 256); x.strokeRect(256, 0, 256, 256);
  x.strokeRect(0, 256, 256, 256); x.strokeRect(256, 256, 256, 256);
  return tex(c, 6, 6);
}
function woodTex() {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#3a2317'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const y = Math.random() * 256;
    x.strokeStyle = `rgba(${20 + Math.random() * 40},${12 + Math.random() * 26},${8 + Math.random() * 18},${0.25 + Math.random() * 0.5})`;
    x.lineWidth = 0.7 + Math.random() * 2.2;
    x.beginPath(); x.moveTo(0, y);
    for (let k = 0; k <= 8; k++) x.lineTo(k * 32, y + Math.sin(k * 1.7 + i) * 2.5);
    x.stroke();
  }
  return tex(c, 3, 3);
}
function plasterTex() {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#cbb99c'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const g = 170 + Math.random() * 60 | 0;
    x.fillStyle = `rgba(${g},${g - 12},${g - 34},${0.05 + Math.random() * 0.12})`;
    x.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
  }
  return tex(c, 4, 4);
}
function wallpaperTex() {
  const c = cvs(256, 256), x = c.getContext('2d');
  x.fillStyle = '#1d2b30'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(201,162,74,.20)'; x.lineWidth = 1.6;
  for (let gy = 0; gy < 2; gy++) for (let gx = 0; gx < 2; gx++) {
    const ox = gx * 128, oy = gy * 128;
    x.beginPath();
    x.moveTo(ox + 64, oy + 12);
    x.bezierCurveTo(ox + 118, oy + 40, ox + 118, oy + 88, ox + 64, oy + 116);
    x.bezierCurveTo(ox + 10, oy + 88, ox + 10, oy + 40, ox + 64, oy + 12);
    x.stroke();
    x.beginPath(); x.arc(ox + 64, oy + 64, 14, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.moveTo(ox + 64, oy + 30); x.lineTo(ox + 64, oy + 98); x.stroke();
  }
  return tex(c, 5, 3);
}
function glowSprite(color) {
  const c = cvs(128, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, color); g.addColorStop(0.35, color.replace('1)', '.45)')); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
}
function carpetTex() {
  const c = cvs(256, 512), x = c.getContext('2d');
  x.fillStyle = '#6d1a1a'; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 3000; i++) {
    x.fillStyle = `rgba(${90 + Math.random() * 60},${18 + Math.random() * 20},${18 + Math.random() * 18},${0.2 + Math.random() * 0.4})`;
    x.fillRect(Math.random() * 256, Math.random() * 512, 1.6, 1.6);
  }
  x.strokeStyle = '#c9a24a'; x.lineWidth = 7; x.strokeRect(12, 12, 232, 488);
  x.strokeStyle = 'rgba(201,162,74,.65)'; x.lineWidth = 3; x.strokeRect(26, 26, 204, 460);
  for (let i = 0; i < 12; i++) {
    x.beginPath(); x.arc(128, 40 + i * 40, 7, 0, Math.PI * 2);
    x.strokeStyle = 'rgba(201,162,74,.45)'; x.stroke();
  }
  return tex(c, 1, 4);
}
function portraitTex(seed) {
  const c = cvs(256, 320), x = c.getContext('2d');
  const g = x.createRadialGradient(128, 120, 20, 128, 170, 240);
  g.addColorStop(0, '#4a4030'); g.addColorStop(0.55, '#2a2318'); g.addColorStop(1, '#0d0c0a');
  x.fillStyle = g; x.fillRect(0, 0, 256, 320);
  // جسم
  x.fillStyle = '#1d2734';
  x.beginPath(); x.moveTo(38, 320); x.quadraticCurveTo(128, 168, 218, 320); x.fill();
  // رقبة + وش
  x.fillStyle = '#c69a72';
  x.beginPath(); x.ellipse(128, 118, 26, 32, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.rect(116, 140, 24, 22); x.fill();
  // شعر
  x.fillStyle = '#20160f';
  x.beginPath(); x.ellipse(128, 96, 29, 24, 0, Math.PI, Math.PI * 2); x.fill();
  // إضاءة دافية على الوش
  x.fillStyle = 'rgba(255,214,150,.22)';
  x.beginPath(); x.ellipse(118, 112, 14, 18, 0, 0, Math.PI * 2); x.fill();
  // ياقة
  x.fillStyle = '#e8dfc8';
  x.beginPath(); x.moveTo(104, 160); x.lineTo(128, 186); x.lineTo(152, 160); x.lineTo(146, 154); x.lineTo(128, 172); x.lineTo(110, 154); x.fill();
  // ظل عام
  const v = x.createRadialGradient(128, 160, 60, 128, 160, 210);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
  x.fillStyle = v; x.fillRect(0, 0, 256, 320);
  return tex(c, 1, 1);
}

/* ---------- المشهد ---------- */
export function buildMansion(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0c1220, 0.014);

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 220);
  camera.position.set(0, 2.35, 13.5);

  /* ---------- مواد ---------- */
  const M = {
    floor: new THREE.MeshStandardMaterial({ map: marbleTex(), roughness: 0.22, metalness: 0.06, color: 0xf2eee4 }),
    carpet: new THREE.MeshStandardMaterial({ map: carpetTex(), roughness: 0.92, metalness: 0 }),
    wood: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.72, metalness: 0.04, color: 0x8a6a4c }),
    woodDark: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.65, metalness: 0.06, color: 0x5a4130 }),
    plaster: new THREE.MeshStandardMaterial({ map: plasterTex(), roughness: 0.95, metalness: 0, color: 0xc2b49a }),
    wallpaper: new THREE.MeshStandardMaterial({ map: wallpaperTex(), roughness: 0.9, metalness: 0.02 }),
    panel: new THREE.MeshStandardMaterial({ map: woodTex(), roughness: 0.55, metalness: 0.05, color: 0x9a7147 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd8b26a, roughness: 0.28, metalness: 0.95 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.7, metalness: 0.05 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.9 }),
    velvet: new THREE.MeshStandardMaterial({ color: 0x6d1a1a, roughness: 0.95 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.2 })
  };

  const box = (w, h, d, mat, x, y, z, opt = {}) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = opt.cast !== false; m.receiveShadow = opt.recv !== false;
    scene.add(m); return m;
  };

  const HALL = { hw: 11, hd: 15, h: 11 };

  /* ---------- أرضية + سجادة ---------- */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.hw * 2, HALL.hd * 2), M.floor);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 26), M.carpet);
  carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.012, 0); carpet.receiveShadow = true;
  scene.add(carpet);

  /* ---------- سقف ---------- */
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HALL.hw * 2, HALL.hd * 2), M.plaster);
  ceil.rotation.x = Math.PI / 2; ceil.position.y = HALL.h; scene.add(ceil);
  // كرانيش
  box(HALL.hw * 2, 0.5, 0.5, M.plaster, 0, HALL.h - 0.35, -HALL.hd + 0.25);
  box(HALL.hw * 2, 0.5, 0.5, M.plaster, 0, HALL.h - 0.35, HALL.hd - 0.25);

  /* ---------- حيطة خلفية + درج ---------- */
  const backZ = -HALL.hd;
  // حيطة خلفية بحنية
  box(HALL.hw * 2, HALL.h, 0.6, M.plaster, 0, HALL.h / 2, backZ - 0.3);
  // ورق حائط + بانوهات على الحيطة الخلفية
  box(HALL.hw * 2 - 0.4, HALL.h - 3.2, 0.08, M.wallpaper, 0, 3.2 + (HALL.h - 3.2) / 2, backZ + 0.02, { cast: false });
  box(HALL.hw * 2 - 0.4, 3.0, 0.12, M.panel, 0, 1.5, backZ + 0.04, { cast: false });
  for (let px2 = -10; px2 <= 10; px2 += 2.6) {
    box(0.1, 2.6, 0.06, M.woodDark, px2, 1.5, backZ + 0.11, { cast: false });
  }
  box(HALL.hw * 2 - 0.4, 0.36, 0.2, M.woodDark, 0, 0.18, backZ + 0.08, { cast: false });
  box(HALL.hw * 2 - 0.4, 0.12, 0.2, M.woodDark, 0, 3.06, backZ + 0.08, { cast: false });
  box(HALL.hw * 2 - 0.4, 0.08, 0.18, M.gold, 0, 3.15, backZ + 0.09, { cast: false });

  // درج كبير: 14 درجة عرض 8
  const steps = 14, rise = 0.28, run = 0.42, sw = 8.4;
  for (let i = 0; i < steps; i++) {
    box(sw, rise, run, M.stone, 0, rise / 2 + i * rise, backZ + 5.2 - i * run);
    // نوزينج خشب + شفة
    box(sw + 0.1, 0.06, run + 0.12, M.woodDark, 0, rise + i * rise + 0.03, backZ + 5.2 - i * run + 0.04, { cast: false });
  }
  // بسط الدرج (سجادة حمراء)
  for (let i = 0; i < steps; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(2.6, run + 0.02), M.carpet);
    c.rotation.x = -Math.PI / 2; c.position.set(0, i * rise + rise + 0.006, backZ + 5.2 - i * run);
    scene.add(c);
  }
  // سقيفة الدرج
  box(sw + 1.4, 0.4, 6.4, M.woodDark, 0, steps * rise - 0.2, backZ + 3.0, { cast: true });

  // درابزين
  const railMat = M.woodDark;
  [-1, 1].forEach((sx) => {
    for (let i = 0; i < steps; i += 1) {
      const h = 1.0;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, h, 8), railMat);
      post.position.set(sx * (sw / 2 + 0.12), i * rise + h / 2, backZ + 5.2 - i * run);
      post.castShadow = true; scene.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, steps * run + 0.6), railMat);
    rail.position.set(sx * (sw / 2 + 0.12), steps * rise * 0.5 + 1.05, backZ + 5.2 - (steps * run) / 2 + 0.3);
    rail.rotation.x = Math.atan2(steps * rise, steps * run);
    rail.castShadow = true; scene.add(rail);
    // عمود البداية
    const newel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.5, 12), railMat);
    newel.position.set(sx * (sw / 2 + 0.12), 0.75, backZ + 5.5); newel.castShadow = true; scene.add(newel);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), M.gold);
    knob.position.set(sx * (sw / 2 + 0.12), 1.6, backZ + 5.5); scene.add(knob);
  });

  /* ---------- أعمدة ---------- */
  const colZ = [7.5, 2.0, -3.5];
  colZ.forEach((z) => {
    [-1, 1].forEach((sx) => {
      const x = sx * (HALL.hw - 1.9);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, HALL.h - 0.9, 20), M.stone);
      shaft.position.set(x, (HALL.h - 0.9) / 2 + 0.25, z); shaft.castShadow = true; shaft.receiveShadow = true;
      scene.add(shaft);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.3, 1.25), M.stone);
      cap.position.set(x, HALL.h - 0.75, z); cap.castShadow = true; scene.add(cap);
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.25, 1.15), M.stone);
      base.position.set(x, 0.12, z); base.receiveShadow = true; scene.add(base);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.035, 6, 20), M.gold);
      ring.rotation.x = Math.PI / 2; ring.position.set(x, HALL.h - 1.0, z); scene.add(ring);
    });
  });

  /* ---------- لوحات حقيقية (Public Domain) ---------- */
  const portraitTexures = [];
  const pLoader = new THREE.TextureLoader();
  for (let i = 0; i < 5; i++) {
    const t = pLoader.load('../assets/case/portraits/p' + i + '.jpg');
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    portraitTexures.push(t);
  }

  /* ---------- حوائط جانبية بخشب + بورتريهات + أبواب ---------- */
  [-1, 1].forEach((sx) => {
    const x = sx * HALL.hw;
    // حيطة: ورق حائط فوق + بانوهات خشب تحت
    box(0.6, HALL.h, HALL.hd * 2, M.plaster, x + sx * 0.3, HALL.h / 2, 0, { cast: false });
    box(0.1, HALL.h - 3.2, HALL.hd * 2 - 0.2, M.wallpaper, x - sx * 0.03, 3.2 + (HALL.h - 3.2) / 2, 0, { cast: false });
    // بانوهات خشب (وزرة)
    box(0.14, 3.0, HALL.hd * 2 - 0.2, M.panel, x - sx * 0.05, 1.5, 0, { cast: false });
    // عروق البانوهات
    for (let pz = -13; pz <= 13; pz += 2.6) {
      box(0.06, 2.6, 0.1, M.woodDark, x - sx * 0.12, 1.5, pz, { cast: false });
    }
    // سكرتير (بازة) + شريط الكرسي
    box(0.24, 0.36, HALL.hd * 2 - 0.2, M.woodDark, x - sx * 0.08, 0.18, 0, { cast: false });
    box(0.24, 0.12, HALL.hd * 2 - 0.2, M.woodDark, x - sx * 0.08, 3.06, 0, { cast: false });
    // إطار دهبي فوق البانوهات
    box(0.2, 0.08, HALL.hd * 2 - 0.2, M.gold, x - sx * 0.07, 3.15, 0, { cast: false });
    // كرنيس
    box(0.26, 0.24, HALL.hd * 2 - 0.2, M.plaster, x - sx * 0.07, HALL.h - 0.2, 0, { cast: false });

    // أبواب جانبية (مكتبة / دراسة)
    [6.0, -4.0].forEach((z, i) => {
      const frame = box(0.34, 4.2, 2.6, M.woodDark, x - sx * 0.02, 2.1, z, { cast: false });
      const door = box(0.16, 3.8, 2.1, M.wood, x - sx * 0.16, 1.9, z, { cast: false });
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), M.gold);
      handle.position.set(x - sx * 0.28, 1.95, z + 0.7); scene.add(handle);
      // عتبة دهبية + كواسر
      box(0.34, 0.14, 2.9, M.gold, x - sx * 0.05, 4.25, z, { cast: false });
      box(0.3, 4.3, 0.16, M.woodDark, x - sx * 0.05, 2.15, z + 1.28, { cast: false });
      box(0.3, 4.3, 0.16, M.woodDark, x - sx * 0.05, 2.15, z - 1.28, { cast: false });
    });

    // بانوهات بارزة
    for (let pz = -12; pz <= 12; pz += 3.2) {
      const pan = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.6, 2.4), M.plaster);
      pan.position.set(x - sx * 0.02, 6.4, pz);
      pan.castShadow = false; pan.receiveShadow = true; scene.add(pan);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.8, 0.09), M.gold);
      trim.position.set(x - sx * 0.05, 6.4, pz); scene.add(trim);
    }

    // بورتريهات
    [[9.2, 2.4], [0.5, 2.4], [-9.0, 2.4]].forEach(([z, y], i) => {
      const w = 1.9, h = 2.4;
      const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map: portraitTexures[(i + (sx > 0 ? 3 : 0)) % portraitTexures.length], roughness: 0.82, metalness: 0.02 }));
      art.position.set(x - sx * 0.20, y, z); art.rotation.y = -sx * Math.PI / 2;
      scene.add(art);
      const fw = 0.16, ft = 0.13;
      [[0, (h + fw) / 2, w + fw], [0, -(h + fw) / 2, w + fw]].forEach(([dx, dy, len]) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(ft, fw, len), M.gold);
        bar.position.set(x - sx * 0.05, y + dy, z); scene.add(bar);
      });
      [[-(w + fw) / 2, 0, h + fw], [(w + fw) / 2, 0, h + fw]].forEach(([dz, dy, len]) => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(ft, len, fw), M.gold);
        bar.position.set(x - sx * 0.05, y, z + dz); scene.add(bar);
      });
    });
  });

  /* ---------- شبابيك عالية + قمر ---------- */
  const winZ = -HALL.hd + 0.1;
  [-1, 1].forEach((sx) => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.2), M.glass);
    g.position.set(sx * 6.2, 7.4, winZ + 0.35); scene.add(g);
    const fr = new THREE.Mesh(new THREE.BoxGeometry(3.6, 5.6, 0.2), M.woodDark);
    fr.position.set(sx * 6.2, 7.4, winZ + 0.25); scene.add(fr);
    // تقسيمات
    for (let i = -1; i <= 1; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 5.2, 0.12), M.woodDark);
      b.position.set(sx * 6.2 + i * 1.05, 7.4, winZ + 0.32); scene.add(b);
    }
    const hb = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.09, 0.12), M.woodDark);
    hb.position.set(sx * 6.2, 7.4, winZ + 0.32); scene.add(hb);
  });

  const stairLight = new THREE.PointLight(0xffcf9a, 26, 24, 2);
  stairLight.position.set(0, 6.2, backZ + 6.5);
  scene.add(stairLight);

  /* ---------- عروق السقف ---------- */
  for (let z = -12; z <= 12; z += 6) {
    box(HALL.hw * 2 - 0.4, 0.35, 0.35, M.woodDark, 0, HALL.h - 0.2, z, { cast: false });
  }

  /* ---------- نجفة ---------- */
  const chand = new THREE.Group();
  chand.position.set(0, HALL.h - 3.0, 1.0);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.4, 6), M.gold);
  chain.position.y = -1.2; chand.add(chain);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 8, 28), M.gold);
  ring.rotation.x = Math.PI / 2; ring.position.y = -2.5; chand.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 8, 24), M.gold);
  ring2.rotation.x = Math.PI / 2; ring2.position.y = -2.05; chand.add(ring2);
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffcf8a, emissiveIntensity: 3.2 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 ? 1.15 : 0.66;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bulbMat);
    b.position.set(Math.cos(a) * r, i % 2 ? -2.42 : -1.98, Math.sin(a) * r);
    chand.add(b);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), M.gold);
    arm.position.set(Math.cos(a) * r, (i % 2 ? -2.75 : -2.3), Math.sin(a) * r);
    chand.add(arm);
  }
  const chGlow = glowSprite('rgba(255,200,130,1)');
  chGlow.scale.set(5.5, 5.5, 1); chGlow.position.set(0, -2.4, 0); chand.add(chGlow);
  scene.add(chand);

  /* ---------- لمبات حيطة ---------- */
  const sconceMat = new THREE.MeshStandardMaterial({ color: 0xffe0b0, emissive: 0xffb066, emissiveIntensity: 2.4 });
  [[-1, 4.2], [1, 4.2], [-1, -1.2], [1, -1.2]].forEach(([sx, z]) => {
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.24), M.gold);
    plate.position.set(sx * (HALL.hw - 0.12), 4.0, z); g.add(plate);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), sconceMat);
    bulb.position.set(sx * (HALL.hw - 0.3), 4.05, z); g.add(bulb);
    const gl = glowSprite('rgba(255,170,90,1)');
    gl.scale.set(2.2, 2.2, 1); gl.position.copy(bulb.position); g.add(gl);
    scene.add(g);
  });

  /* ---------- ترابيزات صغيرة وشمع ---------- */
  [[-1, 5.2], [1, 5.2], [-1, -1.5], [1, -1.5]].forEach(([sx, z]) => {
    const t = new THREE.Group();
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 16), M.woodDark);
    top.position.y = 0.95; top.castShadow = true; t.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.95, 10), M.woodDark);
    leg.position.y = 0.47; t.add(leg);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.06, 14), M.woodDark);
    foot.position.y = 0.03; t.add(foot);
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 0.6 }));
    c1.position.set(0.12, 1.13, 0); t.add(c1);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb055, emissiveIntensity: 3 }));
    flame.position.set(0.12, 1.30, 0); flame.scale.y = 1.6; t.add(flame);
    const pl = new THREE.PointLight(0xffb266, 4.5, 6, 2);
    pl.position.set(0.12, 1.34, 0); t.add(pl);
    t.position.set(sx * (HALL.hw - 2.6), 0, z);
    scene.add(t);
  });

  /* ---------- إضاءة ---------- */
  scene.add(new THREE.AmbientLight(0x2f3c58, 0.95));
  const hemi = new THREE.HemisphereLight(0x4a6296, 0x241a12, 0.95);
  scene.add(hemi);

  const moon = new THREE.DirectionalLight(0x9ab8ff, 1.9);
  moon.position.set(-8, 16, -20);
  moon.target.position.set(0, 2, -6);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  const d = 16;
  moon.shadow.camera.left = -d; moon.shadow.camera.right = d;
  moon.shadow.camera.top = d; moon.shadow.camera.bottom = -d;
  moon.shadow.camera.near = 1; moon.shadow.camera.far = 60;
  moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.04;
  scene.add(moon); scene.add(moon.target);

  const chLight = new THREE.PointLight(0xffbe7a, 72, 46, 2);
  chLight.position.set(0, HALL.h - 4.6, 1.0);
  scene.add(chLight);
  const chLight2 = new THREE.PointLight(0xffd9a8, 18, 20, 2);
  chLight2.position.set(0, HALL.h - 5.0, 1.0);
  scene.add(chLight2);

  [[-1, 4.2], [1, 4.2], [-1, -1.2], [1, -1.2]].forEach(([sx, z]) => {
    const p = new THREE.PointLight(0xff9c4e, 20, 16, 2);
    p.position.set(sx * (HALL.hw - 0.5), 4.0, z);
    scene.add(p);
  });

  // ضوء دافي من عند الباب الرئيسي (فانوس برة)
  const doorGlow = new THREE.PointLight(0xffb570, 20, 20, 2);
  doorGlow.position.set(0, 3.2, HALL.hd - 1.2);
  scene.add(doorGlow);

  /* ---------- باب رئيسي (ورا الكاميرا) ---------- */
  box(9, 6.4, 0.5, M.woodDark, 0, 3.2, HALL.hd - 0.1, { cast: false });
  box(9.4, 0.3, 0.7, M.gold, 0, 6.55, HALL.hd - 0.1, { cast: false });
  [-1, 1].forEach((sx) => {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), M.gold);
    h.position.set(sx * 0.45, 3.1, HALL.hd - 0.45); scene.add(h);
  });

  /* ---------- تراب في النور ---------- */
  const dustGeo = new THREE.BufferGeometry();
  const N = 500, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 20;
    pos[i * 3 + 1] = Math.random() * 9 + 0.4;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 26;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xffe0b0, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  scene.add(dust);

  /* ---------- رندر ---------- */
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  let last = performance.now(), t0 = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; t0 += dt;
    dust.rotation.y = t0 * 0.02;
    dust.position.y = Math.sin(t0 * 0.25) * 0.12;
    chLight.intensity = 26 + Math.sin(t0 * 3.1) * 0.8 + Math.sin(t0 * 7.7) * 0.4;
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return { scene, camera, renderer, THREE };
}

/* ============================================================
   الشخصية: إنسان واقعي (Mixamo Soldier, CC — three.js examples)
   + بالطو وبرنيطة محقق فوقه
   ============================================================ */
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function loadDetective(scene, url) {
  const loader = new GLTFLoader();
  const gltf = await new Promise((res, rej) => loader.load(url, res, undefined, rej));
  const model = gltf.scene;
  model.updateWorldMatrix(true, true);

  const bb = new THREE.Box3().setFromObject(model);
  const H = bb.max.y - bb.min.y || 1.8;
  const size = new THREE.Vector3(); bb.getSize(size);

  // بنشيل أي حاجة مش محتاجينها ونحط بالطو
  const COAT = new THREE.MeshStandardMaterial({ color: 0x1b2436, roughness: 0.78, metalness: 0.04 });
  const COAT_D = new THREE.MeshStandardMaterial({ color: 0x141a28, roughness: 0.7 });
  const GOLD = new THREE.MeshStandardMaterial({ color: 0xd8b26a, roughness: 0.3, metalness: 0.9 });
  const HAT = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.85 });

  model.traverse((o) => {
    if (o.isMesh && /pack|bag|pouch|gear|vest|strap/i.test(o.name || '')) o.visible = false;
  });

  const group = new THREE.Group();
  group.add(model);

  // رأس: نشوف مكان عظمة الرأس لو موجودة، وإلا نستخدم نسبة من الطول
  let headY = H * 0.92;
  model.traverse((o) => {
    if (o.isBone && /head/i.test(o.name)) {
      const v = new THREE.Vector3(); o.getWorldPosition(v);
      headY = v.y - bb.min.y;
    }
  });

  const hemY = H * 0.21, waistY = H * 0.58, chestY = H * 0.76;
  const hemR = H * 0.150, waistR = H * 0.120, chestR = H * 0.138;

  // جسم البالطو: مخروط مقطوع
  const coatGeo = new THREE.CylinderGeometry(chestR, hemR, chestY - hemY + H * 0.03, 20, 1, true);
  const coat = new THREE.Mesh(coatGeo, COAT);
  coat.position.y = (chestY + hemY) / 2;
  coat.castShadow = true; coat.receiveShadow = true;
  coat.scale.z = 0.80;
  group.add(coat);

  // كتفين
  [-1, 1].forEach((sx) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(H * 0.040, 14, 12), COAT);
    sh.position.set(sx * chestR * 0.78, chestY + H * 0.005, 0);
    sh.scale.set(1.15, 0.85, 1);
    sh.castShadow = true; group.add(sh);
  });

  // أكمام
  [-1, 1].forEach((sx) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.036, H * 0.044, H * 0.36, 12), COAT);
    arm.position.set(sx * (chestR * 0.94), chestY - H * 0.16, 0);
    arm.rotation.z = sx * 0.10;
    arm.castShadow = true; group.add(arm);
  });

  // حزام
  const belt = new THREE.Mesh(new THREE.TorusGeometry(waistR * 1.05, H * 0.014, 8, 24), COAT_D);
  belt.rotation.x = Math.PI / 2; belt.position.y = waistY; belt.scale.z = 0.82;
  group.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(H * 0.032, H * 0.026, H * 0.01), GOLD);
  buckle.position.set(0, waistY, waistR * 0.80); group.add(buckle);

  // ياقة + لفاتين
  const collar = new THREE.Mesh(new THREE.TorusGeometry(H * 0.045, H * 0.012, 8, 20), COAT_D);
  collar.rotation.x = Math.PI / 2; collar.position.y = chestY + H * 0.055; group.add(collar);
  [-1, 1].forEach((sx) => {
    const lap = new THREE.Mesh(new THREE.BoxGeometry(H * 0.03, H * 0.075, H * 0.008), COAT_D);
    lap.position.set(sx * H * 0.028, chestY + H * 0.02, chestR * 0.72);
    lap.rotation.z = sx * 0.35; group.add(lap);
  });

  // زراير
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(H * 0.010, 10, 8), GOLD);
    b.position.set(0, chestY - H * 0.03 - i * H * 0.055, chestR * 0.80);
    group.add(b);
  }

  // برنيطة
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.105, H * 0.105, H * 0.009, 28), HAT);
  brim.position.y = headY + H * 0.030; brim.castShadow = true; group.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.068, H * 0.076, H * 0.070, 24), HAT);
  crown.position.y = headY + H * 0.060; crown.castShadow = true; group.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(H * 0.073, H * 0.073, H * 0.013, 24), GOLD);
  band.position.y = headY + H * 0.036; group.add(band);

  group.scale.setScalar(1.0);
  scene.add(group);

  // أنيميشن
  const mixer = new THREE.AnimationMixer(model);
  const clips = {};
  gltf.animations.forEach((c) => { clips[c.name.toLowerCase()] = c; });
  const pick = (re) => gltf.animations.find((c) => re.test(c.name));
  const idle = pick(/idle/i) || gltf.animations[0];
  const walk = pick(/walk/i);
  const run = pick(/run/i);
  const actions = {
    idle: idle ? mixer.clipAction(idle) : null,
    walk: walk ? mixer.clipAction(walk) : null,
    run: run ? mixer.clipAction(run) : null
  };
  if (actions.idle) actions.idle.play();
  let current = 'idle';
  function setState(s) {
    if (!actions[s] || current === s) return;
    const from = actions[current];
    actions[s].reset().fadeIn(0.25).play();
    if (from) from.fadeOut(0.25);
    current = s;
  }
  return { group, mixer, actions, setState, height: H, clips: Object.keys(clips) };
}
