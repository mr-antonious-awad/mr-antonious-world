import * as THREE from 'three';
import { buildWorld, terrainHeight, CASTLE } from './world.js';
import { Player } from './player.js';
import { QUESTIONS, SAGE_LINES, SAGE_REPEAT, SAGE_AFTER, CHEST_INTRO, PORTAL_LOCKED, PORTAL_DONE } from './data.js';
import { UI } from './ui.js';
import { Sfx } from './audio.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

/* ---------------- إعدادات الجودة ---------------- */
const QUALITIES = {
  low: { dpr: 1, shadows: false, shadowSize: 512, trees: 70, fogFar: 175 },
  medium: { dpr: 1.4, shadows: true, shadowSize: 1024, trees: 120, fogFar: 235 },
  high: { dpr: 2, shadows: true, shadowSize: 2048, trees: 170, fogFar: 300 }
};
const isTouch = matchMedia('(pointer: coarse)').matches;
const savedQ = localStorage.getItem('gc_quality');
const qualityName = savedQ || (isTouch ? 'medium' : 'high');
const Q = QUALITIES[qualityName] || QUALITIES.medium;

const sfx = new Sfx();
const ui = new UI(sfx);
ui.setQualityUI(qualityName);
let soundOn = localStorage.getItem('gc_sound') !== 'off';
sfx.enabled = soundOn;
ui.setSoundUI(soundOn);

/* ---------------- renderer ---------------- */
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({
  canvas, antialias: qualityName !== 'low', powerPreference: 'high-performance', alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.dpr));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = !!Q.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
// إضاءة بيئية حقيقية من صورة HDRI (Poly Haven, CC0)
try {
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load('./assets/sky.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    const env = pmrem.fromEquirectangular(hdr).texture;
    scene.environment = env;
    scene.background = env;
    scene.backgroundBlurriness = 0.06;
    scene.backgroundIntensity = 0.95;
    scene.environmentIntensity = 0.85;
    if (world && world.sky) world.sky.visible = false;
    hdr.dispose();
    pmrem.dispose();
  }, undefined, (e) => console.warn('hdr failed', e));
} catch (e) { console.warn('env failed', e); }
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 900);

let world, player;
const state = {
  phase: 0, // 0 = كلّم الحكيم، 1 = اختبار البوابة، 2 = الكنز، 3 = البوابة، 4 = خلص
  coins: 0,
  stars: 0,
  xp: 0,
  started: false,
  paused: false
};

/* ---------------- input ---------------- */
const keyIn = { forward: 0, strafe: 0, run: false };
const touchIn = { forward: 0, strafe: 0, run: false };
const input = { forward: 0, strafe: 0, run: false };
const keys = Object.create(null);
let camYaw = 0, camPitch = 0.33, camDist = 6.8;
let jumpQueued = false, interactQueued = false;

addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if (e.code === 'Space') jumpQueued = true;
  if (e.code === 'KeyE') interactQueued = true;
}, { passive: false });
addEventListener('keyup', (e) => { keys[e.code] = false; });

function readKeyboard() {
  let f = 0, s = 0;
  if (keys.KeyW || keys.ArrowUp) f += 1;
  if (keys.KeyS || keys.ArrowDown) f -= 1;
  if (keys.KeyA || keys.ArrowLeft) s -= 1;
  if (keys.KeyD || keys.ArrowRight) s += 1;
  keyIn.forward = f;
  keyIn.strafe = s;
  keyIn.run = !!(keys.ShiftLeft || keys.ShiftRight);
}
function combineInput() {
  input.forward = Math.max(-1, Math.min(1, keyIn.forward + touchIn.forward));
  input.strafe = Math.max(-1, Math.min(1, keyIn.strafe + touchIn.strafe));
  input.run = keyIn.run || touchIn.run;
}

/* --- جويستيك لمس (Pointer Events: موبايل + ماوس) --- */
const joyZone = document.getElementById('joyZone');
const joyEl = document.getElementById('joystick');
const stickEl = document.getElementById('stick');
const JOY_R = 46;
let joyId = null, joyBaseX = 0, joyBaseY = 0;

