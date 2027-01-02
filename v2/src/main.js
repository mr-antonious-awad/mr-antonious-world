import * as THREE from 'three';

/* ---------------- نصائح مصرية ---------------- */
const EGYPT_TIPS = [
  '«اللي يزرع الخير يحصد السعادة» — سلّم على أهل القرية، كل واحد بيديك حاجة.',
  '«الصبر مفتاح الفرج» — لو البوابة مقفولة، فيه رون قريب منك.',
  '«العلم في الصغر كالنقش على الحجر» — ذاكر شوية كل يوم، أحسن من ليلة كاملة قبل الامتحان.',
  '«اللي بيسأل ما يتهوش» — اسأل الحكيم لو نسيت قاعدة.',
  'الجواهر في غابة السنط وعلى شط النيل بتفتح أبواب، متسيبش حجر لامع وراك.',
  'جرّب «ساحة الكلمات» في كفر النخيل: لعبة لوحدها وأفضل رقم بيتحفظ.',
  '«امشي في النور، متخافش من الظل» — خد الجواهر اللي في الطريق قبل ما تدخل القلعة.'
];
(function rotateTips() {
  const loadEl = document.getElementById('loadTip');
  const startEl = document.getElementById('startTip');
  let i = Math.floor(Math.random() * EGYPT_TIPS.length);
  const step = () => EGYPT_TIPS[i++ % EGYPT_TIPS.length];
  if (startEl) startEl.textContent = step();
  if (!loadEl) return;
  loadEl.textContent = step();
  const id = setInterval(() => { loadEl.textContent = step(); }, 2600);
  setTimeout(() => clearInterval(id), 24000);
})();
import { buildWorld, terrainHeight, CASTLE } from './world.js';
import { Player } from './player.js';
import { QUESTIONS, SAGE_LINES, SAGE_REPEAT, SAGE_AFTER, CHEST_INTRO, PORTAL_LOCKED, PORTAL_DONE } from './data.js';
import { UI } from './ui.js';
import { Sfx } from './audio.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { AREAS } from './content.js';
import { WordArena } from './minigame.js';
import { makeAnimals } from './animals.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/* ---------------- إعدادات الجودة ---------------- */
const QUALITIES = {
  low: { dpr: 1, shadows: false, shadowSize: 512, trees: 70, fogFar: 175 },
  medium: { dpr: 1.4, shadows: true, shadowSize: 1536, trees: 120, fogFar: 235 },
  high: { dpr: 2, shadows: true, shadowSize: 2560, trees: 170, fogFar: 300 }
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
renderer.toneMappingExposure = 1.10;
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
  hp: 100,
  stamina: 100,
  gems: 0,
  hiddenChests: 0,
  levers: 0,
  bestRace: 0,
  arcadeBest: 0,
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
  world.chests.list.forEach((c, i) => {
    interactables.push({ id: 'hc' + i, pos: c.pos, r: 3.4, label: 'افتح الصندوق المخبّي', enabled: () => !c.open,
      action: () => { c.open = true; state.hiddenChests++; addReward(30, 1); sfx.reward(); ui.toast('كنز مخبّي! +30 عملة', 2400); saveGame(); } });
  });
  world.levers.levers.forEach((l, i) => {
    interactables.push({ id: 'lv' + i, pos: l.pos, r: 3.0, label: 'اسحب الرافعة', enabled: () => !l.pulled,
      action: () => {
        if (!world.levers.pull(i)) return;
        sfx.gate();
        state.levers = world.levers.levers.filter((x) => x.pulled).length;
        ui.toast('رافعة! ' + state.levers + '/3', 1600);
        if (world.levers.open) { addReward(40, 1); ui.toast('البوابة السرية اتفتحت! +40 عملة', 3000); }
        saveGame();
      } });
  });
  interactables.push({ id: 'race', pos: world.race.start, r: 4.2, label: 'ابدأ السباق', action: startRace, enabled: () => !raceState.running });
  interactables.push({ id: 'arcade', pos: world.village.arcadePos, r: 4.4, label: 'العب ساحة الكلمات', action: openArcade, enabled: () => true });
  villagerNodes.forEach((v) => {
    const data = VILLAGERS.find((x) => x.id === v.id);
    interactables.push({ id: 'npc_' + v.id, pos: v.pos, r: 3.6, label: 'كلّم ' + data.name, action: () => talkTo(v), enabled: () => true });
  });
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

/* ---------------- تركيب الحصان ---------------- */
let mountedHorse = null;
function syncSpeed() {
  player.speedMul = (mountedHorse ? 1.85 : 1) * (state.boots ? 1.2 : 1);
  camDist = mountedHorse ? 8.6 : 6.8;
}
function toggleMount(horse) {
  if (mountedHorse) {
    const name = mountedHorse.name || 'الحصان';
    mountedHorse = null;
    syncSpeed();
    ui.toast('نزلت من ' + name, 1600);
    return;
  }
  mountedHorse = horse;
  syncSpeed();
  sfx.reward();
  ui.toast('ركبت الحصان! اضغط «جري» وهتلاقي نفسك طاير 🐴', 2600);
}

function doInteract() {
  if (ui.busy) return;
  if (active) active.action();
}

/* ---------------- المهام والحفظ ---------------- */
const QUESTS = [
  { id: 'castle', title: 'قلعة القواعد', desc: 'افتح البوابة وصندوق الكنز', prog: () => (state.phase >= 3 ? 'خلصت' : state.phase >= 2 ? 'جوّه القلعة' : 'مقفولة'), done: () => state.phase >= 3 },
  { id: 'gems', title: 'جمع الجواهر', desc: '12 جوهرة منتشرة في العالم', prog: () => state.gems + '/12', done: () => state.gems >= 12 },
  { id: 'chests', title: 'الكنوز المخبّية', desc: '3 صناديق في الغابة والبحيرة والجبل', prog: () => state.hiddenChests + '/3', done: () => state.hiddenChests >= 3 },
  { id: 'race', title: 'سباق الحلبات', desc: 'عدّي 5 حلبات بأسرع وقت', prog: () => (state.bestRace ? state.bestRace.toFixed(1) + ' ث' : 'لسه'), done: () => state.bestRace > 0 },
  { id: 'levers', title: 'لغز الرافعات', desc: 'اسحب الرافعات التلاتة', prog: () => state.levers + '/3', done: () => state.levers >= 3 },
  { id: 'people', title: 'أهل القرية', desc: 'كلّم كل الناس', prog: () => talkedTo.size + '/' + VILLAGERS.length, done: () => talkedTo.size >= VILLAGERS.length },
  { id: 'bazaar', title: 'سوق البازار', desc: 'اشتري حاجة من دكان البازار', prog: () => (state.bought ? 'خلصت' : 'لسه'), done: () => !!state.bought },
  { id: 'harbor', title: 'فلوكة الميناء', desc: 'اركب الفلوكة من ميناء النيل', prog: () => (state.islandVisited ? 'خلصت' : 'لسه'), done: () => !!state.islandVisited },
  { id: 'temple', title: 'نقش المعبد', desc: 'احفظ نقش المسلة عند المعبد', prog: () => (state.templeDone ? 'خلصت' : 'لسه'), done: () => !!state.templeDone },
  { id: 'oasis', title: 'عين الواحة', desc: 'اشرب من عين الواحة واسترجع صحتك', prog: () => (state.oasisDrink ? 'خلصت' : 'لسه'), done: () => !!state.oasisDrink },
  { id: 'island', title: 'جزيرة النيل', desc: 'اركب الفلوكة وافتح كنز الجزيرة', prog: () => (state.islandChest ? 'خلصت' : state.islandVisited ? 'وصلت الجزيرة' : 'لسه'), done: () => !!state.islandChest },
  { id: 'boss', title: 'زعيم القلعة', desc: 'اهزم زعيم بوابة القلعة', prog: () => (state.bossDone ? 'خلصت' : 'لسه'), done: () => !!state.bossDone },
  { id: 'arcade', title: 'ساحة الكلمات', desc: 'العب في كشك الأركيد واجيب 100 نقطة', prog: () => state.arcadeBest + '/100', done: () => state.arcadeBest >= 100 }
];
function renderQuests() {
  const el = document.getElementById('questList');
  if (!el) return;
  el.innerHTML = QUESTS.map((q) => {
    const done = q.done();
    return `<div class="quest ${done ? 'done' : ''}"><span class="qic">${done ? ICONS.crown : ICONS.compass}</span><span><b>${q.title}</b><span>${q.desc} — ${q.prog()}</span></span></div>`;
  }).join('');
}
function saveGame() {
  try {
    localStorage.setItem('gc_save2', JSON.stringify({
      coins: state.coins, stars: state.stars, xp: state.xp, gems: state.gems,
      hiddenChests: state.hiddenChests, levers: state.levers, phase: state.phase,
      bestRace: state.bestRace, arcadeBest: state.arcadeBest,
      talked: [...talkedTo], x: player.pos.x, z: player.pos.z
    }));
  } catch (e) {}
}
function loadGame() {
  try {
    const d = JSON.parse(localStorage.getItem('gc_save2') || '{}');
    ['coins', 'stars', 'xp', 'gems', 'hiddenChests', 'levers', 'phase', 'bestRace', 'arcadeBest', 'boots', 'hp', 'islandVisited', 'islandChest', 'bossDone', 'templeDone', 'oasisDrink', 'bought'].forEach((k) => {
      if (typeof d[k] === 'number') state[k] = d[k];
    });
    if (Array.isArray(d.talked)) d.talked.forEach((t) => talkedTo.add(t));
    if (typeof d.x === 'number' && typeof d.z === 'number') { player.pos.set(d.x, terrainHeight(d.x, d.z), d.z); }
    ui.setCoins(state.coins); ui.setStars(state.stars); ui.setXp(state.xp);
    if (state.boots) syncSpeed();
    if (state.phase >= 2) { world.castle.open(); world.rune.active = false; }
    if (state.phase >= 3) { world.chest.open(); world.portal.unlock(); }
  } catch (e) {}
}

/* ---------------- سباق بالوقت ---------------- */
const raceState = { running: false, t: 0, next: 0 };
function startRace() {
  if (raceState.running) return;
  raceState.running = true; raceState.t = 0; raceState.next = 0;
  world.race.reset();
  ui.toast('السباق بدأ! عدّي الحلقات بالترتيب ⏱', 2500);
  sfx.click();
}
function updateRace(dt) {
  if (!raceState.running) return;
  raceState.t += dt;
  const rings = world.race.rings;
  const r = rings[raceState.next];
  if (!r) return;
  if (Math.hypot(player.pos.x - r.pos.x, player.pos.z - r.pos.z) < 3.2) {
    r.hit = true;
    r.mesh.material.color.setHex(0x3ddc97);
    r.mesh.material.emissiveIntensity = 2.2;
    sfx.coin();
    raceState.next++;
    if (raceState.next >= rings.length) {
      raceState.running = false;
      const t = raceState.t;
      if (!state.bestRace || t < state.bestRace) { state.bestRace = t; ui.toast(`أفضل وقت جديد: ${t.toFixed(1)} ث 🏁`, 3500); }
      else ui.toast(`خلصت السباق في ${t.toFixed(1)} ث (أفضل: ${state.bestRace.toFixed(1)} ث)`, 3000);
      addReward(25, 1);
      saveGame();
    }
  }
}

/* ---------------- كشك الأركيد ---------------- */
let arena = null;
function openArcade() {
  if (!arena) arena = new WordArena(sfx, (score) => {
    state.arcadeBest = Math.max(state.arcadeBest, score);
    addReward(Math.floor(score / 4), score >= 100 ? 1 : 0);
    saveGame();
    if (score >= 100) ui.toast('جبت 100 نقطة في ساحة الكلمات! 🏆', 3000);
    state.paused = false;
    last = performance.now();
  });
  window.__arena = arena;
  arena.start();
  state.paused = true;
}

/* ---------------- مينيماب ---------------- */
const mmEl = document.getElementById('minimap');
const mmCtx = mmEl ? mmEl.getContext('2d') : null;
function drawMinimap() {
  if (!mmCtx || !world || !player) return;
  const S = mmEl.width, R = S / 2, scale = R / 66;
  const px = player.pos.x, pz = player.pos.z;
  const map = (x, z) => [R + (x - px) * scale, R + (z - pz) * scale];
  mmCtx.clearRect(0, 0, S, S);
  mmCtx.save();
  mmCtx.beginPath(); mmCtx.arc(R, R, R - 1, 0, Math.PI * 2); mmCtx.clip();
  mmCtx.fillStyle = '#152534'; mmCtx.fillRect(0, 0, S, S);
  const [ax, az] = map(0, 34), [bx, bz] = map(0, -18);
  mmCtx.strokeStyle = 'rgba(206,186,146,.45)'; mmCtx.lineWidth = 5;
  mmCtx.beginPath(); mmCtx.moveTo(ax, az); mmCtx.lineTo(bx, bz); mmCtx.stroke();
  const [cx, cz] = map(0, -45);
  mmCtx.fillStyle = 'rgba(150,146,132,.9)';
  mmCtx.fillRect(cx - 23 * scale, cz - 23 * scale, 46 * scale, 46 * scale);
  mmCtx.strokeStyle = '#d4af37'; mmCtx.lineWidth = 1.5;
  mmCtx.strokeRect(cx - 23 * scale, cz - 23 * scale, 46 * scale, 46 * scale);
  Object.values(AREAS).forEach((a) => {
    const [mx, my] = map(a.x, a.z);
    mmCtx.beginPath(); mmCtx.arc(mx, my, 6, 0, 7); mmCtx.fillStyle = 'rgba(212,175,55,.25)'; mmCtx.fill();
  });
  world.gems.list.forEach((gm) => {
    if (gm.taken) return;
    const [mx, my] = map(gm.pos.x, gm.pos.z);
    mmCtx.beginPath(); mmCtx.arc(mx, my, 1.8, 0, 7); mmCtx.fillStyle = '#7ef0d0'; mmCtx.fill();
  });
  [[world.sage.pos.x, world.sage.pos.z, '#7ee787'], [world.chest.pos.x, world.chest.pos.z, '#ffd24d'], [world.portal.pos.x, world.portal.pos.z, '#39d6c0']].forEach(([x, z, col]) => {
    const [mx, my] = map(x, z);
    mmCtx.beginPath(); mmCtx.arc(mx, my, 3, 0, 7); mmCtx.fillStyle = col; mmCtx.fill();
  });
  mmCtx.translate(R, R); mmCtx.rotate(Math.PI - player.yaw);
  mmCtx.beginPath(); mmCtx.moveTo(0, -7.5); mmCtx.lineTo(5.5, 6.5); mmCtx.lineTo(0, 3.5); mmCtx.lineTo(-5.5, 6.5); mmCtx.closePath();
  mmCtx.fillStyle = '#ffffff'; mmCtx.fill();
  mmCtx.restore();
}

/* ---------------- loop ---------------- */
let mmTimer = 0, saveTimer = 0, areaTimer = null, currentArea = '';
function updateArea() {
  let best = '', bd = 1e9;
  Object.values(AREAS).forEach((a) => {
    const d = Math.hypot(player.pos.x - a.x, player.pos.z - a.z);
    if (d < a.r + 14 && d < bd) { bd = d; best = a.name; }
  });
  if (best && best !== currentArea) {
    currentArea = best;
    const el = document.getElementById('areaTag');
    if (el) { el.textContent = best; el.classList.remove('hidden'); el.classList.add('show'); clearTimeout(areaTimer); areaTimer = setTimeout(() => el.classList.remove('show'), 2600); }
  }
}
let last = performance.now();
let elapsed = 0;
let frames = 0, fpsT = 0, fps = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;

  if (state.paused) { requestAnimationFrame(frame); return; }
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
  const fc = window.__freeCam;
  if (fc) {
    camera.position.set(fc.x, fc.y, fc.z);
    camera.lookAt(fc.tx, fc.ty, fc.tz);
  } else {
    camera.position.lerp(desired, 1 - Math.exp(-9 * dt));
    camera.lookAt(target);
  }

  // ستامينا
  const runningNow = input.run && player.speed > 4.2 && player.grounded;
  state.stamina = Math.max(0, Math.min(100, state.stamina + (runningNow ? -20 : 15) * dt));
  if (state.stamina <= 0.5) { touchIn.run = false; keyIn.run = false; const rb = document.getElementById('btnRun'); if (rb) rb.classList.remove('on'); }
  const hpEl = document.getElementById('hpFill'), stEl = document.getElementById('stFill');
  if (hpEl) hpEl.style.width = state.hp + '%';
  if (stEl) stEl.style.width = state.stamina + '%';
  mmTimer += dt;
  if (mmTimer > 0.12) { mmTimer = 0; drawMinimap(); }

  world.chests.list.forEach((c, i) => {
    interactables.push({ id: 'hc' + i, pos: c.pos, r: 3.4, label: 'افتح الصندوق المخبّي', enabled: () => !c.open,
      action: () => { c.open = true; state.hiddenChests++; addReward(30, 1); sfx.reward(); ui.toast('كنز مخبّي! +30 عملة', 2400); saveGame(); } });
  });
  world.levers.levers.forEach((l, i) => {
    interactables.push({ id: 'lv' + i, pos: l.pos, r: 3.0, label: 'اسحب الرافعة', enabled: () => !l.pulled,
      action: () => {
        if (!world.levers.pull(i)) return;
        sfx.gate();
        state.levers = world.levers.levers.filter((x) => x.pulled).length;
        ui.toast('رافعة! ' + state.levers + '/3', 1600);
        if (world.levers.open) { addReward(40, 1); ui.toast('البوابة السرية اتفتحت! +40 عملة', 3000); }
        saveGame();
      } });
  });
  interactables.push({ id: 'race', pos: world.race.start, r: 4.2, label: 'ابدأ السباق', action: startRace, enabled: () => !raceState.running });
  interactables.push({ id: 'arcade', pos: world.village.arcadePos, r: 4.4, label: 'العب ساحة الكلمات', action: openArcade, enabled: () => true });
  // تجميع الجواهر
  world.gems.list.forEach((gm) => {
    if (gm.taken) return;
    if (Math.hypot(player.pos.x - gm.pos.x, player.pos.z - gm.pos.z) < 2.2) {
      gm.taken = true; gm.mesh.visible = false; gm.light.intensity = 0;
      state.gems++;
      addReward(5, 0);
      ui.toast('جوهرة! ' + state.gems + '/12', 1400);
      saveGame();
    }
  });
  updateRace(dt);
  updateArea();
  saveTimer += dt;
  if (saveTimer > 6) { saveTimer = 0; saveGame(); }
  villagerNodes.forEach((v) => { if (v.mixer) v.mixer.update(dt); });
  if (world.ensureAreas) world.ensureAreas(player.pos.x, player.pos.z);
  const worldEdge = Math.hypot(player.pos.x, player.pos.z);
  if (worldEdge > 240) { player.pos.x *= 240 / worldEdge; player.pos.z *= 240 / worldEdge; }
  if (world.animals) world.animals.update(dt, elapsed, player.pos);
  if (mountedHorse) {
    mountedHorse.group.position.set(player.pos.x, terrainHeight(player.pos.x, player.pos.z), player.pos.z);
    mountedHorse.group.rotation.y = player.yaw;
  }
  world.update(dt, elapsed);
  world.followShadow(player.pos);
  updateInteract();

  renderer.render(scene, camera);

  frames++; fpsT += dt;
  if (fpsT > 1) { fps = Math.round(frames / fpsT); frames = 0; fpsT = 0; }
  window.__dbg = {
    player, world, ui, state,
    interact: () => doInteract(),
    getActive: () => (active ? { label: active.label, id: active.id } : null),
    getMounted: () => (mountedHorse ? true : false),
    teleport: (x, z) => { if (world.ensureAreas) world.ensureAreas(x, z, true); player.pos.set(x, terrainHeight(x, z), z); player.vel.set(0, 0, 0); },
    setView: (yaw, pitch) => { camYaw = yaw; if (typeof pitch === 'number') camPitch = pitch; },
    areas: () => (world.areas ? Object.keys(world.areas) : []),
    setCam: (d, pitch, yaw) => {
      if (typeof d === 'number') camDist = Math.max(2, Math.min(40, d));
      if (typeof pitch === 'number') camPitch = Math.max(0.02, Math.min(1.2, pitch));
      if (typeof yaw === 'number') camYaw = yaw;
    },
    photoSpot: (tx, tz, dist = 24) => {
      const cs = world.colliders.circles, bs = world.colliders.boxes;
      const clear = (px, pz) => {
        for (const c of cs) if (Math.hypot(px - c.x, pz - c.z) < c.r + 2.2) return false;
        for (const b of bs) if (px > b.x1 - 2.2 && px < b.x2 + 2.2 && pz > b.z1 - 2.2 && pz < b.z2 + 2.2) return false;
        return true;
      };
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2 + 0.15;
        const px = tx + Math.cos(a) * dist, pz = tz + Math.sin(a) * dist;
        if (clear(px, pz)) return { x: px, z: pz, yaw: Math.atan2(tx - px, tz - pz) + Math.PI, pitch: 0.3 };
      }
      return { x: tx, z: tz + dist, yaw: 0, pitch: 0.3 };
    },
    getView: () => ({ camYaw, camPitch }),
    cam: () => camera.position.toArray(),
    folks: () => villagerNodes.map((n) => {
      const b = new THREE.Box3().setFromObject(n.group);
      return { id: n.id, p: n.group.position.toArray(), kids: n.group.children.length,
        h: +(b.max.y - b.min.y).toFixed(2), min: b.min.toArray().map((v) => +v.toFixed(2)), max: b.max.toArray().map((v) => +v.toFixed(2)) };
    })
  };
  window.__gc = { phase: state.phase, coins: state.coins, stars: state.stars, fps, pos: player.pos.toArray(), camYaw, camPitch, grounded: player.grounded, busy: ui.busy };
  requestAnimationFrame(frame);
}


