/* ============================================================
   MYSTERY CASE — القضية ٠٠١: الكنز المفقود
   مود تحقيق 3D فوق نفس العالم: أدلة، شهود، ألغاز، أسئلة إنجليزي،
   لوحة أدلة، وتقرير نهائي. بيشتغل بس لما الصفحة تكون case/index.html
   ============================================================ */

const SAVE_KEY = 'mc_case1';

const CLUES = [
  { id: 'c1', x: 10, z: 6, name: 'قصاصة ورق مقطوعة', line: 'مكتوب عليها رقم «٤» وكلمة ناقصة: TREA… — دي ورقة من دفتر التاجر.' },
  { id: 'c2', x: -16, z: 12, name: 'أثر حذاء في الطين', line: 'أثر حذاء كبير متجه ناحية النهر، ومعاه خط من الرمل الناعم.' },
  { id: 'c3', x: 4, z: 28, name: 'خرزة زرقاء', line: 'خرزة من عقد مريم — يعني حد كان واقف هنا وقت السرقة.' },
  { id: 'c4', x: 26, z: 36, name: 'حبل مربوط', line: 'حبل غليظ مربوط بحلقة، الطرف التاني متقطع بسكين.' },
  { id: 'c5', x: -26, z: 30, name: 'كيس قماش', line: 'كيس فاضي عليه علامة دكان سالم، ومليان تراب نهر.' },
  { id: 'c6', x: 36, z: 12, name: 'مفتاح صغير صدئ', line: 'مفتاح قديم لسه فيه صدأ — بيفتح صندوق صغير مش باب.' },
  { id: 'c7', x: -4, z: -18, name: 'خدش على الحجر', line: 'خدش على حجر بوابة القلعة، مكتوب جنبه رقم «٧».' },
  { id: 'c8', x: 58, z: 44, name: 'قضيب حديد', line: 'قضيب من ورشة كريم الحداد، طرفه مطعوج كأنه اتستخدم كعتلة.' },
  { id: 'c9', x: 70, z: 20, name: 'دفتر صغير', line: 'دفتر فيه أرقام مبعثرة… «١» و«٧» و«٤» مكتوبين بلون تاني.' },
  { id: 'c10', x: 0, z: 58, name: 'قنديل قديم', line: 'قنديل لسه فيه زيت، ونور بيلمع على حرف رقم «١» محفور في قاعدته.' }
];

const PLACE = {
  c1: 'دكان عم سالم', c2: 'شمال السوق', c3: 'جنب البير', c4: 'ناحية الميناء', c5: 'طريق المزارع',
  c6: 'ورا دكان الحداد', c7: 'بوابة القلعة', c8: 'ورشة كريم الحداد', c9: 'رصيف الميناء', c10: 'مدخل السوق'
};

const WITNESSES = {
  merchant: {
    name: 'عم سالم التاجر',
    lines: [
      'أنا اللي بلّغت! الصندوق اللي فيه الكنز كان عندي في الدكان، ولقيته فاضي الصبح.',
      'لقيت قصاصة ورقة على الأرض جنب الشباك، مكتوب عليها «٤». شوفتها؟ دور حوالين دكاني.',
      'اللي سرق عارف الدكان كويس… وشكل الحبل اللي اتربط بيه الصندوق من عند الميناء.'
    ],
    clue: 'c1'
  },
  girl: {
    name: 'مريم',
    lines: [
      'كنت بلعب هنا امبارح بالليل، وشفت راجل غريب ماشي ناحية النهر.',
      'كان لابس جزمة كبيرة، وأثره باين في الطين… وبعدين لقيت خرزة من عقدي وقعت هناك.',
      'لو لقيت الخرزة، يبقى الراجل ده عدّى من جنب البيت.'
    ],
    clue: 'c3'
  },
  guard: {
    name: 'الحارس طارق',
    lines: [
      'أنا واقف عند البوابة من الفجر، ومحدش دخل القلعة قبل ما أفتح.',
      'بس لقيت خدش على الحجر عند البوابة، وجنبه رقم «٧» — حد كان بيحاول يفتح حاجة هنا.',
      'الحداد كريم كان بيشتغل في ورشته بعد نص الليل. اسأله.'
    ],
    clue: 'c7'
  }
};

