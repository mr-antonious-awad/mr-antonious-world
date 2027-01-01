const $ = (id) => document.getElementById(id);

export class UI {
  constructor(sfx) {
    this.sfx = sfx;
    this.busy = false;
    this.coins = 0;
    this.stars = 0;
    this.onPlay = null;
    this.onResume = null;
    this.onQuality = null;
    this.onSound = null;
    this.onReset = null;
    this.typer = null;
    this.dlgQueue = [];
    this.dlgDone = null;

    this.el = {
      loader: $('loader'), bar: $('barFill'), loadText: $('loadText'),
      start: $('start'), hud: $('hud'), dialogue: $('dialogue'), quiz: $('quiz'),
      settings: $('settings'), help: $('help'),
      dlgName: $('dlgName'), dlgText: $('dlgText'), dlgNext: $('dlgNext'),
      quizTitle: $('quizTitle'), quizProg: $('quizProgress'), quizQ: $('quizQ'),
      quizOpts: $('quizOptions'), quizFb: $('quizFeedback'), quizNext: $('quizNext'),
      coins: $('hudCoins'), stars: $('hudStars'), objective: $('objectiveText'),
      xpFill: $('xpFill'), lvl: $('hudLvl'),
      prompt: $('prompt'), promptText: $('promptText'), toast: $('toast'),
      btnInteract: $('btnInteract'), bestLine: $('bestLine')
    };

    $('btnPlay').addEventListener('click', () => {
      this.sfx.init(); this.sfx.resume(); this.sfx.click();
      this.hide(this.el.start); this.show(this.el.hud);
      if (this.onPlay) this.onPlay();
    });
    $('btnSettings').addEventListener('click', () => { this.sfx.click(); this.show(this.el.settings); });
    $('btnHelp').addEventListener('click', () => { this.sfx.click(); this.show(this.el.help); });
    $('btnHelpClose').addEventListener('click', () => { this.sfx.click(); this.hide(this.el.help); });
    $('btnPause').addEventListener('click', () => { this.sfx.click(); this.show(this.el.settings); });
    $('btnResume').addEventListener('click', () => { this.sfx.click(); this.hide(this.el.settings); if (this.onResume) this.onResume(); });
    $('btnReset').addEventListener('click', () => {
      this.sfx.click();
      localStorage.removeItem('gc_save');
      if (this.onReset) this.onReset();
      this.toast('تم تصفير التقدم');
    });
    this.el.dlgNext.addEventListener('click', () => { this.sfx.click(); this.nextLine(true); });
    this.el.quizNext.addEventListener('click', () => { this.sfx.click(); this.nextQuestion(); });

    document.querySelectorAll('#segQuality button').forEach((b) => {
      b.addEventListener('click', () => {
        this.sfx.click();
        if (this.onQuality) this.onQuality(b.dataset.q);
      });
    });
    document.querySelectorAll('#segSound button').forEach((b) => {
      b.addEventListener('click', () => {
        if (this.onSound) this.onSound(b.dataset.s === 'on');
      });
    });
    const sens = $('camSens');
    if (sens) sens.addEventListener('input', () => {
      this.camSens = parseFloat(sens.value) || 1;
      localStorage.setItem('gc_sens', String(this.camSens));
    });
    this.camSens = parseFloat(localStorage.getItem('gc_sens') || '1');
    if (sens) sens.value = this.camSens;
  }

  show(el) { el.classList.remove('hidden'); }
  hide(el) { el.classList.add('hidden'); }

  setProgress(p, text) {
    this.el.bar.style.width = Math.round(p * 100) + '%';
    if (text) this.el.loadText.textContent = text;
  }
  hideLoader() { this.el.loader.style.opacity = '0'; this.el.loader.style.transition = 'opacity .45s'; setTimeout(() => this.hide(this.el.loader), 460); }
  showStart() { this.show(this.el.start); this.hide(this.el.loader); }

  setCoins(v) { this.coins = v; this.el.coins.textContent = v; }
  setStars(v) { this.stars = v; this.el.stars.textContent = v; }
  setXp(v) {
    const lvl = 1 + Math.floor(v / 100);
    if (this.el.lvl) this.el.lvl.textContent = lvl;
    if (this.el.xpFill) this.el.xpFill.style.width = (v % 100) + '%';
  }
  setObjective(text) { this.el.objective.textContent = text; }

  showPrompt(text, label) {
    this.el.promptText.textContent = text;
    this.show(this.el.prompt);
    this.show(this.el.btnInteract);
    if (label) this.el.btnInteract.querySelector('span').textContent = label;
  }
  hidePrompt() { this.hide(this.el.prompt); this.hide(this.el.btnInteract); }