function setJoy(x, y) {
  let dx = x - joyBaseX, dy = y - joyBaseY;
  const d = Math.hypot(dx, dy);
  if (d > JOY_R) { dx = dx / d * JOY_R; dy = dy / d * JOY_R; }
  stickEl.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  touchIn.strafe = dx / JOY_R;
  touchIn.forward = -dy / JOY_R;
  touchIn.run = d > JOY_R * 0.88;
}
function joyStart(e) {
  if (ui.busy) return;
  e.preventDefault();
  if (joyZone.setPointerCapture) { try { joyZone.setPointerCapture(e.pointerId); } catch (err) {} }
  joyId = e.pointerId;
  joyBaseX = e.clientX; joyBaseY = e.clientY;
  const r = joyEl.getBoundingClientRect();
  joyEl.style.left = (joyBaseX - r.width / 2) + 'px';
  joyEl.style.top = (joyBaseY - r.height / 2) + 'px';
  joyEl.style.bottom = 'auto';
  joyEl.classList.add('active');
  setJoy(e.clientX, e.clientY);
}
function joyMove(e) {
  if (e.pointerId !== joyId) return;
  e.preventDefault();
  setJoy(e.clientX, e.clientY);
}
function joyEnd(e) {
  if (e.pointerId !== joyId) return;
  joyId = null;
  touchIn.forward = 0; touchIn.strafe = 0; touchIn.run = false;
  stickEl.style.transform = 'translate(0,0)';
  joyEl.classList.remove('active');
  joyEl.style.left = ''; joyEl.style.top = ''; joyEl.style.bottom = '';
}
joyZone.addEventListener('pointerdown', joyStart, { passive: false });
joyZone.addEventListener('pointermove', joyMove, { passive: false });
joyZone.addEventListener('pointerup', joyEnd);
joyZone.addEventListener('pointercancel', joyEnd);
joyZone.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

/* --- كاميرا بالسحب (Pointer Events) --- */
const camZone = document.getElementById('camZone');
let camId = null, lastX = 0, lastY = 0;
function camStart(e) {
  if (ui.busy) return;
  e.preventDefault();
  if (camZone.setPointerCapture) { try { camZone.setPointerCapture(e.pointerId); } catch (err) {} }
  camId = e.pointerId; lastX = e.clientX; lastY = e.clientY;
}
function camMove(e) {
  if (e.pointerId !== camId) return;
  e.preventDefault();
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  const sens = ui.camSens || 1;
  camYaw -= dx * 0.0052 * sens;
  camPitch = Math.max(0.04, Math.min(1.15, camPitch + dy * 0.0042 * sens));
}
function camEnd(e) { if (e.pointerId === camId) camId = null; }
camZone.addEventListener('pointerdown', camStart, { passive: false });
camZone.addEventListener('pointermove', camMove, { passive: false });
camZone.addEventListener('pointerup', camEnd);
camZone.addEventListener('pointercancel', camEnd);
camZone.addEventListener('wheel', (e) => {
  e.preventDefault();
  camDist = Math.max(4, Math.min(13, camDist + e.deltaY * 0.006));
}, { passive: false });

/* --- أزرار الحركة البديلة (D-pad) + أزرار اللعب --- */
function bindHold(el, on, off) {
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (ui.busy) return; el.classList.add('on'); on(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => el.addEventListener(ev, () => { el.classList.remove('on'); off(); }));
}
document.querySelectorAll('.dp').forEach((b) => {
  const d = b.dataset.dir;
  const set = (v) => {
    if (d === 'f') touchIn.forward = v;
    if (d === 'b') touchIn.forward = -v;
    if (d === 'l') touchIn.strafe = -v;
    if (d === 'r') touchIn.strafe = v;
  };
  bindHold(b, () => set(1), () => set(0));
});
document.getElementById('btnJump').addEventListener('pointerdown', (e) => { e.preventDefault(); if (!ui.busy) jumpQueued = true; });
const runBtn = document.getElementById('btnRun');
runBtn.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  touchIn.run = !touchIn.run;
  runBtn.classList.toggle('on', touchIn.run);
});
document.getElementById('btnInteract').addEventListener('pointerdown', (e) => { e.preventDefault(); interactQueued = true; });
document.addEventListener('pointerdown', () => { sfx.init(); sfx.resume(); }, { once: true });