const QUESTIONS = [
  { q: 'My father .......... to work by car every day.', o: ['go', 'goes', 'going', 'gone'], a: 1, why: 'فاعل مفرد (father) في المضارع البسيط بياخد s.' },
  { q: 'He has lived here .......... 2019.', o: ['for', 'since', 'from', 'at'], a: 1, why: 'since مع نقطة زمنية محددة، for مع مدة.' },
  { q: 'If it .......... tomorrow, we will stay at home.', o: ['rain', 'rains', 'rained', 'raining'], a: 1, why: 'الشرط الأول: if + مضارع بسيط، والنتيجة will + مصدر.' },
  { q: 'She is the .......... girl in the class.', o: ['clever', 'cleverer', 'cleverest', 'more clever'], a: 2, why: 'التفضيل مع الصفة القصيرة: the + est.' },
  { q: "I'm looking forward .......... you again.", o: ['to see', 'to seeing', 'see', 'seeing'], a: 1, why: 'look forward to + اسم/فعل + ing.' },
  { q: 'The book .......... by Naguib Mahfouz.', o: ['wrote', 'was written', 'written', 'is writing'], a: 1, why: 'المبني للمجهول: was/were + التصريف التالت.' },
  { q: 'Neither Ali .......... his friends were late.', o: ['or', 'nor', 'and', 'but'], a: 1, why: 'neither … nor.' },
  { q: 'He asked me .......... I had finished my homework.', o: ['that', 'if', 'because', 'so'], a: 1, why: 'الكلام المنقول للسؤال بنستخدم if/whether.' },
  { q: 'This is the man .......... helped me yesterday.', o: ['which', 'who', 'whose', 'whom'], a: 1, why: 'who للعاقل لما يكون فاعل.' },
  { q: "You .......... smoke here. It's forbidden.", o: ["mustn't", "needn't", "don't have to", 'can'], a: 0, why: "mustn't = ممنوع، مش بس مش لازم." },
  { q: 'The Nile is important for Egypt because it ..........', o: ['is the longest river only', 'gives water and fertile land', 'is near the desert', 'has many fish'], a: 1, why: 'النيل بيدي مصر المية والأرض الخصبة.' },
  { q: 'The word «ancient» means ..........', o: ['very new', 'very old', 'very big', 'very fast'], a: 1, why: 'ancient = قديم جدًا.' },
  { q: 'A person who steals things is called a ..........', o: ['chief', 'thief', 'belief', 'leaf'], a: 1, why: 'thief = الحرامي.' },
  { q: 'She .......... TV when the phone rang.', o: ['watched', 'was watching', 'watches', 'is watching'], a: 1, why: 'حدث طويل في الماضي + حدث قصير: past continuous.' },
  { q: "I'd rather .......... at home tonight.", o: ['stay', 'staying', 'to stay', 'stayed'], a: 0, why: "would rather + مصدر بدون to." }
];

const ORDER_STEPS = [
  'اللص دخل المخزن قبل الفجر',
  'قطع الحبل وربط الصندوق',
  'شال الصندوق على الفلوكة',
  'غطّى أثره بالرمل'
];

const CODE = ['4', '7', '1'];

const WORD = 'TREASURE';

const RANKS = [
  { min: 280, name: 'محقق أسطوري', icon: '🏆' },
  { min: 230, name: 'محقق أول', icon: '🥇' },
  { min: 150, name: 'محقق', icon: '🥈' },
  { min: 0, name: 'متدرّب تحقيق', icon: '🔍' }
];