/* ---------------- أيقونات SVG حقيقية للأيتمات ---------------- */
const ICONS = {
  key: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2a6 6 0 0 0-5.7 7.9L2 16.2V22h5.8l1.5-1.5V18h2.5l1.5-1.5V14h1.8A6 6 0 1 0 14 2zm2.5 3.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z"/></svg>',
  gem: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 2h10l4 6-9 14L3 8l4-6zm1.2 2L5 8h4.2L8.2 4zm3.3 0l1.5 4h1.6l1.5-4h-4.6zm5.3 0l-.9 4H20l-3.2-4zM6.2 10l4 8.5L12 10H6.2zm7.8 0l1.8 8.5L19.8 10H14z"/></svg>',
  scroll: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 2h11a3 3 0 0 1 3 3v2h-2V5a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2h2v2a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V5a3 3 0 0 1 2-3zm3 5h6v2H8V7zm0 4h6v2H8v-2zm0 4h4v2H8v-2z"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3zm0 3.2L6 7.4V11c0 3.7 2.3 6.9 6 8.4 3.7-1.5 6-4.7 6-8.4V7.4l-6-2.2z"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm4.2 3.8l-2.6 6.4-6.4 2.6 2.6-6.4 6.4-2.6zM12 10.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a5 5 0 0 0-5 5v2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm0 2a3 3 0 0 1 3 3v2H9V7a3 3 0 0 1 3-3zm0 9a2 2 0 0 1 1 3.7V19h-2v-2.3A2 2 0 0 1 12 13z"/></svg>',
  crown: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18l1.5-11-5.5 4L12 4 7 11 1.5 7 3 18zm0 2v2h18v-2H3z"/></svg>',
  potion: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 2h4v2h-1v3.2l4.3 7.4A4.5 4.5 0 0 1 13.4 22h-2.8a4.5 4.5 0 0 1-3.9-7.4L11 7.2V4h-1V2zm1.6 8L9.2 14h5.6l-2.4-4h-1.8z"/></svg>',
  sword: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14.5 2l7.5 2-2 7.5-8 8-3-3 8-8L14.5 2zM3.7 17.1l3.2 3.2-2 2L1.7 19.1l2-2z"/></svg>',
  coin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15zM11 7v1.3c-1.3.2-2.2 1.1-2.2 2.3 0 1.4 1 2 2.6 2.5 1 .3 1.3.5 1.3 1 0 .5-.5.8-1.2.8-.8 0-1.4-.3-1.6-1H8.6c.1 1.3 1 2.2 2.4 2.4V18h1.6v-1.2c1.4-.2 2.4-1.1 2.4-2.5 0-1.4-1-2-2.7-2.5-1-.3-1.2-.5-1.2-.9 0-.5.4-.8 1.1-.8.7 0 1.2.3 1.4.9h1.3c-.1-1.2-.9-2-2.3-2.2V7H11z"/></svg>'
};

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
    { i: 'key', n: 'مفتاح الرون', got: state.phase >= 2 },
    { i: 'gem', n: 'جوهرة الكنز', got: state.phase >= 3 },
    { i: 'scroll', n: 'خريطة العالم', got: true },
    { i: 'potion', n: 'جرعة الطاقة', got: true },
    { i: 'shield', n: 'درع القواعد', got: state.phase >= 4 },
    { i: 'sword', n: 'سيف الكلمات', got: state.phase >= 3 },
    { i: 'coin', n: 'عملات', got: state.coins > 0 },
    { i: 'crown', n: 'تاج المنطقة', got: state.phase >= 4 }
  ];
  const slots = [];
  items.forEach((it) => slots.push(`<div class="slot ${it.got ? 'has' : ''}" title="${it.n}">${it.got ? ICONS[it.i] : ICONS.lock}</div>`));
  for (let i = slots.length; i < 10; i++) slots.push('<div class="slot"></div>');
  document.getElementById('invSlots').innerHTML = slots.join('');
}
function renderAch() {
  const list = [
    { i: 'compass', n: 'المستكشف', d: 'دخلت عالم القلعة', got: state.started },
    { i: 'key', n: 'حلّال الألغاز', d: 'فتحت بوابة القلعة', got: state.phase >= 2 },
    { i: 'gem', n: 'صاحب الكنز', d: 'فتحت صندوق الكنز', got: state.phase >= 3 },
    { i: 'crown', n: 'بطل أنطونيوس', d: 'خلصت المنطقة الأولى', got: state.phase >= 4 }
  ];
  document.getElementById('achList').innerHTML = list.map((a) =>
    `<div class="badge ${a.got ? 'got' : ''}"><span class="bi">${a.got ? ICONS[a.i] : ICONS.lock}</span><span><b>${a.n}</b><br><span style="opacity:.75;font-size:12px">${a.d}</span></span></div>`).join('');
}
function openMenu() {
  renderInv(); renderAch(); renderQuests(); renderShop();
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
/* ---------------- السفر السريع من الخريطة ---------------- */
const TRAVEL = {
  castle: { x: 0, z: 28, name: 'قلعة القواعد' },
  bazaar: { x: 0, z: 70, name: 'البازار المصري' },
  harbor: { x: 74, z: -22, name: 'ميناء النيل' },
  temple: { x: 112, z: 42, name: 'المعبد القديم' },
  oasis: { x: -122, z: 42, name: 'واحة النخيل' }
};
function safeSpot(x, z) {
  let px = x, pz = z;
  const col = world.colliders || {};
  for (let i = 0; i < 14; i++) {
    let moved = false;
    (col.boxes || []).forEach((b) => {
      if (px > b.x1 - 0.6 && px < b.x2 + 0.6 && pz > b.z1 - 0.6 && pz < b.z2 + 0.6) {
        const dl = px - b.x1, dr = b.x2 - px, dt = pz - b.z1, db = b.z2 - pz;
        const mn = Math.min(dl, dr, dt, db);
        if (mn === dl) px = b.x1 - 1.6; else if (mn === dr) px = b.x2 + 1.6;
        else if (mn === dt) pz = b.z1 - 1.6; else pz = b.z2 + 1.6;
        moved = true;
      }
    });
    (col.circles || []).forEach((c) => {
      const d = Math.hypot(px - c.x, pz - c.z);
      if (d < c.r + 1.2) {
        const a = (d < 0.001) ? 0.7 : Math.atan2(pz - c.z, px - c.x);
        px = c.x + Math.cos(a) * (c.r + 1.8);
        pz = c.z + Math.sin(a) * (c.r + 1.8);
        moved = true;
      }
    });
    if (!moved) break;
  }
  return { x: px, z: pz };
}

function fastTravel(zone) {
  const t = TRAVEL[zone];
  if (!t) return;
  if (mountedHorse) mountedHorse = null;
  if (world.ensureAreas) world.ensureAreas(t.x, t.z);
  const sp = safeSpot(t.x, t.z);
  player.pos.x = sp.x; player.pos.z = sp.z;
  player.pos.y = terrainHeight(sp.x, sp.z);
  if (player.vel && player.vel.set) player.vel.set(0, 0, 0);
  syncSpeed();
  closeMenu();
  sfx.reward();
  ui.toast('وصلت ' + t.name, 2200);
}
document.querySelectorAll('#tabMap .island[data-travel]').forEach((el) => {
  el.addEventListener('click', () => { sfx.click(); fastTravel(el.dataset.travel); });
});

/* ---------------- الدكان ---------------- */
const SHOP = [
  { id: 'boots', icon: '\u26A1', name: 'حذاء سريع', desc: 'سرعتك تزيد 20% على طول', price: 25,
    owned: () => !!state.boots, buy: () => { state.boots = true; syncSpeed(); } },
  { id: 'water', icon: '\u2764', name: 'قربة مية', desc: 'ترجّعلك 40% من الصحة', price: 10,
    owned: () => false, buy: () => { state.hp = Math.min(100, state.hp + 40); } },
  { id: 'star', icon: '\u2605', name: 'بركة الحكيم', desc: 'نجمة زيادة في رصيدك', price: 45,
    owned: () => false, buy: () => { state.stars += 1; if (ui.setStars) ui.setStars(state.stars); } }
];
function renderShop() {
  const box = document.getElementById('shopList');
  const cEl = document.getElementById('shopCoins');
  if (!box) return;
  if (cEl) cEl.textContent = state.coins;
  box.innerHTML = SHOP.map((it) => {
    const own = it.owned();
    const can = state.coins >= it.price && !own;
    return '<div class="shop-item"><span class="si">' + it.icon + '</span>' +
      '<span class="st"><b>' + it.name + '</b><span>' + it.desc + '</span></span>' +
      '<button data-buy="' + it.id + '" ' + (can ? '' : 'disabled') + '>' + (own ? 'معاك' : it.price + ' 🪙') + '</button></div>';
  }).join('');
  box.querySelectorAll('button[data-buy]').forEach((b) => b.addEventListener('click', () => {
    const it = SHOP.find((x) => x.id === b.dataset.buy);
    if (!it || it.owned() || state.coins < it.price) { sfx.click(); return; }
    state.coins -= it.price;
    state.bought = true;
    it.buy();
    ui.setCoins(state.coins);
    sfx.reward();
    ui.toast('اشتريت ' + it.name + '!', 2000);
    saveGame(); renderShop();
  }));
}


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
function blobShadow(size) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
  g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.55, 'rgba(0,0,0,.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.045; m.renderOrder = 1;
  return m;
}

