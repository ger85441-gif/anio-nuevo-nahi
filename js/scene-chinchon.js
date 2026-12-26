(function () {
  'use strict';

  const CARD_META = {
    '1o':  { id: '1o',  num: 1,  suit: 'oro',    label: '1 de Oros' },
    '2o':  { id: '2o',  num: 2,  suit: 'oro',    label: '2 de Oros' },
    '3o':  { id: '3o',  num: 3,  suit: 'oro',    label: '3 de Oros' },
    '4o':  { id: '4o',  num: 4,  suit: 'oro',    label: '4 de Oros' },
    '7o':  { id: '7o',  num: 7,  suit: 'oro',    label: '7 de Oros' },
    '7e':  { id: '7e',  num: 7,  suit: 'espada', label: '7 de Espadas' },
    '7c':  { id: '7c',  num: 7,  suit: 'copa',   label: '7 de Copas' },
    '10c': { id: '10c', num: 10, suit: 'copa',   label: '10 de Copas' },
    '5b':  { id: '5b',  num: 5,  suit: 'basto',  label: '5 de Bastos' },
    '7b':  { id: '7b',  num: 7,  suit: 'basto',  label: '7 de Bastos' },
    '11b': { id: '11b', num: 11, suit: 'basto',  label: '11 de Bastos' }
  };

  /* -------------------------------------------------------------------
     Crisp SVG Baraja Española Card Renderer (4 Suits + Card Back)
  ------------------------------------------------------------------- */
  function renderOro(cx, cy, r) {
    let rays = '';
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI * 2) / 10;
      const x1 = (cx + Math.cos(a) * r * 0.72).toFixed(1);
      const y1 = (cy + Math.sin(a) * r * 0.72).toFixed(1);
      const x2 = (cx + Math.cos(a) * r).toFixed(1);
      const y2 = (cy + Math.sin(a) * r).toFixed(1);
      rays += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8a5a00" stroke-width="1.1"/>`;
    }
    return `
      <g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd24a" stroke="#6b4400" stroke-width="1.25"/>
        <circle cx="${cx}" cy="${cy}" r="${(r * 0.72).toFixed(1)}" fill="#ffdf73" stroke="#9e6d08" stroke-width="0.85"/>
        ${rays}
        <circle cx="${cx}" cy="${cy}" r="${(r * 0.4).toFixed(1)}" fill="#dc2626" stroke="#6b4400" stroke-width="0.75"/>
        <circle cx="${cx}" cy="${cy}" r="${(r * 0.18).toFixed(1)}" fill="#fef08a"/>
      </g>`;
  }

  function renderCopa(cx, cy, s) {
    const w = s * 0.56;
    const h = s * 0.42;
    return `
      <g>
        <!-- Bowl -->
        <path d="M ${cx - w} ${cy - h * 0.9} L ${cx + w} ${cy - h * 0.9} C ${cx + w * 0.95} ${cy + h * 0.15}, ${cx + w * 0.25} ${cy + h * 0.35}, ${cx} ${cy + h * 0.35} C ${cx - w * 0.25} ${cy + h * 0.35}, ${cx - w * 0.95} ${cy + h * 0.15}, ${cx - w} ${cy - h * 0.9} Z"
              fill="#d9382e" stroke="#4a120d" stroke-width="1.15"/>
        <rect x="${cx - w}" y="${cy - h * 0.9}" width="${w * 2}" height="${h * 0.34}" rx="1.5" fill="#f3c44b" stroke="#5b3b06" stroke-width="0.9"/>
        <!-- Stem & base -->
        <rect x="${cx - w * 0.18}" y="${cy + h * 0.3}" width="${w * 0.36}" height="${h * 0.62}" fill="#2f8f5b" stroke="#143b25" stroke-width="0.9"/>
        <path d="M ${cx - w * 0.72} ${cy + h * 1.15} Q ${cx} ${cy + h * 0.68}, ${cx + w * 0.72} ${cy + h * 1.15} Z"
              fill="#f3c44b" stroke="#5b3b06" stroke-width="1.05"/>
      </g>`;
  }

  function renderSword(cx, cy, h, rotDeg) {
    const rot = rotDeg ? ` transform="rotate(${rotDeg} ${cx} ${cy})"` : '';
    const half = h / 2;
    return `
      <g${rot}>
        <path d="M ${cx} ${cy - half} L ${cx + h * 0.1} ${cy - half * 0.35} L ${cx + h * 0.08} ${cy + half * 0.48} L ${cx - h * 0.08} ${cy + half * 0.48} L ${cx - h * 0.1} ${cy - half * 0.35} Z"
              fill="#6ba6cc" stroke="#182b3a" stroke-width="1.15" stroke-linejoin="round"/>
        <line x1="${cx}" y1="${cy - half * 0.85}" x2="${cx}" y2="${cy + half * 0.44}" stroke="#e3f3ff" stroke-width="1.1"/>
        <rect x="${cx - h * 0.19}" y="${cy + half * 0.42}" width="${h * 0.38}" height="${h * 0.09}" rx="2" fill="#e6b23a" stroke="#5b3b06" stroke-width="1"/>
        <rect x="${cx - h * 0.06}" y="${cy + half * 0.51}" width="${h * 0.12}" height="${h * 0.2}" rx="1.5" fill="#9c2a2a" stroke="#3d0f0f" stroke-width="0.95"/>
        <circle cx="${cx}" cy="${cy + half * 0.78}" r="${h * 0.07}" fill="#e6b23a" stroke="#5b3b06" stroke-width="0.95"/>
      </g>`;
  }

  function renderBasto(cx, cy, h, rotDeg) {
    const rot = rotDeg ? ` transform="rotate(${rotDeg} ${cx} ${cy})"` : '';
    const half = h / 2;
    return `
      <g${rot}>
        <!-- Wooden knobby club -->
        <path d="M ${cx - h * 0.06} ${cy + half * 0.82} L ${cx - h * 0.14} ${cy - half * 0.65} C ${cx - h * 0.15} ${cy - half * 0.96}, ${cx + h * 0.15} ${cy - half * 0.96}, ${cx + h * 0.14} ${cy - half * 0.65} L ${cx + h * 0.06} ${cy + half * 0.82} Z"
              fill="#6a9e3b" stroke="#233b11" stroke-width="1.15" stroke-linejoin="round"/>
        <path d="M ${cx - h * 0.09} ${cy - half * 0.2} L ${cx + h * 0.09} ${cy - half * 0.2} M ${cx - h * 0.07} ${cy + half * 0.28} L ${cx + h * 0.07} ${cy + half * 0.28}"
              stroke="#9c2a2a" stroke-width="1.8"/>
        <circle cx="${cx - h * 0.13}" cy="${cy - half * 0.45}" r="${h * 0.045}" fill="#3f6212"/>
        <circle cx="${cx + h * 0.12}" cy="${cy + half * 0.05}" r="${h * 0.045}" fill="#3f6212"/>
        <rect x="${cx - h * 0.08}" y="${cy + half * 0.72}" width="${h * 0.16}" height="${h * 0.12}" rx="2" fill="#92400e"/>
      </g>`;
  }

  function renderPips(id) {
    switch (id) {
      case '1o':
        return `
          <g>
            ${renderOro(50, 70, 26)}
            <circle cx="50" cy="70" r="14" fill="#fff3b0" stroke="#9e6d08" stroke-width="1.4"/>
            <text x="50" y="75" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="14" fill="#9a1b1b">AS</text>
          </g>`;
      case '2o':
        return renderOro(50, 46, 15) + renderOro(50, 94, 15);
      case '3o':
        return renderOro(50, 36, 13.5) + renderOro(50, 70, 13.5) + renderOro(50, 104, 13.5);
      case '4o':
        return renderOro(34, 44, 13) + renderOro(66, 44, 13) + renderOro(34, 96, 13) + renderOro(66, 96, 13);
      case '7o':
        return [
          renderOro(33, 34, 11),
          renderOro(67, 34, 11),
          renderOro(33, 62, 11),
          renderOro(50, 74, 10),
          renderOro(67, 62, 11),
          renderOro(33, 104, 11),
          renderOro(67, 104, 11)
        ].join('');
      case '7e':
        return [
          renderSword(29, 39, 36, -6),
          renderSword(50, 39, 36, 0),
          renderSword(71, 39, 36, 6),
          renderSword(50, 70, 28, 90),
          renderSword(29, 101, 36, 186),
          renderSword(50, 101, 36, 180),
          renderSword(71, 101, 36, 174)
        ].join('');
      case '7c':
        return [
          renderCopa(33, 36, 17),
          renderCopa(67, 36, 17),
          renderCopa(33, 68, 17),
          renderCopa(50, 76, 15),
          renderCopa(67, 68, 17),
          renderCopa(33, 104, 17),
          renderCopa(67, 104, 17)
        ].join('');
      case '10c':
        // Stylized Sota de Copas
        return `
          <g>
            ${renderCopa(34, 42, 18)}
            <circle cx="62" cy="48" r="10" fill="#fde2c4" stroke="#4a120d" stroke-width="1.2"/>
            <path d="M 52 44 C 52 34, 72 34, 72 44 Z" fill="#dc2626" stroke="#4a120d" stroke-width="1"/>
            <path d="M 46 60 L 76 60 L 72 94 L 50 94 Z" fill="#1d4ed8" stroke="#1e293b" stroke-width="1.3"/>
            <path d="M 52 60 L 70 60 L 67 84 L 55 84 Z" fill="#f3c44b"/>
            <rect x="52" y="94" width="7" height="20" rx="2" fill="#dc2626"/>
            <rect x="63" y="94" width="7" height="20" rx="2" fill="#dc2626"/>
            <text x="50" y="122" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="8.5" fill="#4a120d">SOTA</text>
          </g>`;
      case '5b':
        return [
          renderBasto(32, 40, 38, -8),
          renderBasto(68, 40, 38, 8),
          renderBasto(50, 70, 32, 90),
          renderBasto(32, 100, 38, 188),
          renderBasto(68, 100, 38, 172)
        ].join('');
      case '7b':
        return [
          renderBasto(29, 39, 36, -6),
          renderBasto(50, 39, 36, 0),
          renderBasto(71, 39, 36, 6),
          renderBasto(50, 70, 28, 90),
          renderBasto(29, 101, 36, 186),
          renderBasto(50, 101, 36, 180),
          renderBasto(71, 101, 36, 174)
        ].join('');
      case '11b':
        // Stylized Caballo de Bastos
        return `
          <g>
            ${renderBasto(30, 46, 40, -14)}
            <path d="M 46 86 Q 48 64, 62 56 L 74 44 C 78 44, 80 54, 73 59 L 68 70 L 76 92 L 46 92 Z" fill="#92400e" stroke="#451a03" stroke-width="1.3"/>
            <rect x="48" y="92" width="6" height="20" rx="2" fill="#78350f"/>
            <rect x="66" y="92" width="6" height="20" rx="2" fill="#78350f"/>
            <circle cx="56" cy="52" r="8.5" fill="#fde2c4" stroke="#4a120d" stroke-width="1.1"/>
            <path d="M 48 48 C 48 39, 64 39, 64 48 Z" fill="#2f8f5b" stroke="#143b25" stroke-width="1"/>
            <text x="50" y="122" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="8" fill="#233b11">CABALLO</text>
          </g>`;
      default:
        return '';
    }
  }

  function cardFrontSVG(cardId) {
    const c = CARD_META[cardId];
    if (!c) return cardBackSVG();

    // Authentic Baraja Española pintas: 0 breaks=Oro, 1=Copa, 2=Espada, 3=Basto
    let hLine = `<line x1="9" y1="11" x2="91" y2="11" stroke="#1b1410" stroke-width="1.5"/>`;
    let bLine = `<line x1="9" y1="129" x2="91" y2="129" stroke="#1b1410" stroke-width="1.5"/>`;
    if (c.suit === 'copa') {
      hLine = `<line x1="9" y1="11" x2="40" y2="11" stroke="#1b1410" stroke-width="1.5"/><line x1="60" y1="11" x2="91" y2="11" stroke="#1b1410" stroke-width="1.5"/>`;
      bLine = `<line x1="9" y1="129" x2="40" y2="129" stroke="#1b1410" stroke-width="1.5"/><line x1="60" y1="129" x2="91" y2="129" stroke="#1b1410" stroke-width="1.5"/>`;
    } else if (c.suit === 'espada') {
      hLine = `<line x1="9" y1="11" x2="32" y2="11" stroke="#1b1410" stroke-width="1.5"/><line x1="42" y1="11" x2="58" y2="11" stroke="#1b1410" stroke-width="1.5"/><line x1="68" y1="11" x2="91" y2="11" stroke="#1b1410" stroke-width="1.5"/>`;
      bLine = `<line x1="9" y1="129" x2="32" y2="129" stroke="#1b1410" stroke-width="1.5"/><line x1="42" y1="129" x2="58" y2="129" stroke="#1b1410" stroke-width="1.5"/><line x1="68" y1="129" x2="91" y2="129" stroke="#1b1410" stroke-width="1.5"/>`;
    } else if (c.suit === 'basto') {
      hLine = `<line x1="9" y1="11" x2="26" y2="11" stroke="#1b1410" stroke-width="1.5"/><line x1="36" y1="11" x2="46" y2="11" stroke="#1b1410" stroke-width="1.5"/><line x1="54" y1="11" x2="64" y2="11" stroke="#1b1410" stroke-width="1.5"/><line x1="74" y1="11" x2="91" y2="11" stroke="#1b1410" stroke-width="1.5"/>`;
      bLine = `<line x1="9" y1="129" x2="26" y2="129" stroke="#1b1410" stroke-width="1.5"/><line x1="36" y1="129" x2="46" y2="129" stroke="#1b1410" stroke-width="1.5"/><line x1="54" y1="129" x2="64" y2="129" stroke="#1b1410" stroke-width="1.5"/><line x1="74" y1="129" x2="91" y2="129" stroke="#1b1410" stroke-width="1.5"/>`;
    }

    return `
      <svg class="chin-card-svg" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${c.label}">
        <rect x="1.5" y="1.5" width="97" height="137" rx="8" fill="#fffdf6" stroke="#c8b99c" stroke-width="2"/>
        ${hLine}
        ${bLine}
        <line x1="9" y1="11" x2="9" y2="129" stroke="#1b1410" stroke-width="1.5"/>
        <line x1="91" y1="11" x2="91" y2="129" stroke="#1b1410" stroke-width="1.5"/>
        <text x="14" y="25" font-family="Georgia,serif" font-weight="700" font-size="13.5" fill="#1b1410">${c.num}</text>
        <text x="86" y="124" text-anchor="end" font-family="Georgia,serif" font-weight="700" font-size="13.5" fill="#1b1410">${c.num}</text>
        ${renderPips(cardId)}
      </svg>`;
  }

  function cardBackSVG() {
    return `
      <svg class="chin-card-svg" viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carta boca abajo">
        <rect x="1.5" y="1.5" width="97" height="137" rx="8" fill="#fffdf6" stroke="#cbbba0" stroke-width="2"/>
        <rect x="8" y="8" width="84" height="124" rx="5" fill="#7c1d28" stroke="#4a0f16" stroke-width="1.4"/>
        <rect x="13" y="13" width="74" height="114" rx="3" fill="none" stroke="#f0d594" stroke-width="1" stroke-dasharray="3 2"/>
        <g stroke="#d4989d" stroke-width="0.9" opacity="0.55">
          <path d="M13 32 L32 13 M13 52 L52 13 M13 72 L72 13 M13 92 L87 18 M13 112 L87 38 M18 127 L87 58 M38 127 L87 78 M58 127 L87 98"/>
          <path d="M87 32 L68 13 M87 52 L48 13 M87 72 L28 13 M87 92 L13 18 M87 112 L13 38 M82 127 L13 58 M62 127 L13 78 M42 127 L13 98"/>
        </g>
        <circle cx="50" cy="70" r="15" fill="#5e131c" stroke="#f0d594" stroke-width="1.4"/>
        <path d="M50 61 L55 70 L50 79 L45 70 Z" fill="#f0d594"/>
      </svg>`;
  }

  function createChinchonScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const GERO_LINE = cfg.CHINCHON_GERO_LINE || 'no pude armar nada, al menos no en estas reglas.';
    const LETTERS = Array.isArray(cfg.CHINCHON_LETTERS) && cfg.CHINCHON_LETTERS.length === 7
      ? cfg.CHINCHON_LETTERS
      : ['T', 'E', 'A', 'M', 'O', '♡', '!'];

    el.innerHTML = `
      <div class="chin-shell">
        <!-- Opponent bar -->
        <div class="chin-opp-bar">
          <div class="chin-opp-left">
            <img class="chin-avatar" src="images/avatar-gero.jpg" alt="Gero" />
            <div class="chin-opp-meta">
              <span class="chin-opp-name">Gero</span>
              <div class="chin-opp-mini-hand" aria-hidden="true">
                ${Array(7).fill('<span class="chin-mini-back"></span>').join('')}
              </div>
            </div>
          </div>
          <div class="chin-bubble" id="chin-gero-bubble" hidden></div>
        </div>

        <!-- Big Turn Banner -->
        <div class="chin-turn-banner is-nahi" id="chin-turn-banner" aria-live="polite">
          <div class="chin-turn-title" id="chin-turn-title">👑 TURNO DE NAHI</div>
          <div class="chin-turn-sub" id="chin-turn-sub">Robá una carta del Mazo para armar juego</div>
        </div>

        <!-- Center Felt: MAZO & POZO -->
        <div class="chin-felt">
          <button type="button" class="chin-pile chin-deck-btn" id="chin-deck-btn" aria-label="Robar del Mazo">
            <div class="chin-pile-stack">${cardBackSVG()}</div>
            <span class="chin-pile-label">MAZO</span>
          </button>

          <button type="button" class="chin-pile chin-pozo-btn" id="chin-pozo-btn" aria-label="Pozo de descarte">
            <div class="chin-pile-stack" id="chin-pozo-card">${cardFrontSVG('5b')}</div>
            <span class="chin-pile-label">POZO</span>
          </button>
        </div>

        <!-- Cut & Win button (shown only on Turn 2 after drawing the winning 7) -->
        <div class="chin-cut-wrap" id="chin-cut-wrap" hidden>
          <button type="button" class="primary-btn chin-cut-btn" id="chin-cut-btn">✂️ ¡CORTAR Y GANAR!</button>
        </div>

        <!-- Nahi's 2-row hand rack -->
        <div class="chin-hand-panel">
          <div class="chin-hand-head">
            <img class="chin-avatar-sm chin-avatar-nahi" src="images/05-hermosa.jpg" alt="Nahi" />
            <span class="chin-hand-title">Tus cartas</span>
            <span class="chin-hand-score" id="chin-hand-score">Chinchón</span>
          </div>

          <div class="chin-meld-group">
            <span class="chin-group-tag" id="chin-tag-r1">Escalera ✓</span>
            <div class="chin-row" id="chin-row-1"></div>
          </div>

          <div class="chin-meld-group">
            <span class="chin-group-tag" id="chin-tag-r2">Par de 7 · Sobran</span>
            <div class="chin-row" id="chin-row-2"></div>
          </div>
        </div>
      </div>
    `;

    const bubbleEl = el.querySelector('#chin-gero-bubble');
    const bannerEl = el.querySelector('#chin-turn-banner');
    const titleEl = el.querySelector('#chin-turn-title');
    const subEl = el.querySelector('#chin-turn-sub');
    const deckBtn = el.querySelector('#chin-deck-btn');
    const pozoBtn = el.querySelector('#chin-pozo-btn');
    const pozoCardEl = el.querySelector('#chin-pozo-card');
    const cutWrapEl = el.querySelector('#chin-cut-wrap');
    const cutBtn = el.querySelector('#chin-cut-btn');
    const row1El = el.querySelector('#chin-row-1');
    const row2El = el.querySelector('#chin-row-2');
    const tag1El = el.querySelector('#chin-tag-r1');
    const tag2El = el.querySelector('#chin-tag-r2');
    const handScoreEl = el.querySelector('#chin-hand-score');

    // 7-Card 3D Reveal Overlay (mounted on document.body to avoid .scene transform clipping)
    const overlayEl = document.createElement('div');
    overlayEl.id = 'chin-reveal-overlay';
    overlayEl.className = 'chin-reveal-overlay';
    overlayEl.hidden = true;
    overlayEl.innerHTML = `
      <div class="chin-hearts-layer" id="chin-hearts-layer" aria-hidden="true"></div>
      <div class="chin-reveal-stage">
        <div class="chin-reveal-header">
          <img class="chin-reveal-avatar" src="images/avatar-gero.jpg" alt="Gero" />
          <div class="chin-reveal-quote" id="chin-reveal-quote"></div>
        </div>

        <div class="chin-letter-row" id="chin-letter-row">
          ${LETTERS.map((ch, idx) => {
            const extraGap = idx === 1 || idx === 4 ? ' has-word-gap' : '';
            const isHeart = ch === '♡';
            return `
              <div class="chin-lcard-wrap${extraGap}" data-lidx="${idx}">
                <div class="chin-lcard" id="chin-lcard-${idx}">
                  <div class="chin-lface chin-lback">${cardBackSVG()}</div>
                  <div class="chin-lface chin-lfront${isHeart ? ' is-heart-letter' : ''}">
                    <span class="chin-lcorner tl">♥</span>
                    <span class="chin-lchar">${ch}</span>
                    <span class="chin-lcorner br">♥</span>
                  </div>
                </div>
              </div>`;
          }).join('')}
        </div>

        <div class="chin-reveal-actions" id="chin-reveal-actions">
          <button type="button" class="primary-btn" id="chin-next-btn">Seguir →</button>
          <button type="button" class="ghost-btn" id="chin-replay-btn">↻ Jugar otra vez</button>
        </div>
      </div>
    `;
    overlayEl.querySelector('#chin-reveal-quote').textContent = `"${GERO_LINE}"`;
    overlayEl.querySelector('#chin-next-btn').addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      overlayEl.hidden = true;
      ctx.unlockAndGo(10);
    });
    overlayEl.querySelector('#chin-replay-btn').addEventListener('click', () => {
      if (window.SFX) window.SFX.playTap();
      resetGame();
    });

    const heartsLayerEl = overlayEl.querySelector('#chin-hearts-layer');
    const revealActionsEl = overlayEl.querySelector('#chin-reveal-actions');

    // State
    let mounted = false;
    let timers = [];
    let isBusy = false;
    let phase = 't1_draw'; // t1_draw | t1_discard | gero_turn | t2_draw | t2_cut | won | reveal
    let runCards = ['1o', '2o', '3o'];
    let setCards = ['7e', '7c'];
    let looseCards = ['10c', '11b'];
    let pozoCard = '5b';
    let pozoFaceDown = false;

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

    function setBanner(who, subText, customTitle) {
      bannerEl.classList.toggle('is-nahi', who === 'nahi');
      bannerEl.classList.toggle('is-gero', who === 'gero');
      bannerEl.classList.toggle('is-win', who === 'win');
      if (customTitle) titleEl.textContent = customTitle;
      else titleEl.textContent = who === 'gero' ? '🎩 TURNO DE GERO' : '👑 TURNO DE NAHI';
      subEl.textContent = subText || '';
    }

    function showGeroBubble(text, romantic) {
      bubbleEl.textContent = text;
      bubbleEl.classList.toggle('is-romantic', !!romantic);
      bubbleEl.hidden = false;
      bubbleEl.classList.remove('is-pop');
      void bubbleEl.offsetWidth;
      bubbleEl.classList.add('is-pop');
    }

    function hideGeroBubble() {
      bubbleEl.hidden = true;
      bubbleEl.classList.remove('is-romantic');
    }

    function updatePiles() {
      pozoCardEl.innerHTML = pozoFaceDown ? cardBackSVG() : cardFrontSVG(pozoCard);
      deckBtn.classList.toggle('is-pulse', !isBusy && (phase === 't1_draw' || phase === 't2_draw'));
      pozoBtn.classList.toggle('is-pulse', !isBusy && phase === 't2_draw');
      cutWrapEl.hidden = phase !== 't2_cut';
    }

    function makeCardBtn(cid, group) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isLoose = group === 'loose';
      const isWon = phase === 'won' || phase === 'reveal';
      const canDiscardLoose = isLoose && !isBusy && (phase === 't1_discard' || phase === 't2_cut');
      btn.className = 'chin-card-btn'
        + (isWon ? ' is-won-meld' : group === 'run' || (group === 'set' && setCards.length === 3) ? ' is-meld' : '')
        + (canDiscardLoose ? ' is-discardable' : '');
      btn.setAttribute('data-card', cid);
      btn.setAttribute('aria-label', CARD_META[cid].label);
      btn.innerHTML = cardFrontSVG(cid)
        + (canDiscardLoose ? '<span class="chin-drop-tag">Tirar</span>' : '');
      btn.addEventListener('click', () => onTapHandCard(cid, group, btn));
      return btn;
    }

    function renderHand() {
      row1El.innerHTML = '';
      row2El.innerHTML = '';

      runCards.forEach((cid) => row1El.appendChild(makeCardBtn(cid, 'run')));
      setCards.forEach((cid) => row2El.appendChild(makeCardBtn(cid, 'set')));
      looseCards.forEach((cid) => row2El.appendChild(makeCardBtn(cid, 'loose')));

      tag1El.textContent = runCards.length === 4 ? 'Escalera de 4 ✓' : 'Escalera ✓';
      tag1El.classList.toggle('is-complete', runCards.length >= 3);

      if (setCards.length === 3) {
        tag2El.textContent = looseCards.length === 0 ? 'Pierna de 7 ✓ (0 pts!)' : 'Pierna de 7 ✓ · Tirar sobra';
        tag2El.classList.add('is-complete');
        handScoreEl.textContent = '0 pts ✓';
        handScoreEl.classList.add('is-zero');
      } else {
        tag2El.textContent = 'Par de 7 · Sobran';
        tag2El.classList.remove('is-complete');
        handScoreEl.textContent = 'Chinchón';
        handScoreEl.classList.remove('is-zero');
      }
      updatePiles();
    }

    function nudgeEl(node) {
      if (!node) return;
      node.classList.remove('is-nudge');
      void node.offsetWidth;
      node.classList.add('is-nudge');
    }

    /* ---------------------------------------------------------------
       DECK & POZO ACTIONS
    --------------------------------------------------------------- */
    deckBtn.addEventListener('click', () => {
      if (isBusy) return;
      if (phase === 't1_draw') {
        if (window.SFX) window.SFX.playCardSlap();
        runCards.push('4o');
        phase = 't1_discard';
        hideGeroBubble();
        setBanner('nahi', '¡Genial! Ahora descartá una carta que te sobre (10 o 11)');
        renderHand();
        return;
      }
      if (phase === 't2_draw') {
        if (window.SFX) window.SFX.playCardSlap();
        setCards.push('7b');
        phase = 't2_cut';
        hideGeroBubble();
        setBanner('nahi', '¡Armaste todo (0 puntos)! Tocá ¡CORTAR Y GANAR!');
        renderHand();
        return;
      }
      if (window.SFX) window.SFX.playTap();
      nudgeEl(deckBtn);
    });

    pozoBtn.addEventListener('click', () => {
      if (isBusy) return;
      if (phase === 't1_draw') {
        if (window.SFX) window.SFX.playTap();
        nudgeEl(pozoBtn);
        showGeroBubble('Ese 5 de bastos no te sirve, ¡robá del Mazo! 😉');
        return;
      }
      if (phase === 't2_draw') {
        if (window.SFX) window.SFX.playCardSlap();
        setCards.push(pozoCard); // 7o
        pozoCard = '5b';
        phase = 't2_cut';
        hideGeroBubble();
        setBanner('nahi', '¡Armaste todo (0 puntos)! Tocá ¡CORTAR Y GANAR!');
        renderHand();
        return;
      }
      if (window.SFX) window.SFX.playTap();
    });

    /* ---------------------------------------------------------------
       HAND CARD TAPS
    --------------------------------------------------------------- */
    function onTapHandCard(cid, group, btn) {
      if (isBusy || phase === 'won' || phase === 'reveal') return;

      if (phase === 't1_draw' || phase === 't2_draw') {
        if (window.SFX) window.SFX.playTap();
        nudgeEl(btn);
        showGeroBubble(phase === 't1_draw' ? 'Primero robá una carta del Mazo 😉' : '¡Robá el 7 del Pozo o del Mazo! 😉');
        return;
      }

      if (group !== 'loose') {
        if (window.SFX) window.SFX.playTap();
        nudgeEl(btn);
        showGeroBubble('¡Epa! Esa te sirve para armar juego, tirá una de las que sobran 😉');
        return;
      }

      if (phase === 't1_discard') {
        if (window.SFX) window.SFX.playCardSlap();
        looseCards = looseCards.filter((c) => c !== cid);
        pozoCard = cid;
        pozoFaceDown = false;
        phase = 'gero_turn';
        isBusy = true;
        hideGeroBubble();
        setBanner('gero', 'Gero está robando del Mazo…');
        renderHand();

        // Unhurried Gero turn: draws nothing good, throws 7o to Pozo!
        after(850, () => {
          nudgeEl(deckBtn);
          if (window.SFX) window.SFX.playCardSlap();
          showGeroBubble('Mmm… no me sale nada che 😅');
        });
        after(1800, () => {
          pozoCard = '7o';
          pozoFaceDown = false;
          if (window.SFX) window.SFX.playCardSlap();
          setBanner('nahi', '¡Mirá el 7 de Oros en el Pozo! Robá del Pozo o del Mazo');
          phase = 't2_draw';
          isBusy = false;
          updatePiles();
          renderHand();
        });
        return;
      }

      if (phase === 't2_cut') {
        executeCutAndWin();
      }
    }

    cutBtn.addEventListener('click', () => {
      if (isBusy || phase !== 't2_cut') return;
      executeCutAndWin();
    });

    /* ---------------------------------------------------------------
       WIN + GERO'S 7 LETTER CARDS (T - E - A - M - O - ♡ - !)
    --------------------------------------------------------------- */
    function spawnHearts() {
      heartsLayerEl.innerHTML = '';
      const emojis = ['💖', '💗', '💕', '❤️', '✨'];
      for (let i = 0; i < 20; i++) {
        const s = document.createElement('span');
        s.className = 'truco-heart-burst';
        s.textContent = emojis[i % emojis.length];
        const ang = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
        const dist = 110 + Math.random() * 120;
        s.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        s.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist - 16)}px`);
        s.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
        heartsLayerEl.appendChild(s);
      }
    }

    function executeCutAndWin() {
      isBusy = true;
      phase = 'won';
      if (looseCards.length > 0) {
        pozoCard = looseCards.pop();
      }
      pozoFaceDown = true;
      if (window.SFX) {
        window.SFX.playCardSlap();
        window.SFX.playUnlockChime();
      }
      setBanner('win', '¡Ganaste el Chinchón con 0 puntos!', '🏆 ¡NAHI CORTÓ!');
      renderHand();

      after(1000, () => {
        showGeroBubble(GERO_LINE, true);
      });

      after(2250, () => {
        phase = 'reveal';
        isBusy = false;
        openLetterReveal();
      });
    }

    function openLetterReveal() {
      for (let i = 0; i < 7; i++) {
        const c = overlayEl.querySelector(`#chin-lcard-${i}`);
        if (c) c.classList.remove('is-flipped');
      }
      revealActionsEl.classList.remove('is-visible');
      heartsLayerEl.innerHTML = '';
      overlayEl.hidden = false;

      // Flip each of the 7 cards in 3D one by one: T - E - A - M - O - ♡ - !
      LETTERS.forEach((_, idx) => {
        after(360 + idx * 250, () => {
          const c = overlayEl.querySelector(`#chin-lcard-${idx}`);
          if (c) c.classList.add('is-flipped');
          if (window.SFX) {
            window.SFX.playCardFlip();
            window.SFX.playGrapePop(idx + 2);
          }
        });
      });

      const allFlippedAt = 360 + LETTERS.length * 250 + 260;
      after(allFlippedAt, () => {
        spawnHearts();
        if (window.SFX) window.SFX.playLoveReveal();
      });
      after(allFlippedAt + 420, () => {
        revealActionsEl.classList.add('is-visible');
      });
    }

    /* ---------------------------------------------------------------
       RESET & LIFECYCLE
    --------------------------------------------------------------- */
    function resetGame() {
      clearTimers();
      isBusy = false;
      phase = 't1_draw';
      runCards = ['1o', '2o', '3o'];
      setCards = ['7e', '7c'];
      looseCards = ['10c', '11b'];
      pozoCard = '5b';
      pozoFaceDown = false;
      overlayEl.hidden = true;
      heartsLayerEl.innerHTML = '';
      revealActionsEl.classList.remove('is-visible');
      hideGeroBubble();
      setBanner('nahi', 'Robá una carta del Mazo para armar juego');
      renderHand();
    }

    return {
      mount() {
        mounted = true;
        if (!overlayEl.parentNode) {
          document.body.appendChild(overlayEl);
        }
        resetGame();
      },
      unmount() {
        mounted = false;
        clearTimers();
        overlayEl.hidden = true;
        if (overlayEl.parentNode) {
          overlayEl.parentNode.removeChild(overlayEl);
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[9] = createChinchonScene;
})();