const STYLE = `
#mcBtn{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:40;display:flex;align-items:center;gap:8px;
  background:linear-gradient(180deg,#16213c,#0d1428);border:1px solid rgba(212,175,55,.55);color:#f2e6c2;
  padding:9px 16px;border-radius:999px;font:600 14px/1 "Cairo",system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45)}
#mcBtn b{color:#ffd76a}
#mcBtn .mc-dot{width:9px;height:9px;border-radius:50%;background:#ffd76a;box-shadow:0 0 10px #ffd76a}
#mcPanel{position:fixed;inset:0;z-index:60;background:rgba(4,7,16,.86);backdrop-filter:blur(6px);display:flex;align-items:stretch;justify-content:center;padding:10px}
#mcPanel.hidden{display:none}
.mc-card{width:min(940px,100%);background:linear-gradient(180deg,#0e1730,#0a1122);border:1px solid rgba(212,175,55,.35);border-radius:18px;
  display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.6);font-family:"Cairo",system-ui,sans-serif;color:#e9e2cf}
.mc-head{display:flex;align-items:center;gap:10px;padding:10px 14px;background:linear-gradient(90deg,rgba(212,175,55,.16),transparent);border-bottom:1px solid rgba(212,175,55,.22)}
.mc-head h2{margin:0;font-size:17px;color:#ffd76a;letter-spacing:.3px}
.mc-head .mc-sub{font-size:12px;opacity:.75}
.mc-head>div{min-width:0}
@media (max-height:430px){
  .mc-head{padding:6px 10px;gap:8px}
  .mc-head h2{font-size:14px}
  .mc-head .mc-sub{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mc-x{width:28px;height:28px;font-size:14px}
  .mc-tabs{padding:6px 10px 0;gap:5px}
  .mc-tabs button{padding:5px 9px;font-size:12px}
  .mc-body{padding:8px 10px 12px}
  .mc-row{padding:7px 9px;margin-bottom:6px}
}
.mc-x{margin-inline-start:auto;background:transparent;border:1px solid rgba(212,175,55,.4);color:#ffd76a;border-radius:10px;width:34px;height:34px;font-size:16px}
.mc-tabs{display:flex;gap:6px;padding:8px 12px 0;flex-wrap:wrap}
.mc-tabs button{background:#111c36;border:1px solid rgba(255,255,255,.08);color:#cfc7b2;padding:7px 12px;border-radius:10px;font:600 13px/1 "Cairo",system-ui,sans-serif}
.mc-tabs button.on{background:linear-gradient(180deg,#2a3a63,#1a2645);color:#ffd76a;border-color:rgba(212,175,55,.5)}
.mc-body{flex:1;overflow:auto;padding:12px 14px 18px;-webkit-overflow-scrolling:touch}
.mc-row{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:12px;background:#0f1a31;border:1px solid rgba(255,255,255,.05);margin-bottom:8px}
.mc-row .ic{font-size:17px;line-height:1.2}
.mc-row b{display:block;font-size:14px;color:#f4ead0}
.mc-row span{font-size:12.5px;opacity:.85;line-height:1.55;direction:rtl;unicode-bidi:isolate}
.mc-row b{direction:rtl;unicode-bidi:isolate}
.mc-row>div{direction:rtl;unicode-bidi:isolate}
.mc-sub{direction:rtl;unicode-bidi:isolate}
.mc-row.miss{opacity:.5}
.mc-row.ok{border-color:rgba(212,175,55,.45);background:linear-gradient(90deg,rgba(212,175,55,.12),#0f1a31)}
.mc-btn{background:linear-gradient(180deg,#d9b545,#b3902c);color:#20180a;border:0;border-radius:12px;padding:10px 16px;font:700 14px/1 "Cairo",system-ui,sans-serif;margin:6px 0}
.mc-btn.ghost{background:#16213c;color:#ffd76a;border:1px solid rgba(212,175,55,.4)}
.mc-q{font-size:16px;line-height:1.7;direction:ltr;text-align:left;background:#0f1a31;border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:12px}
.mc-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.mc-opt{direction:ltr;text-align:left;background:#111c36;border:1px solid rgba(255,255,255,.1);color:#e9e2cf;border-radius:12px;padding:11px 12px;font:600 14px/1.4 "Cairo",system-ui,sans-serif}
.mc-opt.right{background:#12351f;border-color:#2f9d5b;color:#b8f5cf}
.mc-opt.wrong{background:#3a1620;border-color:#a33;color:#ffc9c9}
.mc-fb{margin-top:10px;font-size:13px;line-height:1.6;color:#ffd76a}
.mc-words{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:14px 0}
.mc-words button{width:44px;height:44px;border-radius:10px;background:#16213c;border:1px solid rgba(212,175,55,.4);color:#ffd76a;font:700 18px/1 "Cairo",system-ui,sans-serif}
.mc-slots{direction:ltr;display:flex;gap:6px;justify-content:center;font:700 20px/1 "Cairo",monospace;letter-spacing:4px;color:#ffd76a;min-height:28px}
.mc-pad{display:grid;grid-template-columns:repeat(3,64px);gap:8px;justify-content:center;margin-top:12px}
.mc-pad button{height:52px;border-radius:12px;background:#16213c;border:1px solid rgba(212,175,55,.4);color:#ffd76a;font:700 18px/1 "Cairo",system-ui,sans-serif}
.mc-code{direction:ltr;text-align:center;font:700 28px/1 monospace;letter-spacing:10px;color:#ffd76a;margin:6px 0}
.mc-stat{display:flex;justify-content:space-between;gap:10px;padding:8px 2px;border-bottom:1px dashed rgba(255,255,255,.1);font-size:13.5px}
.mc-stat b{color:#ffd76a}
.mc-rank{text-align:center;padding:14px;font-size:20px;color:#ffd76a}
.mc-shake{animation:mcs .3s}
@keyframes mcs{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
`;