function loadNPC() {
  new GLTFLoader().load('./assets/farmer.glb', (gltf) => {
    const m = gltf.scene;
    dressEgyptian(m, 'elder', 0xf2ede2, gltf);
    const box = new THREE.Box3().setFromObject(m);
    const h = box.max.y - box.min.y || 1;
    m.scale.setScalar(2.0 / h);
    box.setFromObject(m);
    m.position.y = -box.min.y;
    m.rotation.y = Math.PI * 0.92;
    m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    world.sage.group.add(m);
    world.sage.group.add(blobShadow(2.4));
    if (world.sage.body) world.sage.body.visible = false;
    const mixer = new THREE.AnimationMixer(m);
    const idle = gltf.animations.find((c) => c.name === 'Idle');
    if (idle) mixer.clipAction(idle).play();
    world.sage.mixer = mixer;
  }, undefined, (e) => console.warn('npc load failed', e));
}

/* ---------------- ناس في العالم (مش أسئلة) ---------------- */
const VILLAGERS = [
  { id: 'merchant', kind: 'man', name: 'عم سالم التاجر', x: 9, z: 13, tint: 0x9a8f6a, lines: [
    'أهلاً يا بطل! أنا سالم، ببيع وأشتري، والدنيا عندي حساب.',
    'زي ما بيقولوا: «الصبر مفتاح الفرج» — باب القلعة ده مقفول برون، مش بالعافية.',
    'روح للحكيم اللي واقف عند البوابة، هو اللي فاهم سر الرون.'
  ] },
  { id: 'farmer', kind: 'woman', name: 'أم فاطمة', x: -11, z: 19, tint: 0x8a6a5a, lines: [
    'أنا فاطمة، بشتغل في الأرض من قبل ما الشمس تطلع.',
    '«اللي يزرع الخير يحصد السعادة» — لو لقيت حجر لامع في الحقل هاتهولي.',
    'الجواهر اللي في غابة السنط بتحل مشاكل كتير، صدقني.'
  ] },
  { id: 'smith', kind: 'man', name: 'كريم الحداد', x: 68, z: 44, tint: 0x6a5a4a, lines: [
    'أنا كريم، بحدّد الحديد من وأنا صغير.',
    '«الحديد ما يلينش غير بالنار» — وسيفك ده محتاج شغل.',
    'جيبلي ٣ جواهر من الغابة وأنا أعملك حاجة تفرحك.'
  ] },
  { id: 'guard', kind: 'man', name: 'الحارس طارق', x: -8, z: -6, tint: 0x5a6a5a, lines: [
    'ممنوع حد يدخل القلعة غير اللي يحل الرون.',
    '«اللي بيخاف من العفريت يطلعله» — متخافش، بس خد بالك.',
    'أنا واقف هنا من الصبح، شفت حصان بيجري ورا الطيور!'
  ] },
  { id: 'girl', kind: 'girl', name: 'مريم', x: 56, z: 30, tint: 0x8a5a6a, lines: [
    'بتعرف تلعب «ساحة الكلمات»؟ أنا جبت ٩٠ نقطة!',
    '«اللي يلعب كتير ينسى نفسه» — بس اللعبة دي بتعلّم برضه.',
    'الكشك اللي هناك ده أحلى حاجة في القرية.'
  ] },
  { id: 'kid', kind: 'kid', name: 'يوسف', x: 6, z: 25, tint: 0x6a7a8a, lines: [
    'شفت الحصان اللي عند البوابة؟ بيجري أسرع مني بكتير!',
    '«العلم في الصغر كالنقش على الحجر» — قالها لي الحكيم.',
    'أنا نفسي أبقى حارس قلعة لما أكبر… بس الأول لازم أعرف القواعد 😅'
  ] }
];
const villagerNodes = [];
const talkedTo = new Set();

