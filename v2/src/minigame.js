/* ============================================================
   «ساحة الكلمات» — لعبة كاملة جوه اللعبة (Canvas 2D)
   ============================================================ */

const WORDS = [
  ['castle', 'قلعة'], ['river', 'نهر'], ['sword', 'سيف'], ['horse', 'حصان'],
  ['village', 'قرية'], ['forest', 'غابة'], ['bridge', 'كوبري'], ['shield', 'درع'],
  ['tower', 'برج'], ['gate', 'بوابة'], ['treasure', 'كنز'], ['mountain', 'جبل'],
  ['garden', 'حديقة'], ['market', 'سوق'], ['island', 'جزيرة'], ['crown', 'تاج'],
  ['stone', 'حجر'], ['cloud', 'سحابة'], ['farmer', 'فلاح'], ['knight', 'فارس']
];

export class WordArena {
  constructor(sfx, onFinish) {
    this.sfx = sfx;
    this.onFinish = onFinish;
    this.root = document.getElementById('minigame');
    this.canvas = document.getElementById('mgCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.elScore = document.getElementById('mgScore');
    this.elTime = document.getElementById('mgTime');
    this.elLives = document.getElementById('mgLives');
    this.elBest = document.getElementById('mgBest');
    this.elTarget = document.getElementById('mgTarget');
    this.elMsg = document.getElementById('mgMsg');
    this.running = false;
    document.getElementById('mgClose').addEventListener('click', () => this.stop(true));
    this.canvas.addEventListener('pointerdown', (e) => this.tap(e));
    this._raf = null;
  }

  best() { return Number(localStorage.getItem('gc_arcade_best') || 0); }

  start() {
    this.score = 0;
    this.lives = 3;
    this.timeLeft = 60;
    this.items = [];
    this.spawnTimer = 0;
    this.target = null;
    this.over = false;
    this.last = performance.now();
    this.root.classList.remove('hidden');
    this.elBest.textContent = 'أفضل نتيجة: ' + this.best();
    this.elMsg.classList.add('hidden');
    this.running = true;
    this.nextTarget();
    requestAnimationFrame(() => {
      this.resize();
      this.last = performance.now();
      this.loop(this.last);
    });
  }

  stop(silent) {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    this.root.classList.add('hidden');
    const score = this.score || 0;
    if (score > this.best()) localStorage.setItem('gc_arcade_best', String(score));
    if (this.onFinish) this.onFinish(score, silent);
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.canvas.width = Math.round(r.width * (window.devicePixelRatio || 1));
    this.canvas.height = Math.round(r.height * (window.devicePixelRatio || 1));
    this.ctx.setTransform(window.devicePixelRatio || 1, 0, 0, window.devicePixelRatio || 1, 0, 0);
    this.W = r.width;
    this.H = r.height;
  }

  nextTarget() {
    const pick = WORDS[Math.floor(Math.random() * WORDS.length)];
    this.target = pick;
    this.elTarget.textContent = pick[1];
  }

  spawn() {
    const wrong = WORDS.filter((w) => w[1] !== this.target[1]);
    const isRight = Math.random() < 0.42;
    const word = isRight ? this.target : wrong[Math.floor(Math.random() * wrong.length)];
    const size = Math.max(16, Math.min(24, this.W / 22));
    this.items.push({
      text: word[0], arabic: word[1], right: word[1] === this.target[1],
      x: 40 + Math.random() * (this.W - 80),
      y: -20,
      vy: 34 + Math.random() * 26 + (60 - this.timeLeft) * 0.6,
      size,
      dead: false
    });
  }

  tap(e) {
    if (!this.running || this.over) return;
    const r = this.canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    for (const it of this.items) {
      if (it.dead) continue;
      const w = this.ctx.measureText(it.text).width;
      if (x > it.x - w / 2 - 14 && x < it.x + w / 2 + 14 && y > it.y - it.size - 8 && y < it.y + 10) {
        it.dead = true;
        if (it.right) {
          this.score += 10;
          this.sfx.correct();
          this.flash = 0.25;
        } else {
          this.lives--;
          this.sfx.wrong();
          this.shake = 0.3;
          if (this.lives <= 0) this.gameOver(false);
        }
        this.elScore.textContent = this.score;
        this.elLives.textContent = '❤'.repeat(Math.max(0, this.lives));
        return;
      }
    }
  }

  gameOver(won) {
    if (this.over) return;
    this.over = true;
    this.running = false;
    if (this.score > this.best()) localStorage.setItem('gc_arcade_best', String(this.score));
    this.elMsg.innerHTML = `<b>${won ? 'كسبت! 🏆' : 'خسرت 💥'}</b><br>نتيجتك: ${this.score} — أفضل نتيجة: ${this.best()}`;
    this.elMsg.classList.remove('hidden');
    if (this.onFinish) this.onFinish(this.score, false);
  }

  loop(now) {
    if (!this.running) return;
    if (!this.W || !this.H) this.resize();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) { this.timeLeft = 0; this.gameOver(true); return; }
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) { this.spawnTimer = Math.max(0.55, 1.5 - (60 - this.timeLeft) * 0.012); this.spawn(); }

    const c = this.ctx;
    c.clearRect(0, 0, this.W, this.H);
    const grd = c.createLinearGradient(0, 0, 0, this.H);
    grd.addColorStop(0, '#0b1626');
    grd.addColorStop(1, '#132a3a');
    c.fillStyle = grd;
    c.fillRect(0, 0, this.W, this.H);

    this.items.forEach((it) => {
      if (it.dead) return;
      it.y += it.vy * dt;
      if (it.y > this.H + 30) { it.dead = true; if (it.right) { this.lives--; this.elLives.textContent = '❤'.repeat(Math.max(0, this.lives)); if (this.lives <= 0) this.gameOver(false); } return; }
      c.font = `bold ${it.size}px "Segoe UI", Tahoma, sans-serif`;
      const w = c.measureText(it.text).width;
      c.fillStyle = 'rgba(255,255,255,.08)';
      c.beginPath();
      c.roundRect(it.x - w / 2 - 14, it.y - it.size - 6, w + 28, it.size + 24, 10);
      c.fill();
      c.strokeStyle = it.right ? 'rgba(126,240,208,.35)' : 'rgba(255,255,255,.18)';
      c.lineWidth = 1;
      c.stroke();
      c.fillStyle = '#f2f6ff';
      c.textAlign = 'center';
      c.fillText(it.text, it.x, it.y);
    });
    this.items = this.items.filter((it) => !it.dead);

    this.elTime.textContent = Math.ceil(this.timeLeft) + 'ث';
    this.elScore.textContent = this.score;
    this._raf = requestAnimationFrame((t) => this.loop(t));
  }
}