  toast(text, ms = 2200) {
    const t = this.el.toast;
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.remove('show'), ms);
  }

  /* ---------- dialogue ---------- */
  say(name, lines, onDone) {
    this.dlgQueue = lines.slice();
    this.dlgDone = onDone || null;
    this.el.dlgName.textContent = name;
    this.busy = true;
    this.hidePrompt();
    this.show(this.el.dialogue);
    this.nextLine(false);
  }
  nextLine(fromClick) {
    if (this.typer) { // لو النص لسه بيتكتب، كمّله
      clearInterval(this.typer);
      this.typer = null;
      this.el.dlgText.textContent = this._full || '';
      if (fromClick) return;
    }
    if (!this.dlgQueue.length) {
      this.hide(this.el.dialogue);
      this.busy = false;
      const d = this.dlgDone; this.dlgDone = null;
      if (d) d();
      return;
    }
    const line = this.dlgQueue.shift();
    this._full = line;
    this.el.dlgText.textContent = '';
    let i = 0;
    const step = Math.max(1, Math.round(line.length / 60));
    this.typer = setInterval(() => {
      i += step;
      this.el.dlgText.textContent = line.slice(0, i);
      if (i >= line.length) {
        clearInterval(this.typer);
        this.typer = null;
        this.el.dlgText.textContent = line;
      }
    }, 18);
  }

  /* ---------- quiz ---------- */
  quiz(questions, opts, onDone) {
    this.quizState = {
      queue: questions.slice(),
      total: questions.length,
      asked: 0,
      wrong: 0,
      correct: 0,
      current: null,
      onDone,
      title: opts.title || 'اختبار القواعد',
      intro: opts.intro || ''
    };
    this.busy = true;
    this.hidePrompt();
    this.show(this.el.quiz);
    this.el.quizTitle.textContent = this.quizState.title;
    this.renderQuestion();
  }

  renderQuestion() {
    const st = this.quizState;
    if (!st.queue.length) {
      this.hide(this.el.quiz);
      this.busy = false;
      const done = st.onDone;
      st.onDone = null;
      if (done) done({ correct: st.correct, wrong: st.wrong, total: st.total });
      return;
    }
    const q = st.queue.shift();
    st.current = q;
    st.asked++;
    this.el.quizProg.textContent = `${Math.min(st.total, st.correct + 1)} / ${st.total}`;
    this.el.quizQ.textContent = q.q;
    this.el.quizFb.classList.add('hidden');
    this.el.quizNext.classList.add('hidden');

    const order = q.opts.map((text, i) => ({ text, i }));
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    this.el.quizOpts.innerHTML = '';
    order.forEach(({ text, i }, idx) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.dir = 'ltr';
      b.textContent = `${String.fromCharCode(65 + idx)}. ${text}`;
      b.dataset.i = i;
      b.addEventListener('click', () => this.answer(i, b));
      this.el.quizOpts.appendChild(b);
    });
  }

  answer(idx, btn) {
    const st = this.quizState, q = st.current;
    if (!q || st.answered) return;
    st.answered = true;
    const right = idx === q.a;
    const buttons = [...this.el.quizOpts.querySelectorAll('.opt')];
    buttons.forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.i) === q.a) b.classList.add('correct');
    });
    if (right) {
      st.correct++;
      btn.classList.add('correct');
      this.sfx.correct();
      this.el.quizFb.className = 'feedback ok';
      this.el.quizFb.innerHTML = `✅ صح! <br>${q.why}`;
      this.el.quizProg.textContent = `${st.correct} / ${st.total}`;
    } else {
      st.wrong++;
      btn.classList.add('wrong');
      this.sfx.wrong();
      this.el.quizFb.className = 'feedback no';
      this.el.quizFb.innerHTML = `❌ مش دقيقة. الإجابة الصح: <b dir="ltr">${q.opts[q.a]}</b><br>${q.why}<br><span style="opacity:.85">السؤال هيرجعلك تاني في آخر الاختبار.</span>`;
      st.queue.push(q); // يرجع تاني
    }
    this.el.quizFb.classList.remove('hidden');
    this.el.quizNext.classList.remove('hidden');
    this.el.quizNext.textContent = st.correct >= st.total ? 'استلم مكافأتك' : 'السؤال التالي';
  }

  nextQuestion() {
    this.quizState.answered = false;
    this.renderQuestion();
  }

  /* ---------- settings state ---------- */
  setQualityUI(q) {
    document.querySelectorAll('#segQuality button').forEach((b) => b.classList.toggle('on', b.dataset.q === q));
  }
  setSoundUI(on) {
    document.querySelectorAll('#segSound button').forEach((b) => b.classList.toggle('on', (b.dataset.s === 'on') === on));
  }
  setBest(t) { if (this.el.bestLine) this.el.bestLine.textContent = t || ''; }
}