/* ---------------- شخصيات مصرية (فلاح/ست بطرح/شيخ بعمة/عيال) ---------------- */
const SKIN_TONES = [0xc68642, 0xa9662f, 0xd29a63, 0x8d5524];
function dressEgyptian(model, kind, tint, gltf) {
  const cloth = (col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.96, metalness: 0.0, side: THREE.DoubleSide, flatShading: false });
  const skin = SKIN_TONES[Math.floor(Math.random() * SKIN_TONES.length)];
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const H = box.max.y - box.min.y || 1;
  const y0 = box.min.y;

  // ألوان: بشرة + هدوم الموديل الأصلي
  const fixMat = (mt) => {
    const c = mt.clone();
    const n = (c.name || '').toLowerCase();
    if (n.includes('skin')) c.color = new THREE.Color(skin);
    else if (n.includes('eye')) { /* سيبها */ }
    else c.color = new THREE.Color(tint).offsetHSL(0, 0, (Math.random() - 0.5) * 0.06);
    c.roughness = 0.95; c.metalness = 0.0;
    return c;
  };
  const hidden = new THREE.MeshStandardMaterial({ visible: false });
  model.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const isHead = /head/i.test(o.name || '');
    const conv = (mt) => (isHead && /beige/i.test(mt.name || '') ? hidden : fixMat(mt));
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    o.castShadow = true; o.receiveShadow = true;
  });

  const mesh = (geo, col) => { const m = new THREE.Mesh(geo, cloth(col)); m.castShadow = true; m.receiveShadow = true; return m; };

  // قشرة قماش: بروفايل (نصف قطر, ارتفاع) + كسرة قماش (folds) + فتحة قدام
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

  const isWoman = kind === 'woman' || kind === 'girl';
  const isElder = kind === 'elder';
  const isKid = kind === 'kid';
  const base = new THREE.Color(tint);
  const robeCol = isElder ? 0xf1ebdc
    : isWoman ? base.clone().offsetHSL(0, 0.06, 0.10).getHex()
    : base.clone().offsetHSL(0, -0.06, 0.30).getHex();
  const trimCol = new THREE.Color(robeCol).offsetHSL(0, 0, -0.16).getHex();

  // جلابية: بروفايل من الرجل للكتف + كسرة قماش
  const hemR = H * (isWoman ? 0.200 : isKid ? 0.175 : 0.190);
  const waistR = H * 0.110;
  const chestR = H * 0.132;
  const topY = y0 + H * (isWoman ? 0.78 : isKid ? 0.68 : 0.76);
  const robePts = [
    [hemR * 0.88, y0 + H * 0.022],
    [hemR, y0 + H * 0.055],
    [hemR * 0.97, y0 + H * 0.14],
    [hemR * 0.86, y0 + H * 0.27],
    [waistR * 1.04, y0 + H * 0.38],
    [waistR, y0 + H * 0.47],
    [waistR * 1.08, y0 + H * 0.58],
    [chestR, y0 + H * 0.66],
    [chestR * 0.74, y0 + H * 0.73],
    [H * 0.058, topY]
  ];
  const robe = mesh(clothShell(robePts, { folds: 0.045, foldN: 11, zScale: 0.80, seg: 40 }), robeCol);
  model.add(robe);

  // كمّين (أكمام واسعة)
  const sleeve = (sx) => {
    const g = clothShell([
      [H * 0.048, H * 0.030], [H * 0.056, -H * 0.045], [H * 0.070, -H * 0.120],
      [H * 0.088, -H * 0.200], [H * 0.101, -H * 0.268]
    ], { folds: 0.085, foldN: 9, seg: 20, zScale: 0.92 });
    const m = mesh(g, robeCol);
    m.position.set(sx * chestR * 0.94, y0 + H * 0.720, 0);
    m.rotation.z = sx * 0.13;
    return m;
  };
  model.add(sleeve(1)); model.add(sleeve(-1));

  // فتحة الرقبة + زرار
  const collar = mesh(new THREE.TorusGeometry(H * 0.058, H * 0.011, 8, 22), trimCol);
  collar.rotation.x = Math.PI / 2; collar.position.y = topY - H * 0.004;
  model.add(collar);
  const placket = mesh(new THREE.BoxGeometry(H * 0.020, H * 0.115, H * 0.010), trimCol);
  placket.position.set(0, topY - H * 0.062, chestR * 0.90);
  model.add(placket);

  // حزام
  const belt = mesh(new THREE.TorusGeometry(waistR * 1.10, H * 0.011, 8, 24), isWoman ? 0x7a2f3a : 0x6b5540);
  belt.rotation.x = Math.PI / 2; belt.position.y = y0 + H * 0.435; belt.scale.z = 0.84;
  model.add(belt);

  // مكان الراس الحقيقي من عظمة Head (مش تخمين)
  const headObj = model.getObjectByName('Head');
  model.updateMatrixWorld(true);
  const hp = new THREE.Vector3(0, y0 + H * 0.885, 0);
  if (headObj) hp.setFromMatrixPosition(headObj.matrixWorld);
  const hx = hp.x, hy = hp.y, hz = hp.z;

  if (isWoman) {
    const tarhaCol = kind === 'girl' ? 0xd9b9c4 : 0x2a4356;
    // طرحة واحدة من فوق الراس ومرمية على الكتفين، مفتوحة من قدام
    let crownTop = hy + H * 0.150, crownR = H * 0.104;
    const hm = model.getObjectByName('Farmer_Head');
    if (hm) {
      const hb = new THREE.Box3().setFromObject(hm);
      crownTop = Math.min(Math.max(hb.max.y + H * 0.012, hy + H * 0.075), hy + H * 0.210);
      crownR = Math.min(Math.max((hb.max.x - hb.min.x), (hb.max.z - hb.min.z)) * 0.56, H * 0.140);
    }
    const scarfPts = [
      [crownR * 0.05, crownTop],
      [crownR * 0.62, crownTop - H * 0.018],
      [crownR * 0.96, hy + H * 0.086],
      [crownR, hy + H * 0.040],
      [crownR * 1.02, hy - H * 0.010],
      [H * 0.114, hy - H * 0.060],
      [H * 0.136, hy - H * 0.120],
      [H * 0.158, hy - H * 0.190],
      [H * 0.168, hy - H * 0.250]
    ];
    const scarf = mesh(clothShell(scarfPts, { folds: 0.045, foldN: 10, seg: 32, gap: 1.25, zScale: 0.95 }), tarhaCol);
    scarf.position.set(hx, 0, hz);
    model.add(scarf);
  } else if (isElder) {
    const wrap = mesh(clothShell([
      [H * 0.050, hy + H * 0.060],
      [H * 0.072, hy + H * 0.044],
      [H * 0.082, hy + H * 0.020],
      [H * 0.080, hy - H * 0.004],
      [H * 0.070, hy - H * 0.020]
    ], { folds: 0.13, foldN: 15, seg: 26 }), 0xece6d6);
    wrap.position.set(hx, 0, hz);
    model.add(wrap);
    const dome = mesh(new THREE.SphereGeometry(H * 0.056, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), 0xece6d6);
    dome.position.set(hx, hy + H * 0.042, hz);
    model.add(dome);
    const tail = mesh(new THREE.BoxGeometry(H * 0.050, H * 0.110, H * 0.012), 0xe4ddc9);
    tail.position.set(hx, hy - H * 0.030, hz - H * 0.095);
    tail.rotation.x = 0.16;
    model.add(tail);
    const beard = mesh(new THREE.ConeGeometry(H * 0.034, H * 0.098, 12), 0xf3f0e8);
    beard.rotation.x = Math.PI; beard.scale.z = 0.6;
    beard.position.set(hx, hy - H * 0.086, hz + H * 0.058);
    model.add(beard);
  } else if (isKid) {
    const cap = mesh(new THREE.SphereGeometry(H * 0.082, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.44), new THREE.Color(tint).offsetHSL(0, 0.05, -0.10).getHex());
    cap.position.set(hx, hy + H * 0.028, hz);
    model.add(cap);
  } else {
    const cap = mesh(clothShell([[H * 0.074, hy + H * 0.052], [H * 0.080, hy + H * 0.032], [H * 0.078, hy + H * 0.012]],
      { folds: 0.03, foldN: 10, seg: 20 }), new THREE.Color(tint).offsetHSL(0, 0, -0.14).getHex());
    cap.position.set(hx, 0, hz);
    model.add(cap);
  }
  return model;
}