/* ---------------- world build ---------------- */
const steps = [
  ['بنجهّز الأرض والقلعة…', () => { world = buildWorld(scene, Q); }],
  ['بنركّب البطل…', () => { player = new Player(scene, terrainHeight); }],
  ['بنظبط النور والظلال…', () => { camera.position.set(0, 6, 40); }]
];

function buildAll() {
  return new Promise((resolve) => {
    let i = 0;
    const run = () => {
      if (i >= steps.length) { resolve(); return; }
      ui.setProgress(i / steps.length, steps[i][0]);
      setTimeout(() => { steps[i][1](); i++; run(); }, 40);
    };
    run();
  });
}

/* ---------------- mission ---------------- */
const interactables = [];

function setObjective(t) { ui.setObjective(t); }

function pickQuestions(n) {
  const pool = QUESTIONS.slice();
  const out = [];
  for (let i = 0; i < n && pool.length; i++) {
    out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  return out;
}

function addReward(coins, stars) {
  state.coins += coins;
  state.stars += stars;
  state.xp += coins * 2;
  ui.setXp(state.xp);
  ui.setCoins(state.coins);
  ui.setStars(state.stars);
  sfx.coin();
  saveBest();
}

function saveBest() {
  const best = Number(localStorage.getItem('gc_best_stars') || 0);
  if (state.stars > best) localStorage.setItem('gc_best_stars', String(state.stars));
  localStorage.setItem('gc_last', JSON.stringify({ coins: state.coins, stars: state.stars, at: Date.now() }));
}

function talkSage() {
  if (state.phase === 0) {
    ui.say('الحكيم', SAGE_LINES, () => {
      state.phase = 1;
      setObjective('روح لدائرة الرون المضيئة قصاد البوابة وحلّ 3 أسئلة');
      ui.toast('دائرة الرون قدامك على الطريق 🌀');
    });
  } else if (state.phase === 1) {
    ui.say('الحكيم', SAGE_REPEAT);
  } else {
    ui.say('الحكيم', SAGE_AFTER);
  }
}

function startGateQuiz() {
  if (state.phase !== 1) return;
  ui.quiz(pickQuestions(3), { title: '🌀 رون البوابة' }, (res) => {
    const stars = Math.max(1, 3 - res.wrong);
    world.castle.open();
    world.rune.active = false;
    sfx.gate();
    addReward(30, stars);
    state.phase = 2;
    setObjective('ادخل القلعة وافتح صندوق الكنز');
    ui.toast(`البوابة بتتفتح! +30 عملة و${stars} نجوم`);
  });
}

function openChest() {
  if (state.phase !== 2) return;
  ui.say('صندوق الكنز', [CHEST_INTRO], () => {
    ui.quiz(pickQuestions(3), { title: '💎 لغز الكنز' }, (res) => {
      const stars = Math.max(1, 3 - res.wrong);
      world.chest.open();
      world.portal.unlock();
      sfx.reward();
      addReward(50, stars);
      state.phase = 3;
      setObjective('ادخل بوابة المنطقة التانية');
      ui.toast(`الكنز اتفتح! +50 عملة و${stars} نجوم`);
    });
  });
}

function usePortal() {
  if (state.phase === 2) { ui.say('البوابة', [PORTAL_LOCKED]); return; }
  if (state.phase < 3) return;
  ui.say('البوابة', [PORTAL_DONE], () => {
    state.phase = 4;
    setObjective('خلصت المنطقة الأولى 🏆');
    sfx.reward();
    ui.toast(`نتيجتك: ${state.coins} عملة · ${state.stars} نجوم`, 4000);
  });
}

function initInteractables() {
  interactables.push(
    { id: 'sage', pos: world.sage.pos, r: 4.5, label: 'كلّم الحكيم', action: talkSage, enabled: () => true },
    { id: 'rune', pos: world.rune.pos, r: 5.4, label: 'ابدأ الاختبار', action: startGateQuiz, enabled: () => state.phase === 1 },
    { id: 'chest', pos: world.chest.pos, r: 4.2, label: 'افتح الصندوق', action: openChest, enabled: () => state.phase === 2 },
    { id: 'portal', pos: world.portal.pos, r: 4.6, label: 'ادخل البوابة', action: usePortal, enabled: () => state.phase >= 2 }
  );
}

let active = null;
function updateInteract() {
  if (ui.busy || !state.started) { ui.hidePrompt(); active = null; return; }
  let best = null, bestD = Infinity;
  for (const it of interactables) {
    if (!it.enabled()) continue;
    const d = Math.hypot(player.pos.x - it.pos.x, player.pos.z - it.pos.z);
    if (d < it.r && d < bestD) { best = it; bestD = d; }
  }
  active = best;
  if (best) ui.showPrompt(best.label, best.label);
  else ui.hidePrompt();
}

function doInteract() {
  if (ui.busy) return;
  if (active) active.action();
}

/* ---------------- loop ---------------- */
let last = performance.now();
let elapsed = 0;
let frames = 0, fpsT = 0, fps = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;

  if (state.started && !ui.busy && !state.paused) {
    readKeyboard();
    combineInput();
    player.update(dt, input, camYaw, world.colliders);
    if (jumpQueued) {
      if (player.jump()) sfx.jump();
      jumpQueued = false;
    }
    if (interactQueued) { doInteract(); interactQueued = false; }
    // صوت خطوات
    if (player.grounded && player.speed > 1.5) {
      player.stepTimer -= dt * (player.speed > 4.2 ? 1.7 : 1);
      if (player.stepTimer <= 0) { player.stepTimer = 0.42; sfx.step(player.speed > 4.2); }
    }
  } else {
    jumpQueued = false; interactQueued = false;
  }

  // كاميرا
  const target = player.pos.clone().add(new THREE.Vector3(0, 1.55, 0));
  const off = new THREE.Vector3(
    Math.sin(camYaw) * Math.cos(camPitch),
    Math.sin(camPitch),
    Math.cos(camYaw) * Math.cos(camPitch)
  ).multiplyScalar(camDist);
  const desired = target.clone().add(off);
  const gh = terrainHeight(desired.x, desired.z) + 1.4;
  if (desired.y < gh) desired.y = gh;
  camera.position.lerp(desired, 1 - Math.exp(-9 * dt));
  camera.lookAt(target);

  world.update(dt, elapsed);
  world.followShadow(player.pos);
  updateInteract();

  renderer.render(scene, camera);

  frames++; fpsT += dt;
  if (fpsT > 1) { fps = Math.round(frames / fpsT); frames = 0; fpsT = 0; }
  window.__dbg = { player, world, ui, state, interact: () => doInteract(), teleport: (x, z) => { player.pos.set(x, terrainHeight(x, z), z); player.vel.set(0, 0, 0); } };
  window.__gc = { phase: state.phase, coins: state.coins, stars: state.stars, fps, pos: player.pos.toArray(), camYaw, camPitch, grounded: player.grounded, busy: ui.busy };
  requestAnimationFrame(frame);
}


