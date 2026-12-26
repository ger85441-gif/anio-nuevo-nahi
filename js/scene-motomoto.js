(function () {
  'use strict';

  function createMotoMotoScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const FINAL_TEXT =
      cfg.MOTOMOTO_FINAL_TEXT ||
      'Nahi es la mejor dueña del mundo, pero Gero también te ama tanto como yo.';

    el.innerHTML = `
      <div class="moto-shell">
        <div class="moto-device">
          <!-- Cute Tamagotchi top header -->
          <div class="moto-top-bar">
            <div class="moto-brand">
              <span class="moto-paw" aria-hidden="true">🐾</span>
              <span>Cuidá a Moto Moto</span>
            </div>
            <div class="moto-hearts-meter" aria-label="Mimos dados">
              <span class="moto-mheart" id="moto-heart-0">♡</span>
              <span class="moto-mheart" id="moto-heart-1">♡</span>
              <span class="moto-mheart" id="moto-heart-2">♡</span>
            </div>
          </div>

          <!-- Inner pastel viewport -->
          <div class="moto-screen">
            <div class="moto-speech" id="moto-speech">¡Miau! Haceme 3 mimos con el dedo o usá los botones 💕</div>
            <div class="moto-canvas-wrap" id="moto-canvas-wrap">
              <canvas id="moto-canvas" aria-label="Gatito Moto Moto interactivo"></canvas>
            </div>
          </div>

          <!-- 3 Care Buttons (hidden once 3 mimos reached) -->
          <div class="moto-care-row" id="moto-care-row">
            <button type="button" class="moto-care-btn" id="moto-btn-pet">
              <span class="moto-care-ico" aria-hidden="true">🤚</span>
              <span>Acariciar</span>
            </button>
            <button type="button" class="moto-care-btn" id="moto-btn-feed">
              <span class="moto-care-ico" aria-hidden="true">🐟</span>
              <span>Comida</span>
            </button>
            <button type="button" class="moto-care-btn" id="moto-btn-cuddle">
              <span class="moto-care-ico" aria-hidden="true">🧶</span>
              <span>Acurrucar</span>
            </button>
          </div>

          <!-- Cute Love Reveal Card (appears at 3 mimos, Moto Moto stays pettable!) -->
          <div class="moto-love-card" id="moto-love-card" hidden>
            <div class="moto-love-kicker">🐾 Moto Moto te dice:</div>
            <p class="moto-love-text" id="moto-love-text"></p>
            <div class="moto-love-actions">
              <button type="button" class="primary-btn" id="moto-next-btn">Seguir →</button>
              <button type="button" class="ghost-btn moto-replay-btn" id="moto-replay-btn">↻ Mimar de nuevo</button>
            </div>
          </div>
        </div>
      </div>
    `;

    el.querySelector('#moto-love-text').textContent = FINAL_TEXT;

    const speechEl = el.querySelector('#moto-speech');
    const wrapEl = el.querySelector('#moto-canvas-wrap');
    const canvas = el.querySelector('#moto-canvas');
    const g = canvas.getContext('2d');
    const careRowEl = el.querySelector('#moto-care-row');
    const loveCardEl = el.querySelector('#moto-love-card');
    const btnPet = el.querySelector('#moto-btn-pet');
    const btnFeed = el.querySelector('#moto-btn-feed');
    const btnCuddle = el.querySelector('#moto-btn-cuddle');
    const nextBtn = el.querySelector('#moto-next-btn');
    const replayBtn = el.querySelector('#moto-replay-btn');
    const heartEls = [
      el.querySelector('#moto-heart-0'),
      el.querySelector('#moto-heart-1'),
      el.querySelector('#moto-heart-2')
    ];

    // State
    let mounted = false;
    let rafId = null;
    let timers = [];
    let w = 320;
    let h = 230;
    let lastNow = 0;
    let tTime = 0;

    let mimos = 0;
    let completed = false;
    let lastStrokeAt = 0;
    let isPetting = false;
    let strokeMoved = false;
    let petStart = { x: 0, y: 0 };

    // Spring-damper cute squish state
    let sx = 1;
    let sy = 1;
    let vsx = 0;
    let vsy = 0;
    let tilt = 0;
    let vtilt = 0;
    let earTwitch = 0;

    // Expression & action timers
    let mood = 'idle'; // 'idle' | 'happy' | 'munch' | 'cuddle'
    let moodTimer = 0;
    let blinkTimer = 2.6;
    let isBlinking = false;
    let particles = [];
    let fishTreat = null; // { progress, startX, startY }

    function after(ms, fn) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (mounted) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function resize() {
      const rect = wrapEl.getBoundingClientRect();
      w = Math.max(220, rect.width);
      h = Math.max(190, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function setSpeech(text) {
      speechEl.textContent = text;
      speechEl.classList.remove('is-pop');
      void speechEl.offsetWidth;
      speechEl.classList.add('is-pop');
    }

    function updateHearts() {
      heartEls.forEach((hEl, idx) => {
        const filled = idx < mimos;
        hEl.textContent = filled ? '💖' : '♡';
        hEl.classList.toggle('is-filled', filled);
      });
    }

    function spawnParticles(kind, count, originX, originY) {
      const cx = originX != null ? originX : w / 2;
      const cy = originY != null ? originY : h * 0.48;
      const glyphs =
        kind === 'purr' ? ['♪', '💗', '💕', 'prrr'] :
        kind === 'fish' ? ['✨', '🐟', '💛', '💖'] :
        ['💗', '💖', '💕', '✨'];
      for (let i = 0; i < (count || 6); i++) {
        particles.push({
          text: glyphs[Math.floor(Math.random() * glyphs.length)],
          x: cx + (Math.random() - 0.5) * 86,
          y: cy + (Math.random() - 0.5) * 34,
          vx: (Math.random() - 0.5) * 34,
          vy: -42 - Math.random() * 44,
          size: 13 + Math.random() * 6,
          life: 1,
          decay: 0.58 + Math.random() * 0.25
        });
      }
    }

    function registerMimo(line, kind) {
      if (completed) {
        setSpeech(line || 'Prrr… gracias por seguir mimándome 💕');
        return;
      }
      mimos = Math.min(3, mimos + 1);
      updateHearts();
      if (mimos < 3) {
        setSpeech(line);
      } else {
        completed = true;
        setSpeech('¡Prrr miau! ¡Sos la mejor, Nahi! 🐾💗');
        after(620, () => {
          if (window.SFX) {
            window.SFX.playCatMeow();
            window.SFX.playLoveReveal();
          }
          spawnParticles('hearts', 12, w / 2, h * 0.42);
          mood = 'cuddle';
          moodTimer = 99;
          careRowEl.hidden = true;
          loveCardEl.hidden = false;
          loveCardEl.classList.remove('is-pop');
          void loveCardEl.offsetWidth;
          loveCardEl.classList.add('is-pop');
        });
      }
    }

    function triggerPet(px, py) {
      vsx += 2.2;
      vsy -= 2.1;
      vtilt += (Math.random() - 0.5) * 1.6;
      earTwitch = 1;
      mood = 'happy';
      moodTimer = 1.6;
      spawnParticles('hearts', 5, px, py);
      if (window.SFX) window.SFX.playCatPurr();
      registerMimo('Prrr… qué rico mimo 💕', 'pet');
    }

    function triggerFeed() {
      fishTreat = { progress: 0, startX: w * 0.85, startY: h * 0.2 };
      mood = 'munch';
      moodTimer = 1.85;
      vsx += 1.6;
      vsy += 1.2;
      earTwitch = 0.85;
      if (window.SFX) window.SFX.playCatMunch();
      spawnParticles('fish', 6, w / 2, h * 0.48);
      registerMimo('¡Ñam ñam! Qué rica comidita 🐟✨', 'feed');
    }

    function triggerCuddle() {
      vsx += 2.5;
      vsy -= 2.6;
      earTwitch = 0.6;
      mood = 'cuddle';
      moodTimer = 2.4;
      if (window.SFX) window.SFX.playCatPurr();
      spawnParticles('purr', 7, w / 2, h * 0.44);
      registerMimo('Qué calentito con vos, Nahi 🐾💗', 'cuddle');
    }

    /* ---------------------------------------------------------------
       Direct Finger Petting on Canvas
    --------------------------------------------------------------- */
    function getLocalPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function onPointerDown(e) {
      isPetting = true;
      strokeMoved = false;
      petStart = getLocalPt(e);
      if (wrapEl.setPointerCapture) {
        try { wrapEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
      const now = performance.now();
      if (now - lastStrokeAt > 620) {
        lastStrokeAt = now;
        triggerPet(petStart.x, petStart.y);
      } else {
        vsx += 1.2;
        vsy -= 1.2;
        mood = 'happy';
        moodTimer = 1.2;
        spawnParticles('hearts', 2, petStart.x, petStart.y);
      }
    }

    function onPointerMove(e) {
      if (!isPetting) return;
      const pt = getLocalPt(e);
      const dist = Math.hypot(pt.x - petStart.x, pt.y - petStart.y);
      if (dist > 14 && !strokeMoved) {
        strokeMoved = true;
        tilt = Math.max(-0.1, Math.min(0.1, (pt.x - petStart.x) * 0.002));
      }
      if (dist > 10 && Math.random() < 0.28) {
        spawnParticles('hearts', 1, pt.x, pt.y - 10);
      }
    }

    function onPointerUp() {
      isPetting = false;
      strokeMoved = false;
    }

    wrapEl.addEventListener('pointerdown', onPointerDown);
    wrapEl.addEventListener('pointermove', onPointerMove);
    wrapEl.addEventListener('pointerup', onPointerUp);
    wrapEl.addEventListener('pointercancel', onPointerUp);

    btnPet.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      triggerPet(w / 2, h * 0.46);
    });
    btnFeed.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      triggerFeed();
    });
    btnCuddle.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      triggerCuddle();
    });
    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(11);
    });
    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetScene();
    });

    /* ---------------------------------------------------------------
       Kawaii Moto Moto Renderer (Fluffy Orange & White Tabby on
       Cozy Red-and-White Checkered Blanket)
    --------------------------------------------------------------- */
    function drawBlanket(cx, baseY, s) {
      g.save();
      const bw = s * 2.55;
      const bh = s * 0.62;
      const bx = cx - bw / 2;
      const by = baseY - bh * 0.42;

      g.beginPath();
      g.roundRect(bx, by, bw, bh, s * 0.28);
      g.save();
      g.clip();

      // Red & cream checkered blanket inspired by 03-moto-moto.jpg
      const sq = s * 0.32;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 10; col++) {
          g.fillStyle = (row + col) % 2 === 0 ? '#e04f5f' : '#fff5ea';
          g.fillRect(bx + col * sq, by + row * sq, sq + 1, sq + 1);
        }
      }
      // Subtle top cushion shading
      const shade = g.createLinearGradient(0, by, 0, by + bh);
      shade.addColorStop(0, 'rgba(255,255,255,0.22)');
      shade.addColorStop(0.65, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(92,16,28,0.26)');
      g.fillStyle = shade;
      g.fillRect(bx, by, bw, bh);
      g.restore();

      g.strokeStyle = 'rgba(130, 32, 46, 0.35)';
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }

    function drawMotoMoto(dt) {
      tTime += dt;

      // Spring-damper physics return
      if (!isPetting) {
        const k = 125;
        const d = 8.5;
        vsx += ((1 - sx) * k - vsx * d) * dt;
        vsy += ((1 - sy) * k - vsy * d) * dt;
        vtilt += ((0 - tilt) * 90 - vtilt * 8) * dt;
        sx += vsx * dt;
        sy += vsy * dt;
        tilt += vtilt * dt;
      }
      earTwitch = Math.max(0, earTwitch - dt * 2.4);

      if (moodTimer > 0 && !completed) {
        moodTimer -= dt;
        if (moodTimer <= 0) mood = 'idle';
      }

      blinkTimer -= dt;
      if (blinkTimer <= 0) {
        isBlinking = !isBlinking;
        blinkTimer = isBlinking ? 0.13 : 2.3 + Math.random() * 2.1;
      }

      // Soft warm pastel backdrop
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#fff5f8');
      bg.addColorStop(0.65, '#ffe8f0');
      bg.addColorStop(1, '#fbd5e3');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);

      // Subtle warm sparkles in background
      g.fillStyle = 'rgba(255, 255, 255, 0.65)';
      for (let i = 0; i < 6; i++) {
        const px = ((i * 73 + 28) % (w - 30)) + 15;
        const py = 24 + (i % 3) * 26 + Math.sin(tTime * 1.4 + i) * 3;
        g.beginPath();
        g.arc(px, py, 2.2 + (i % 2) * 1.1, 0, Math.PI * 2);
        g.fill();
      }

      const cx = w / 2;
      const baseY = h * 0.78;
      const unit = Math.min(w * 0.25, h * 0.34);
      const isLoaf = mood === 'cuddle';
      const breathe = Math.sin(tTime * (isLoaf ? 2.1 : 2.8)) * 0.024;

      // Blanket cushion
      drawBlanket(cx, baseY, unit);

      // Soft shadow under Moto Moto
      g.fillStyle = 'rgba(110, 40, 56, 0.22)';
      g.beginPath();
      g.ellipse(cx, baseY + unit * 0.04, unit * 0.96 * sx, unit * 0.18, 0, 0, Math.PI * 2);
      g.fill();

      // Cat body transform
      g.save();
      g.translate(cx, baseY);
      g.rotate(tilt);
      g.scale(sx * (1 + breathe * 0.6) * (isLoaf ? 1.06 : 1), sy * (1 - breathe) * (isLoaf ? 0.9 : 1));

      // Gently swishing fluffy ginger tail
      const wag = Math.sin(tTime * (mood === 'happy' || mood === 'cuddle' ? 5.2 : 2.4)) * 0.28;
      g.save();
      g.translate(unit * 0.72, -unit * 0.22);
      g.rotate(wag);
      g.strokeStyle = '#e59240';
      g.lineWidth = unit * 0.26;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(unit * 0.56, -unit * 0.15, unit * 0.44, -unit * 0.72);
      g.stroke();
      // White fluffy tail tip
      g.strokeStyle = '#fff9f0';
      g.lineWidth = unit * 0.22;
      g.beginPath();
      g.moveTo(unit * 0.47, -unit * 0.52);
      g.lineTo(unit * 0.44, -unit * 0.72);
      g.stroke();
      g.restore();

      // Chubby fluffy orange torso
      const bodyGrad = g.createRadialGradient(-unit * 0.18, -unit * 0.68, unit * 0.15, 0, -unit * 0.52, unit * 1.15);
      bodyGrad.addColorStop(0, '#f8bf76');
      bodyGrad.addColorStop(0.65, '#eb9948');
      bodyGrad.addColorStop(1, '#d37b2c');
      g.fillStyle = bodyGrad;
      g.strokeStyle = '#9a5219';
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(0, -unit * 0.48, unit * 0.9, unit * 0.56, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Fluffy white belly patch
      g.fillStyle = '#fffaf2';
      g.beginPath();
      g.ellipse(0, -unit * 0.34, unit * 0.55, unit * 0.34, 0, 0, Math.PI * 2);
      g.fill();

      // Ginger tabby stripes on sides
      g.strokeStyle = 'rgba(176, 86, 18, 0.45)';
      g.lineWidth = unit * 0.09;
      g.lineCap = 'round';
      [-1, 1].forEach((dir) => {
        g.beginPath();
        g.moveTo(dir * unit * 0.62, -unit * 0.62);
        g.lineTo(dir * unit * 0.82, -unit * 0.56);
        g.moveTo(dir * unit * 0.64, -unit * 0.42);
        g.lineTo(dir * unit * 0.85, -unit * 0.39);
        g.stroke();
      });

      // Head group (sits slightly lower when loafing/cuddling)
      const headY = -unit * (isLoaf ? 0.92 : 1.02);
      g.save();
      g.translate(0, headY);

      // Cute twitchy ears
      [-1, 1].forEach((dir) => {
        const twitch = dir === 1 ? Math.sin(earTwitch * Math.PI * 3) * 0.14 : -Math.sin(earTwitch * Math.PI * 3) * 0.08;
        g.save();
        g.translate(dir * unit * 0.46, -unit * 0.36);
        g.rotate(dir * 0.22 + twitch);
        g.fillStyle = '#eb9948';
        g.strokeStyle = '#9a5219';
        g.lineWidth = 2.3;
        g.beginPath();
        g.moveTo(-unit * 0.22, unit * 0.16);
        g.lineTo(0, -unit * 0.38);
        g.lineTo(unit * 0.24, unit * 0.16);
        g.closePath();
        g.fill();
        g.stroke();
        // Pink inner ear
        g.fillStyle = '#ff9fb8';
        g.beginPath();
        g.moveTo(-unit * 0.11, unit * 0.08);
        g.lineTo(0, -unit * 0.22);
        g.lineTo(unit * 0.12, unit * 0.08);
        g.closePath();
        g.fill();
        g.restore();
      });

      // Round fluffy head
      const headGrad = g.createRadialGradient(-unit * 0.15, -unit * 0.22, unit * 0.12, 0, 0, unit * 0.78);
      headGrad.addColorStop(0, '#fac882');
      headGrad.addColorStop(0.68, '#ec9c4a');
      headGrad.addColorStop(1, '#d37b2c');
      g.fillStyle = headGrad;
      g.strokeStyle = '#9a5219';
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(0, 0, unit * 0.68, unit * 0.56, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Classic white Moto Moto chin & muzzle blaze
      g.fillStyle = '#fffaf2';
      g.beginPath();
      g.ellipse(0, unit * 0.21, unit * 0.42, unit * 0.28, 0, 0, Math.PI * 2);
      g.fill();
      // Subtle nose bridge blaze
      g.beginPath();
      g.moveTo(-unit * 0.12, unit * 0.06);
      g.quadraticCurveTo(0, -unit * 0.16, unit * 0.12, unit * 0.06);
      g.closePath();
      g.fill();

      // Cute ginger tabby forehead "M" stripes
      g.strokeStyle = 'rgba(176, 86, 18, 0.62)';
      g.lineWidth = unit * 0.065;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, -unit * 0.45);
      g.lineTo(0, -unit * 0.26);
      g.moveTo(-unit * 0.18, -unit * 0.41);
      g.lineTo(-unit * 0.12, -unit * 0.25);
      g.moveTo(unit * 0.18, -unit * 0.41);
      g.lineTo(unit * 0.12, -unit * 0.25);
      g.stroke();

      // Rosy blush cheeks
      const cheekA = mood === 'happy' || mood === 'cuddle' ? 0.65 : 0.36;
      g.fillStyle = `rgba(255, 118, 158, ${cheekA})`;
      g.beginPath();
      g.ellipse(-unit * 0.4, unit * 0.14, unit * 0.14, unit * 0.085, 0, 0, Math.PI * 2);
      g.ellipse(unit * 0.4, unit * 0.14, unit * 0.14, unit * 0.085, 0, 0, Math.PI * 2);
      g.fill();

      // Eyes
      g.strokeStyle = '#3c2115';
      g.fillStyle = '#3c2115';
      g.lineWidth = 3.1;
      g.lineCap = 'round';

      if (mood === 'happy') {
        // Joyful ^ ^ arcs
        g.beginPath();
        g.arc(-unit * 0.24, unit * 0.01, unit * 0.095, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
        g.beginPath();
        g.arc(unit * 0.24, unit * 0.01, unit * 0.095, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      } else if (mood === 'cuddle') {
        // Cozy closed purring eyes ˘ ˘
        g.beginPath();
        g.arc(-unit * 0.24, -unit * 0.04, unit * 0.095, Math.PI * 0.15, Math.PI * 0.85);
        g.stroke();
        g.beginPath();
        g.arc(unit * 0.24, -unit * 0.04, unit * 0.095, Math.PI * 0.15, Math.PI * 0.85);
        g.stroke();
      } else if (isBlinking) {
        g.beginPath();
        g.moveTo(-unit * 0.32, -unit * 0.02);
        g.lineTo(-unit * 0.16, -unit * 0.02);
        g.moveTo(unit * 0.16, -unit * 0.02);
        g.lineTo(unit * 0.32, -unit * 0.02);
        g.stroke();
      } else {
        // Big warm sparkling cat eyes
        g.beginPath();
        g.arc(-unit * 0.24, -unit * 0.02, unit * 0.09, 0, Math.PI * 2);
        g.arc(unit * 0.24, -unit * 0.02, unit * 0.09, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(-unit * 0.268, -unit * 0.052, unit * 0.034, 0, Math.PI * 2);
        g.arc(unit * 0.212, -unit * 0.052, unit * 0.034, 0, Math.PI * 2);
        g.fill();
      }

      // Baby-pink triangle nose
      g.fillStyle = '#ff8ea9';
      g.beginPath();
      g.moveTo(-unit * 0.065, unit * 0.1);
      g.lineTo(unit * 0.065, unit * 0.1);
      g.lineTo(0, unit * 0.175);
      g.closePath();
      g.fill();

      // Mouth (:3 or munching :o)
      g.strokeStyle = '#5a2d1b';
      g.lineWidth = 2.4;
      if (mood === 'munch') {
        const chew = Math.abs(Math.sin(tTime * 16));
        g.fillStyle = '#e06b82';
        g.beginPath();
        g.ellipse(0, unit * 0.24, unit * 0.075, unit * (0.04 + chew * 0.045), 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else {
        g.beginPath();
        g.arc(-unit * 0.075, unit * 0.2, unit * 0.075, 0.12 * Math.PI, 0.9 * Math.PI);
        g.stroke();
        g.beginPath();
        g.arc(unit * 0.075, unit * 0.2, unit * 0.075, 0.1 * Math.PI, 0.88 * Math.PI);
        g.stroke();
      }

      // Delicate long white whiskers
      g.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      g.lineWidth = 1.9;
      [-1, 1].forEach((dir) => {
        g.beginPath();
        g.moveTo(dir * unit * 0.34, unit * 0.12);
        g.lineTo(dir * unit * 0.78, unit * 0.06);
        g.moveTo(dir * unit * 0.34, unit * 0.19);
        g.lineTo(dir * unit * 0.79, unit * 0.22);
        g.stroke();
      });

      g.restore(); // end head

      // Fluffy white front paws (tucked when cuddling!)
      if (!isLoaf) {
        g.fillStyle = '#fffaf2';
        g.strokeStyle = '#9a5219';
        g.lineWidth = 2.1;
        [-1, 1].forEach((dir) => {
          g.beginPath();
          g.ellipse(dir * unit * 0.34, -unit * 0.04, unit * 0.22, unit * 0.14, 0, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          // Tiny paw toes
          g.strokeStyle = '#d9b9a0';
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(dir * unit * 0.29, -unit * 0.02);
          g.lineTo(dir * unit * 0.29, unit * 0.06);
          g.moveTo(dir * unit * 0.39, -unit * 0.02);
          g.lineTo(dir * unit * 0.39, unit * 0.06);
          g.stroke();
          g.strokeStyle = '#9a5219';
          g.lineWidth = 2.1;
        });
      }

      g.restore(); // end cat

      // Flying fish treat animation
      if (fishTreat) {
        fishTreat.progress += dt * 1.9;
        const p = Math.min(1, fishTreat.progress);
        const tx = w / 2;
        const ty = baseY - unit * 0.85;
        const fx = fishTreat.startX + (tx - fishTreat.startX) * p;
        const fy = fishTreat.startY + (ty - fishTreat.startY) * p - Math.sin(p * Math.PI) * 44;
        g.save();
        g.font = `${Math.round(unit * 0.44)}px serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.globalAlpha = p > 0.82 ? (1 - p) / 0.18 : 1;
        g.fillText('🐟', fx, fy);
        g.restore();
        if (fishTreat.progress >= 1) fishTreat = null;
      }

      // Floating hearts & purr notes
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= pt.decay * dt;
        if (pt.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        g.save();
        g.globalAlpha = Math.max(0, pt.life);
        g.font = `700 ${Math.round(pt.size)}px "Plus Jakarta Sans", sans-serif`;
        g.textAlign = 'center';
        g.fillStyle = pt.text === 'prrr' ? '#be185d' : '#ff4d94';
        g.fillText(pt.text, pt.x, pt.y);
        g.restore();
      }
    }

    function loop(now) {
      if (!mounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      drawMotoMoto(dt);
      rafId = requestAnimationFrame(loop);
    }

    function resetScene() {
      clearTimers();
      mimos = 0;
      completed = false;
      mood = 'idle';
      moodTimer = 0;
      fishTreat = null;
      particles = [];
      sx = 1; sy = 1; vsx = 0; vsy = 0; tilt = 0; vtilt = 0; earTwitch = 0;
      careRowEl.hidden = false;
      loveCardEl.hidden = true;
      updateHearts();
      setSpeech('¡Miau! Haceme 3 mimos con el dedo o usá los botones 💕');
    }

    return {
      mount() {
        mounted = true;
        resetScene();
        resize();
        window.addEventListener('resize', resize);
        lastNow = performance.now();
        rafId = requestAnimationFrame(loop);
      },
      unmount() {
        mounted = false;
        clearTimers();
        window.removeEventListener('resize', resize);
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[10] = createMotoMotoScene;
})();