function loadVillagers() {
  VILLAGERS.forEach((v) => {
    const y = terrainHeight(v.x, v.z);
    const node = { id: v.id, pos: new THREE.Vector3(v.x, y, v.z) };
    const group = new THREE.Group();
    group.position.set(v.x, y, v.z);
    group.rotation.y = Math.atan2(0 - v.x, 24 - v.z);
    scene.add(group);
    node.group = group;
    new GLTFLoader().load('./assets/farmer.glb', (gltf) => {
      const m = gltf.scene;
      const kind = v.kind || 'man';
      dressEgyptian(m, kind, v.tint, gltf);
      const box = new THREE.Box3().setFromObject(m);
      const h = box.max.y - box.min.y || 1;
      const targetH = kind === 'kid' ? 1.12 : kind === 'girl' ? 1.3 : 1.85;
      m.scale.setScalar(targetH / h);
      box.setFromObject(m);
      m.position.y = -box.min.y;
      m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      group.add(m);
      group.add(blobShadow(1.9));
      const mixer = new THREE.AnimationMixer(m);
      const idle = gltf.animations.find((c) => /idle/i.test(c.name));
      if (idle) mixer.clipAction(idle).play();
      node.mixer = mixer;
    }, undefined, () => {});
    villagerNodes.push(node);
  });
}