/* ---------------- القائمة: خريطة / حقيبة / إنجازات ---------------- */
const menuEl = document.getElementById('menu');
function showTab(tab) {
  document.querySelectorAll('.menu-tabs button').forEach((x) => x.classList.toggle('on', x.dataset.tab === tab));
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
  const el = document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1));
  if (el) el.classList.remove('hidden');
}
function renderInv() {
  const items = [
    { i: '🗝', n: 'مفتاح الرون', got: state.phase >= 2 },
    { i: '💎', n: 'جوهرة الكنز', got: state.phase >= 3 },
    { i: '📜', n: 'خريطة العالم', got: true },
    { i: '🛡', n: 'درع القواعد', got: state.phase >= 4 }
  ];
  const slots = [];
  items.forEach((it) => slots.push(`<div class="slot ${it.got ? 'has' : ''}" title="${it.n}">${it.got ? it.i : '؟'}</div>`));
  for (let i = slots.length; i < 10; i++) slots.push('<div class="slot"></div>');
  document.getElementById('invSlots').innerHTML = slots.join('');
}
function renderAch() {
  const list = [
    { i: '🧭', n: 'المستكشف', d: 'دخلت عالم القلعة', got: state.started },
    { i: '🔓', n: 'حلّال الألغاز', d: 'فتحت بوابة القلعة', got: state.phase >= 2 },
    { i: '💎', n: 'صاحب الكنز', d: 'فتحت صندوق الكنز', got: state.phase >= 3 },
    { i: '👑', n: 'بطل أنطونيوس', d: 'خلصت المنطقة الأولى', got: state.phase >= 4 }
  ];
  document.getElementById('achList').innerHTML = list.map((a) =>
    `<div class="badge ${a.got ? 'got' : ''}"><span class="bi">${a.got ? a.i : '🔒'}</span><span><b>${a.n}</b><br><span style="opacity:.75;font-size:12px">${a.d}</span></span></div>`).join('');
}
function openMenu() {
  renderInv(); renderAch();
  menuEl.classList.remove('hidden');
  state.paused = true;
  showTab('map');
}
function closeMenu() {
  menuEl.classList.add('hidden');
  state.paused = false;
  last = performance.now();
}
document.getElementById('btnMenu').addEventListener('click', () => { sfx.click(); openMenu(); });
document.getElementById('btnCloseMenu').addEventListener('click', () => { sfx.click(); closeMenu(); });
document.querySelectorAll('.close2').forEach((b) => b.addEventListener('click', () => { sfx.click(); closeMenu(); }));
document.querySelectorAll('.menu-tabs button').forEach((b) => b.addEventListener('click', () => { sfx.click(); showTab(b.dataset.tab); }));