export function initCase(ctx) {
  const { THREE, scene, player, world, ui, sfx, terrainHeight, state } = ctx;

  /* ---------- ستايل + DOM ---------- */
  const st = document.createElement('style');
  st.textContent = STYLE;
  document.head.appendChild(st);

  const btn = document.createElement('button');
  btn.id = 'mcBtn';
  btn.innerHTML = '<span class="mc-dot"></span> الملف <b id="mcCount">0/10</b>';
  document.getElementById('hud').appendChild(btn);

  const panel = document.createElement('div');
  panel.id = 'mcPanel';
  panel.className = 'hidden';
  panel.innerHTML = `
    <div class="mc-card">
      <div class="mc-head">
        <div>
          <h2>MYSTERY CASE · القضية ٠٠١</h2>
          <div class="mc-sub">الكنز المفقود — حقّق، اجمع الأدلة، واسأل الشهود</div>
        </div>
        <button class="mc-x" id="mcClose">✕</button>
      </div>
      <div class="mc-tabs">
        <button data-t="board" class="on">لوحة الأدلة</button>
        <button data-t="puz">الألغاز</button>
        <button data-t="exam">أسئلة الإنجليزي</button>
        <button data-t="report">التقرير</button>
      </div>
      <div class="mc-body" id="mcBody"></div>
    </div>`;
  document.body.appendChild(panel);
  const body = panel.querySelector('#mcBody');
  const countEl = btn.querySelector('#mcCount');

  /* ---------- الحالة ---------- */
  const S = load();
  function load() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch (e) { d = {}; }
    return {
      found: Array.isArray(d.found) ? d.found : [],
      asked: Array.isArray(d.asked) ? d.asked : [],
      solved: Array.isArray(d.solved) ? d.solved : [],
      answers: d.answers && typeof d.answers === 'object' ? d.answers : {},
      finished: !!d.finished
    };
  }
  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
  }
  const has = (a, v) => a.indexOf(v) !== -1;

  function score() {
    const q = Object.keys(S.answers).filter((k) => S.answers[k]).length;
    return S.found.length * 10 + S.solved.length * 20 + q * 10;
  }
  function rankOf(s) { return RANKS.find((r) => s >= r.min); }

  /* ---------- علامات الأدلة في العالم ---------- */
  const gemGeo = new THREE.OctahedronGeometry(0.42, 0);
  const ringGeo = new THREE.RingGeometry(0.85, 1.15, 24);
  const markers = CLUES.map((c) => {
    const g = new THREE.Group();
    const y = terrainHeight(c.x, c.z);
    g.position.set(c.x, y, c.z);
    const gem = new THREE.Mesh(gemGeo, new THREE.MeshStandardMaterial({
      color: 0xffd76a, emissive: 0xd4af37, emissiveIntensity: 1.5, roughness: 0.35, metalness: 0.2
    }));
    gem.position.y = 1.15;
    gem.castShadow = false;
    g.add(gem);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
      color: 0xffd76a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false
    }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    g.add(ring);
    scene.add(g);
    const node = { clue: c, group: g, gem, ring, taken: has(S.found, c.id) };
    if (node.taken) g.visible = false;
    return node;
  });

  /* ---------- الشهود: بنستخدم حوار اللعبة نفسه ---------- */
  function talk(id) {
    const w = WITNESSES[id];
    if (!w) return false;
    const lines = w.lines.slice();
    if (has(S.asked, id)) lines.push('زي ما قلتلك… دور كويس حوالين المكان، الأدلة مش بعيدة.');
    ui.say(w.name, lines, () => {
      if (!has(S.asked, id)) {
        S.asked.push(id);
        save();
        sfx.reward();
        ui.toast('سجّلت شهادة ' + w.name + ' في الملف', 2600);
        refresh();
      }
    });
    return true;
  }

  /* ---------- جمع الدليل ---------- */
  function collect(node) {
    if (node.taken) return;
    node.taken = true;
    node.group.visible = false;
    S.found.push(node.clue.id);
    save();
    sfx.reward();
    ui.toast('دليل جديد: ' + node.clue.name + ' (' + S.found.length + '/10)', 3000);
    ui.say('دليل: ' + node.clue.name, [node.clue.line], () => {});
    refresh();
  }

  /* ---------- التحديث من حلقة اللعبة ---------- */
  let t0 = 0;
  function update(dt) {
    t0 += dt;
    for (const n of markers) {
      if (n.taken) continue;
      n.gem.rotation.y += dt * 1.6;
      n.gem.position.y = 1.15 + Math.sin(t0 * 2 + n.clue.x) * 0.12;
      n.ring.rotation.z += dt * 0.6;
      if (!state.started || ui.busy) continue;
      const d = Math.hypot(player.pos.x - n.clue.x, player.pos.z - n.clue.z);
      if (d < 2.4) collect(n);
    }
  }

  /* ---------- الواجهة ---------- */
  function refresh() {
    countEl.textContent = S.found.length + '/10';
    if (!panel.classList.contains('hidden')) render();
  }

  let tab = 'board';
  panel.querySelectorAll('.mc-tabs button').forEach((b) => {
    b.addEventListener('click', () => {
      tab = b.dataset.t;
      panel.querySelectorAll('.mc-tabs button').forEach((x) => x.classList.toggle('on', x === b));
      sfx.click();
      render();
    });
  });
  panel.querySelector('#mcClose').addEventListener('click', () => { sfx.click(); closePanel(); });
  btn.addEventListener('click', () => { sfx.click(); openPanel(); });

  function openPanel() { panel.classList.remove('hidden'); ui.busy = true; ui.hidePrompt(); render(); }
  function closePanel() { panel.classList.add('hidden'); ui.busy = false; }

  function render() {
    if (tab === 'board') body.innerHTML = viewBoard();
    else if (tab === 'puz') body.innerHTML = viewPuzzles();
    else if (tab === 'exam') body.innerHTML = viewExam();
    else body.innerHTML = viewReport();
    wire();
  }

  function viewBoard() {
    const rows = CLUES.map((c) => {
      const ok = has(S.found, c.id);
      return `<div class="mc-row ${ok ? 'ok' : 'miss'}"><span class="ic">${ok ? '🔎' : '❔'}</span>
        <div><b>${ok ? c.name : 'دليل مقفول — ' + c.name}</b><span>${ok ? c.line : '📍 المكان: ' + (PLACE[c.id] || 'في القرية') + ' — امشي ناحيته والدليل هيلمع لما تقرب منه.'}</span></div></div>`;
    }).join('');
    const w = Object.keys(WITNESSES).map((k) => {
      const ok = has(S.asked, k);
      return `<div class="mc-row ${ok ? 'ok' : 'miss'}"><span class="ic">${ok ? '🗣️' : '👤'}</span>
        <div><b>${WITNESSES[k].name}</b><span>${ok ? 'شهادته مسجّلة في الملف.' : 'لسه ما سألتوش — كلّمه في العالم.'}</span></div></div>`;
    }).join('');
    return `<div class="mc-row"><span class="ic">📁</span><div><b>القضية ٠٠١ — الكنز المفقود</b>
      <span>صندوق الكنز اختفى من دكان عم سالم قبل الفجر. مهمتك: اجمع ١٠ أدلة، اسأل ٣ شهود، وحل ٣ ألغاز، وبعدها اكتب تقريرك.</span></div></div>
      <div class="mc-sub" style="margin:10px 2px 6px;color:#ffd76a">الأدلة (${S.found.length}/10)</div>${rows}
      <div class="mc-sub" style="margin:12px 2px 6px;color:#ffd76a">الشهود (${S.asked.length}/3)</div>${w}`;
  }

  function viewPuzzles() {
    const p1 = has(S.solved, 'word'), p2 = has(S.solved, 'order'), p3 = has(S.solved, 'code');
    return `
      <div class="mc-row ${p1 ? 'ok' : ''}"><span class="ic">🔤</span><div><b>لغز ١ — الكلمة الناقصة</b>
        <span>${p1 ? 'حلّيته: TREASURE' : 'رتّب الحروف عشان تعرف الكلمة اللي على الورقة.'}</span>
        <button class="mc-btn ${p1 ? 'ghost' : ''}" data-act="p1">${p1 ? 'شوفه تاني' : 'ابدأ اللغز'}</button></div></div>
      <div class="mc-row ${p2 ? 'ok' : ''}"><span class="ic">🧩</span><div><b>لغز ٢ — ترتيب الأحداث</b>
        <span>${p2 ? 'حلّيته: عرفت ترتيب اللي حصل.' : 'رتّب خطوات اللص من الأول للآخر.'}</span>
        <button class="mc-btn ${p2 ? 'ghost' : ''}" data-act="p2">${p2 ? 'شوفه تاني' : 'ابدأ اللغز'}</button></div></div>
      <div class="mc-row ${p3 ? 'ok' : ''}"><span class="ic">🔒</span><div><b>لغز ٣ — قفل الصندوق</b>
        <span>${p3 ? 'فتحت القفل: ٤ ٧ ١' : 'الأرقام في الأدلة بتكوّن كود القفل. جرّب تفتحه.'}</span>
        <button class="mc-btn ${p3 ? 'ghost' : ''}" data-act="p3">${p3 ? 'شوفه تاني' : 'ابدأ اللغز'}</button></div></div>`;
  }

  function viewExam() {
    const done = Object.keys(S.answers).length;
    const right = Object.keys(S.answers).filter((k) => S.answers[k]).length;
    if (done >= QUESTIONS.length) {
      return `<div class="mc-row ok"><span class="ic">📝</span><div><b>خلصت الـ${QUESTIONS.length} سؤال</b>
        <span>إجاباتك الصح: ${right} من ${QUESTIONS.length}. غلطة مش بتنقص حاجة — التقرير بيحسب اللي جاوبته صح بس.</span>
        <button class="mc-btn ghost" data-act="exam">راجع الأسئلة تاني</button></div></div>`;
    }
    const q = QUESTIONS[done];
    const opts = q.o.map((o, i) => `<button class="mc-opt" data-opt="${i}">${'ABCD'[i]}) ${o}</button>`).join('');
    return `<div class="mc-row"><span class="ic">📝</span><div><b>سؤال ${done + 1} من ${QUESTIONS.length}</b>
        <span>جاوب صح = ١٠ نقاط. الغلط مش بيأخذ منك حاجة، بس بيتسجل في التقرير.</span></div></div>
      <div class="mc-q">${q.q}</div>
      <div class="mc-opts">${opts}</div>
      <div id="mcFb" class="mc-fb"></div>`;
  }

  function viewReport() {
    const s = score();
    const r = rankOf(s);
    const qDone = Object.keys(S.answers).length;
    const qRight = Object.keys(S.answers).filter((k) => S.answers[k]).length;
    return `
      <div class="mc-rank">${r.icon} ${r.name}</div>
      <div class="mc-stat"><span>الأدلة</span><b>${S.found.length} / 10</b></div>
      <div class="mc-stat"><span>الشهود اللي سألتهم</span><b>${S.asked.length} / 3</b></div>
      <div class="mc-stat"><span>الألغاز</span><b>${S.solved.length} / 3</b></div>
      <div class="mc-stat"><span>أسئلة الإنجليزي (صح)</span><b>${qRight} / ${QUESTIONS.length}</b></div>
      <div class="mc-stat"><span>إجمالي النقاط</span><b>${s} من 310</b></div>
      <div class="mc-stat"><span>XP</span><b>${Math.round(s / 2)}</b></div>
      <button class="mc-btn" data-act="finish">${S.finished ? 'شوف التقرير النهائي' : 'اقفل القضية واكتب التقرير'}</button>
      <button class="mc-btn ghost" data-act="reset">ابدأ القضية من جديد</button>`;
  }

  function wire() {
    body.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        sfx.click();
        const a = b.dataset.act;
        if (a === 'p1') puzzleWord();
        else if (a === 'p2') puzzleOrder();
        else if (a === 'p3') puzzleCode();
        else if (a === 'exam') { S.answers = {}; save(); render(); }
        else if (a === 'finish') finish();
        else if (a === 'reset') resetCase();
      });
    });
    body.querySelectorAll('[data-opt]').forEach((b) => {
      b.addEventListener('click', () => answer(Number(b.dataset.opt)));
    });
  }

  /* ---------- الأسئلة ---------- */
  function answer(i) {
    const done = Object.keys(S.answers).length;
    const q = QUESTIONS[done];
    if (!q) return;
    const ok = i === q.a;
    S.answers['q' + done] = ok;
    save();
    body.querySelectorAll('[data-opt]').forEach((b, k) => {
      if (k === q.a) b.classList.add('right');
      else if (k === i) b.classList.add('wrong');
    });
    const fb = body.querySelector('#mcFb');
    if (fb) fb.textContent = (ok ? '✅ صح. ' : '❌ الإجابة الصح: ' + q.o[q.a] + '. ') + q.why;
    if (ok) sfx.reward(); else sfx.click();
    const btnNext = document.createElement('button');
    btnNext.className = 'mc-btn';
    btnNext.textContent = done + 1 >= QUESTIONS.length ? 'خلاص، شوف النتيجة' : 'السؤال اللي بعده';
    btnNext.addEventListener('click', () => { sfx.click(); render(); });
    body.appendChild(btnNext);
    refresh();
  }

  /* ---------- لغز ١: الكلمة ---------- */
  function puzzleWord() {
    const letters = WORD.split('');
    const shuffled = ['E', 'R', 'U', 'A', 'S', 'T', 'E'].sort(() => Math.random() - 0.5);
    let picked = [];
    const draw = () => {
      body.innerHTML = `<div class="mc-row"><span class="ic">🔤</span><div><b>الكلمة الناقصة</b>
        <span>على الورقة مكتوب TREA… وباقي الحروف متبعترة. رتّبها عشان تعرف الكلمة (معناها: كنز).</span></div></div>
        <div class="mc-slots">${picked.join(' ') || '_ _ _ _ _ _ _ _'}</div>
        <div class="mc-words">${shuffled.map((l, i) => `<button data-l="${i}" ${picked.includes(i) ? 'disabled' : ''}>${l}</button>`).join('')}</div>
        <button class="mc-btn ghost" data-clear="1">امسح</button>`;
      body.querySelectorAll('[data-l]').forEach((b) => {
        b.addEventListener('click', () => {
          sfx.click();
          const i = Number(b.dataset.l);
          if (picked.includes(i)) return;
          picked.push(i);
          if (picked.length === WORD.length) {
            const w = picked.map((k) => shuffled[k]).join('');
            if (w === WORD) {
              if (!has(S.solved, 'word')) { S.solved.push('word'); save(); sfx.reward(); }
              ui.toast('اللغز اتحل: TREASURE +20 نقطة', 2800);
              picked = [];
              tab = 'puz'; render(); return;
            }
            body.querySelector('.mc-slots').classList.add('mc-shake');
            picked = [];
            setTimeout(draw, 320);
            return;
          }
          draw();
        });
      });
      const c = body.querySelector('[data-clear]');
      if (c) c.addEventListener('click', () => { picked = []; sfx.click(); draw(); });
    };
    draw();
  }

  /* ---------- لغز ٢: الترتيب ---------- */
  function puzzleOrder() {
    const idx = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    let chosen = [];
    const draw = () => {
      body.innerHTML = `<div class="mc-row"><span class="ic">🧩</span><div><b>ترتيب الأحداث</b>
        <span>دوس على الخطوات بالترتيب الصح من الأول للآخر.</span></div></div>
        <div class="mc-slots" style="letter-spacing:0;font-size:15px">${chosen.map((i) => ORDER_STEPS[i]).join(' ← ')}</div>
        ${idx.map((i) => `<button class="mc-btn ghost" style="display:block;width:100%;text-align:right" data-s="${i}" ${chosen.includes(i) ? 'disabled' : ''}>${ORDER_STEPS[i]}</button>`).join('')}
        <button class="mc-btn ghost" data-clear="1">امسح</button>`;
      body.querySelectorAll('[data-s]').forEach((b) => {
        b.addEventListener('click', () => {
          sfx.click();
          const i = Number(b.dataset.s);
          if (chosen.includes(i)) return;
          chosen.push(i);
          if (chosen.length === 4) {
            if (chosen.every((v, k) => v === k)) {
              if (!has(S.solved, 'order')) { S.solved.push('order'); save(); sfx.reward(); }
              ui.toast('عرفت ترتيب اللي حصل +20 نقطة', 2600);
              chosen = []; tab = 'puz'; render(); return;
            }
            body.querySelector('.mc-slots').classList.add('mc-shake');
            chosen = [];
            setTimeout(draw, 320);
            return;
          }
          draw();
        });
      });
      const c = body.querySelector('[data-clear]');
      if (c) c.addEventListener('click', () => { chosen = []; sfx.click(); draw(); });
    };
    draw();
  }

  /* ---------- لغز ٣: القفل ---------- */
  function puzzleCode() {
    let entered = '';
    const hints = CLUES.filter((c) => ['c1', 'c7', 'c10'].includes(c.id))
      .map((c) => (has(S.found, c.id) ? `• ${c.name}: رقم ${c.line.match(/[٠-٩0-9]/)[0]}` : '• دليل لسه ملقيتهوش — دور في القرية والقلعة والسوق'))
      .join('<br>');
    const draw = () => {
      body.innerHTML = `<div class="mc-row"><span class="ic">🔒</span><div><b>قفل الصندوق</b>
        <span>ثلاثة أرقام من ثلاثة أدلة. ${hints}</span></div></div>
        <div class="mc-code">${entered.padEnd(3, '•')}</div>
        <div class="mc-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-n="${n}">${n}</button>`).join('')}
          <button data-clear="1">✕</button><button data-n="0">0</button><button data-ok="1">✓</button></div>`;
      body.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => {
        sfx.click();
        if (entered.length < 3) { entered += b.dataset.n; draw(); }
      }));
      const c = body.querySelector('[data-clear]');
      if (c) c.addEventListener('click', () => { entered = ''; sfx.click(); draw(); });
      const ok = body.querySelector('[data-ok]');
      if (ok) ok.addEventListener('click', () => {
        if (entered === CODE.join('')) {
          if (!has(S.solved, 'code')) { S.solved.push('code'); save(); sfx.reward(); }
          ui.toast('القفل اتفتح! الكود ٤ ٧ ١ +20 نقطة', 2800);
          entered = ''; tab = 'puz'; render(); return;
        }
        body.querySelector('.mc-code').classList.add('mc-shake');
        entered = '';
        setTimeout(draw, 320);
      });
    };
    draw();
  }

  /* ---------- النهاية ---------- */
  function finish() {
    const s = score();
    const r = rankOf(s);
    const qRight = Object.keys(S.answers).filter((k) => S.answers[k]).length;
    S.finished = true;
    save();
    ui.say('تقرير القضية', [
      `القضية ٠٠١ — الكنز المفقود. لقيت ${S.found.length} من ١٠ أدلة، وسألت ${S.asked.length} من ٣ شهود.`,
      `حليت ${S.solved.length} من ٣ ألغاز، وجاوبت ${qRight} سؤال صح من ${QUESTIONS.length}.`,
      `نتيجتك ${s} من ٣١٠ نقطة — رتبتك: ${r.name} ${r.icon}.`,
      S.found.length >= 8 && S.solved.length === 3
        ? 'الكنز رجع لدكان عم سالم، والقرية عرفت إن ورا كل أثر قصة. شغل محقق حقيقي!'
        : 'القضية اتقفلت، بس لسه فيه أدلة مرمية في العالم. ارجع كمّل الملف عشان تاخد أعلى رتبة.'
    ], () => { closePanel(); });
  }

  function resetCase() {
    S.found = []; S.asked = []; S.solved = []; S.answers = {}; S.finished = false;
    save();
    markers.forEach((n) => { n.taken = false; n.group.visible = true; });
    refresh();
    render();
    ui.toast('القضية اتصفّرت — ابدأ من جديد', 2400);
  }

  /* ---------- كلام الشهود من نظام الحوار الموجود ---------- */
  window.__CASE_TALK = talk;

  /* ---------- نصوص صفحة البداية ---------- */
  const start = document.getElementById('start');
  if (start) {
    const h = start.querySelector('h1'); if (h) h.textContent = 'MYSTERY CASE';
    const sub = start.querySelector('.sub'); if (sub) sub.textContent = 'القضية ٠٠١ · الكنز المفقود';
    const desc = start.querySelector('.desc');
    if (desc) desc.textContent = 'صندوق الكنز اختفى من دكان عم سالم. امشي في العالم، اجمع ١٠ أدلة، اسأل الشهود، وحل الألغاز والأسئلة عشان تقفل القضية.';
    const play = document.getElementById('btnPlay'); if (play) play.textContent = 'ابدأ التحقيق';
    const brand = start.querySelector('.brandline'); if (brand) brand.innerHTML = 'MYSTERY <span>CASE</span>';
  }
  document.title = 'MYSTERY CASE — الكنز المفقود';

  /* ---------- هدف اللعبة ---------- */
  function objective() {
    if (S.found.length < 10) return `دوّر على الأدلة (${S.found.length}/10) — الملف بيجمّع كل حاجة`;
    if (S.asked.length < 3) return `اسأل الشهود (${S.asked.length}/3) — كلّم أهل القرية`;
    if (S.solved.length < 3) return 'افتح لوحة الألغاز وحل التلاتة';
    return 'افتح الملف واكتب تقرير القضية';
  }
  ui.onPlay = () => {
    state.started = true;
    ui.setObjective(objective());
    sfx.init(); sfx.resume();
    ui.toast('قرّب من أي دليل لامع عشان تجمعه', 3200);
  };
  ui.setObjective(objective());
  refresh();

  return { update, talk, open: openPanel, state: S };
}