function talkTo(v) {
  const data = VILLAGERS.find((x) => x.id === v.id);
  ui.say(data.name, data.lines, () => {
    if (!talkedTo.has(v.id)) {
      talkedTo.add(v.id);
      addReward(5, 0);
      if (talkedTo.size === VILLAGERS.length) {
        addReward(20, 1);
        ui.toast('مهمة جانبية: كلّمت كل أهل القرية! +20 عملة ونجمة ⭐', 3500);
      } else {
        ui.toast(`كلّمت ${talkedTo.size} من ${VILLAGERS.length} من أهل القرية`, 2200);
      }
    }
  });
}

buildAll().then(() => {
  loadNPC();
  loadVillagers();
  loadGame();
  makeAnimals(scene, terrainHeight).then((animals) => {
    world.animals = animals;
    animals.list.filter((a) => a.interactive).forEach((a, i) => {
      interactables.push({
        id: 'animal_' + i, pos: a.pos, r: 4.0, label: a.kind === 'horse' ? (mountedHorse === a ? 'انزل من الحصان' : 'اركب ' + a.name) : 'اقترب من ال' + a.name,
        enabled: () => true,
        action: () => {
          if (a.kind === 'horse') { toggleMount(a); return; }
          if (!a.used) {
            a.used = true;
            addReward(a.reward, 0);
            sfx.reward();
            ui.toast('مسحت على ال' + a.name + '! +' + a.reward + ' عملات', 2400);
            saveGame();
          } else {
            ui.toast('ال' + a.name + ' مبسوط منك 🐴', 1600);
          }
        }
      });
    });
  });
  /* ---------------- جزيرة النيل: فلوكة + كنز + زعيم ---------------- */
  const ISLAND = { x: 84, z: -78 };
  const onIsland = () => Math.hypot(player.pos.x - ISLAND.x, player.pos.z + 78) < 16;
  function feluccaTrip() {
    if (onIsland()) {
      const sp = safeSpot(81, -44);
      player.pos.x = sp.x; player.pos.z = sp.z;
      player.pos.y = terrainHeight(sp.x, sp.z);
      sfx.reward();
      ui.toast('رجعت للميناء بالفلوكة ⛵', 2200);
    } else {
      player.pos.x = 84; player.pos.z = -74;
      player.pos.y = terrainHeight(84, -74);
      state.islandVisited = true;
      sfx.gate();
      ui.toast('وصلت جزيرة النيل! ⛵ في كنز عند المقام', 2800);
      setObjective('افتح صندوق جزيرة النيل');
      saveGame();
    }
    if (player.vel && player.vel.set) player.vel.set(0, 0, 0);
  }
  interactables.push({
    id: 'felucca', pos: new THREE.Vector3(81, 0, -44), r: 5.0,
    label: 'اركب الفلوكة', enabled: () => true,
    action: () => {
      if (onIsland()) return feluccaTrip();
      if (Math.hypot(player.pos.x - 81, player.pos.z + 44) < 6) return feluccaTrip();
      ui.toast('الفلوكة واقفة عند ميناء النيل', 1800);
    }
  });
  interactables.push({
    id: 'islandChest', pos: new THREE.Vector3(84, 0, -83), r: 4.0,
    label: 'افتح صندوق الجزيرة', enabled: () => !state.islandChest,
    action: () => {
      state.islandChest = true;
      addReward(25, 1);
      sfx.reward();
      ui.toast('كنز الجزيرة! +25 عملة ونجمة ⭐', 3000);
      saveGame();
    }
  });

  /* الزعيم عند بوابة القلعة */
  interactables.push({
    id: 'boss', pos: new THREE.Vector3(0, 0, -18), r: 5.0,
    label: state.bossDone ? 'الزعيم انهزم خلاص' : 'قاتل زعيم القلعة',
    enabled: () => true,
    action: () => {
      if (state.bossDone) { ui.toast('الزعيم بقى صاحبك بعد ما غلبته ⚔️', 2000); return; }
      ui.say('زعيم القلعة', ['أنا حارس القلعة! لو جاوبت صح على أسئلتي هعدّيك… ولو غلطت هتخسر صحة!'], () => {
        ui.quiz(pickQuestions(5), { title: '⚔️ معركة الزعيم' }, (res) => {
          const dmg = res.wrong * 16;
          state.hp = Math.max(5, state.hp - dmg);
          if (res.wrong <= 2) {
            state.bossDone = true;
            addReward(40, 2);
            sfx.reward();
            ui.toast('غلبت زعيم القلعة! +40 عملة ونجمتين ⭐⭐', 3500);
          } else {
            ui.toast('الزعيم غلبك… خسرت ' + dmg + '% من صحتك، جرّب تاني', 3200);
          }
          saveGame();
        });
      });
    }
  });
  /* ---------------- المعبد والواحة: نقاط تفاعل ---------------- */
  interactables.push({
    id: 'obelisk', pos: new THREE.Vector3(119, 0, 73), r: 4.5,
    label: state.templeDone ? 'المسلة اتحفظت' : 'احفظ نقش المسلة',
    enabled: () => !state.templeDone,
    action: () => {
      state.templeDone = true;
      addReward(15, 1);
      sfx.reward();
      ui.say('نقش المعبد', ['ده نقش قديم بيقول: «اللي بيتعلم، بيحكم النور». حفظته في مذكرتك.'], () => {
        ui.toast('حفظت نقش المعبد! +15 عملة ونجمة ⭐', 2600);
      });
      saveGame();
    }
  });
  interactables.push({
    id: 'spring', pos: new THREE.Vector3(-136, 0, 46), r: 5.0,
    label: state.oasisDrink ? 'شربت من العين' : 'اشرب من عين الواحة',
    enabled: () => !state.oasisDrink,
    action: () => {
      state.oasisDrink = true;
      state.hp = Math.min(100, state.hp + 25);
      sfx.reward();
      ui.toast('المية سقّعتك! رجعتلك 25% من صحتك 💧', 2600);
      saveGame();
    }
  });
  initInteractables();
  onResize();
  ui.setProgress(1, 'جاهز!');
  const best = Number(localStorage.getItem('gc_best_stars') || 0);
  if (best) ui.setBest(`أفضل نتيجة عندك: ⭐ ${best}`);
  setTimeout(() => ui.showStart(), 220);
  requestAnimationFrame((t) => { last = t; frame(t); });
  const caseId = new URLSearchParams(location.search).get('case');
  if (caseId) {
    import('./case.js').then((m) => {
      try { m.initCase({ THREE, scene, player, world, ui, sfx, terrainHeight, state }); }
      catch (e) { console.error('case init failed', e); }
    }).catch((e) => console.error('case import failed', e));
  }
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
