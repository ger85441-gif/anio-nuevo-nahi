(function () {
  'use strict';

  const BEATS = [
    {
      speaker: 'Narrador',
      text: 'Antes del 20 de octubre, había una muralla de hielo alrededor de todo… hasta que alguien (dos años mayor y demasiado hermosa) se acercó sin pedir permiso.',
      wallPct: 100,
      warmth: 0.0,
      gap: 46,
      options: ['¿En serio tenía una muralla?', 'A ver, seguí contando… 👀']
    },
    {
      speaker: 'Gero',
      text: 'Sí… como en The Ramparts of Ice. Yo no sabía lo que era sentirse amado así, hasta que apareciste vos con tu paz, tus mates y tu forma de ser.',
      wallPct: 66,
      warmth: 0.38,
      gap: 28,
      options: ['Ay, qué lindo sos 🥺', 'Te hacés el protagonista de anime 😏']
    },
    {
      speaker: 'Gero',
      text: 'Y bueno… si sos mi senpai por 2 años, mínimo me tenés que dejar decirte algo antes de terminar la temporada 1…',
      wallPct: 33,
      warmth: 0.72,
      gap: 12,
      options: ['Decime, te escucho 💗', 'A ver qué me vas a decir…']
    }
  ];

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function iceWallSVG(wallPct) {
    const crackOpacity = wallPct <= 66 ? 1 : 0;
    const heavyOpacity = wallPct <= 33 ? 1 : 0;
    return `
      <svg class="anime-wall-svg" viewBox="0 0 60 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="iceGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e0f7ff" stop-opacity="0.92"/>
            <stop offset="50%" stop-color="#7cd4fd" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.88"/>
          </linearGradient>
        </defs>
        <polygon points="18,12 42,6 50,36 46,138 14,144 10,38" fill="url(#iceGrad)" stroke="#e0f2fe" stroke-width="2"/>
        <polygon points="24,18 36,16 32,78 20,70" fill="rgba(255,255,255,0.45)"/>
        <polygon points="34,84 44,76 42,132 30,136" fill="rgba(255,255,255,0.28)"/>
        <!-- Light cracks (66%) -->
        <g stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${crackOpacity}">
          <path d="M28 24 L20 52 L34 74 L22 104"/>
          <path d="M34 74 L46 66"/>
        </g>
        <!-- Deep shatter cracks (33%) -->
        <g stroke="#fff1f2" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${heavyOpacity}">
          <path d="M14 48 L30 62 L48 44"/>
          <path d="M18 96 L36 112 L46 92"/>
          <path d="M30 14 L30 138"/>
        </g>
      </svg>`;
  }

  function createAnimeScene(el, ctx) {
    el.innerHTML = `
      <canvas id="anime-bg-canvas" class="anime-bg-canvas" aria-hidden="true"></canvas>
      <div class="anime-shell">
        <!-- Episode Header -->
        <div class="anime-ep-bar">
          <span class="anime-ep-jp">❄️ 氷の城壁 · EPISODIO 01</span>
          <span class="anime-ep-date">20 de octubre</span>
        </div>

        <!-- Spatial Distance Stage: Gero | Ice Wall | Nahi -->
        <div class="anime-stage" id="anime-stage">
          <div class="anime-wall-pill" id="anime-wall-pill">Muralla: 100%</div>

          <div class="anime-cast" id="anime-cast" style="--cast-gap: 46px">
            <div class="anime-char is-gero">
              <div class="anime-portrait">
                <img src="images/avatar-gero.jpg" alt="Gero" />
              </div>
              <span class="anime-char-tag">Gero</span>
            </div>

            <div class="anime-ice-wall" id="anime-ice-wall">
              ${iceWallSVG(100)}
            </div>
            <div class="anime-center-heart" id="anime-center-heart" hidden aria-hidden="true">💖</div>

            <div class="anime-char is-nahi">
              <div class="anime-portrait">
                <img src="images/05-hermosa.jpg" alt="Nahi" />
              </div>
              <span class="anime-char-tag">Nahi · senpai</span>
            </div>
          </div>
        </div>

        <!-- Classic Visual Novel Dialogue Box -->
        <div class="anime-vn-box" id="anime-vn-box">
          <div class="anime-speaker" id="anime-speaker">Narrador</div>
          <p class="anime-dialogue" id="anime-dialogue"></p>
          <div class="anime-choices" id="anime-choices"></div>
        </div>

        <!-- End Card: Season 2 2027 Confirmed! -->
        <div class="anime-end-card" id="anime-end-card" hidden>
          <div class="anime-end-kicker">❄️ 氷の城壁 · THE RAMPARTS OF ICE (NUESTRA VERSIÓN)</div>
          <h2 class="anime-end-title">La muralla se derritió el 20 de octubre</h2>
          <p class="anime-end-sub">Gracias por quedarte y no soltarme nunca.</p>
          <div class="anime-s2-badge">✨ TEMPORADA 2: 2027 — CONFIRMADA ✨</div>
          <div class="anime-end-actions">
            <button type="button" class="primary-btn" id="anime-next-btn">Seguir →</button>
            <button type="button" class="ghost-btn" id="anime-replay-btn">↻ Ver episodio de nuevo</button>
          </div>
        </div>
      </div>
    `;

    const bgCanvas = el.querySelector('#anime-bg-canvas');
    const g = bgCanvas.getContext('2d');
    const wallPillEl = el.querySelector('#anime-wall-pill');
    const castEl = el.querySelector('#anime-cast');
    const iceWallEl = el.querySelector('#anime-ice-wall');
    const centerHeartEl = el.querySelector('#anime-center-heart');
    const vnBoxEl = el.querySelector('#anime-vn-box');
    const speakerEl = el.querySelector('#anime-speaker');
    const dialogueEl = el.querySelector('#anime-dialogue');
    const choicesEl = el.querySelector('#anime-choices');
    const endCardEl = el.querySelector('#anime-end-card');
    const nextBtn = el.querySelector('#anime-next-btn');
    const replayBtn = el.querySelector('#anime-replay-btn');

    let mounted = false;
    let rafId = null;
    let timers = [];
    let w = 390;
    let h = 844;
    let lastNow = 0;

    let beatIdx = 0;
    let warmth = 0;
    let targetWarmth = 0;
    let particles = [];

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
      const rect = el.getBoundingClientRect();
      w = Math.max(1, rect.width || window.innerWidth);
      h = Math.max(1, rect.height || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      bgCanvas.width = Math.floor(w * dpr);
      bgCanvas.height = Math.floor(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < 32; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          size: 3 + Math.random() * 5,
          vy: 18 + Math.random() * 28,
          vx: (Math.random() - 0.5) * 18,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 1.4,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function drawBg(dt) {
      warmth += (targetWarmth - warmth) * Math.min(1, dt * 2.2);

      // Interpolate icy winter indigo-blue -> warm cherry-blossom anime dusk!
      const topCol = lerpColor([13, 30, 59], [75, 23, 68], warmth);
      const midCol = lerpColor([29, 64, 107], [166, 61, 104], warmth);
      const botCol = lerpColor([52, 103, 150], [244, 164, 130], warmth);
      const grad = g.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, topCol);
      grad.addColorStop(0.55, midCol);
      grad.addColorStop(1, botCol);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);

      // Soft falling snowflakes (cold) -> glowing sakura petals (warm!)
      particles.forEach((p) => {
        p.phase += dt * 1.5;
        p.x += (p.vx + Math.sin(p.phase) * 14) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        if (p.y > h + 16) {
          p.y = -12;
          p.x = Math.random() * w;
        }
        if (p.x < -16) p.x = w + 12;
        if (p.x > w + 16) p.x = -12;

        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.rot);
        if (warmth < 0.45) {
          // Delicate ice crystal / snowflake dot
          g.fillStyle = `rgba(224, 245, 255, ${(0.72 - warmth * 0.4).toFixed(2)})`;
          g.beginPath();
          g.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          g.fill();
        } else {
          // Romantic pink sakura petal!
          const a = Math.min(0.88, 0.35 + (warmth - 0.45) * 1.1);
          g.fillStyle = `rgba(255, 200, 224, ${a.toFixed(2)})`;
          g.beginPath();
          g.ellipse(0, 0, p.size * 0.95, p.size * 0.52, 0, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      });
    }

    function loop(now) {
      if (!mounted) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      drawBg(dt);
      rafId = requestAnimationFrame(loop);
    }

    function renderBeat(idx) {
      beatIdx = idx;
      const b = BEATS[idx];
      targetWarmth = b.warmth;
      wallPillEl.textContent = `Muralla: ${b.wallPct}%`;
      wallPillEl.classList.toggle('is-melting', b.wallPct < 100);
      castEl.style.setProperty('--cast-gap', `${b.gap}px`);
      iceWallEl.hidden = false;
      iceWallEl.innerHTML = iceWallSVG(b.wallPct);
      iceWallEl.style.opacity = String(0.45 + (b.wallPct / 100) * 0.55);
      centerHeartEl.hidden = true;

      vnBoxEl.hidden = false;
      endCardEl.hidden = true;
      speakerEl.textContent = b.speaker;
      dialogueEl.textContent = b.text;
      vnBoxEl.classList.remove('is-pop');
      void vnBoxEl.offsetWidth;
      vnBoxEl.classList.add('is-pop');

      choicesEl.innerHTML = '';
      b.options.forEach((label) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'anime-choice-btn';
        btn.textContent = label;
        btn.addEventListener('click', () => onChoose());
        choicesEl.appendChild(btn);
      });
    }

    function onChoose() {
      if (window.SFX) window.SFX.playIceCrack();
      iceWallEl.classList.remove('is-shatter');
      void iceWallEl.offsetWidth;
      iceWallEl.classList.add('is-shatter');

      if (beatIdx < BEATS.length - 1) {
        after(180, () => renderBeat(beatIdx + 1));
      } else {
        // Wall shatters completely -> Season 2: 2027 Confirmed!
        targetWarmth = 1.0;
        wallPillEl.textContent = 'Muralla: 0% · Derretida 💗';
        wallPillEl.classList.add('is-melted');
        castEl.style.setProperty('--cast-gap', '10px');
        after(220, () => {
          iceWallEl.hidden = true;
          centerHeartEl.hidden = false;
          if (window.SFX) window.SFX.playLoveReveal();
          vnBoxEl.hidden = true;
          endCardEl.hidden = false;
          endCardEl.classList.remove('is-pop');
          void endCardEl.offsetWidth;
          endCardEl.classList.add('is-pop');
        });
      }
    }

    nextBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      ctx.unlockAndGo(14);
    });

    replayBtn.addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetEpisode();
    });

    function resetEpisode() {
      clearTimers();
      warmth = 0;
      targetWarmth = 0;
      wallPillEl.classList.remove('is-melting', 'is-melted');
      iceWallEl.classList.remove('is-shatter');
      renderBeat(0);
    }

    return {
      mount() {
        mounted = true;
        resize();
        initParticles();
        resetEpisode();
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
  window.SCENES[13] = createAnimeScene;
})();