/* ---------------- resize ---------------- */
function checkOrientation() {
  const portrait = window.innerHeight > window.innerWidth;
  const hint = document.getElementById('rotateHint');
  if (hint) hint.classList.toggle('hidden', !(portrait && isTouch));
}
function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  checkOrientation();
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.dpr));
  camera.aspect = w / h;
  camera.fov = w < h ? 66 : 58;
  camera.updateProjectionMatrix();
}
addEventListener('resize', onResize);
addEventListener('orientationchange', () => setTimeout(onResize, 250));
setTimeout(checkOrientation, 400);

/* ---------------- boot ---------------- */
buildAll().then(() => {
  initInteractables();
  onResize();
  ui.setProgress(1, 'جاهز!');
  const best = Number(localStorage.getItem('gc_best_stars') || 0);
  if (best) ui.setBest(`أفضل نتيجة عندك: ⭐ ${best}`);
  setTimeout(() => ui.showStart(), 220);
  requestAnimationFrame((t) => { last = t; frame(t); });
  window.__gcReady = true;
}).catch((err) => {
  console.error(err);
  ui.setProgress(1, 'حصل خطأ في التحميل: ' + (err && err.message ? err.message : err));
});

ui.onPlay = () => {
  state.started = true;
  setObjective('كلّم الحكيم عند بوابة القلعة');
  sfx.init(); sfx.resume();
  ui.toast('استخدم الجويستيك أو WASD للحركة', 3000);
};
ui.onResume = () => { state.paused = false; last = performance.now(); };
ui.onQuality = (q) => {
  localStorage.setItem('gc_quality', q);
  ui.setQualityUI(q);
  ui.toast('جاري إعادة التحميل بجودة ' + (q === 'low' ? 'منخفضة' : q === 'medium' ? 'متوسطة' : 'عالية'));
  setTimeout(() => location.reload(), 600);
};
ui.onSound = (on) => {
  soundOn = on;
  localStorage.setItem('gc_sound', on ? 'on' : 'off');
  sfx.setEnabled(on);
  ui.setSoundUI(on);
  if (on) { sfx.init(); sfx.resume(); sfx.click(); }
};
ui.onReset = () => {
  state.coins = 0; state.stars = 0;
  ui.setCoins(0); ui.setStars(0);
  localStorage.removeItem('gc_best_stars');
  ui.setBest('');
};
