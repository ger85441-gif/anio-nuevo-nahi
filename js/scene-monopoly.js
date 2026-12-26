(function () {
  'use strict';

  const TILES = [
    { id: 0,  type: 'go',       col: 4, row: 4, name: 'SALIDA',       icon: '←',   price: 0 },
    { id: 1,  type: 'prop',     col: 3, row: 4, name: 'Mis Mates',    color: '#5cc3f2', price: 120 },
    { id: 2,  type: 'prop',     col: 2, row: 4, name: 'Mi Tiempo',    color: '#e45ba4', price: 160 },
    { id: 3,  type: 'jail',     col: 1, row: 4, name: 'CÁRCEL',       sub: 'De visita' },
    { id: 4,  type: 'prop',     col: 1, row: 3, name: 'Mis Abrazos',  color: '#f39237', price: 200 },
    { id: 5,  type: 'chance',   col: 1, row: 2, name: 'SUERTE',       icon: '❓' },
    { id: 6,  type: 'parking',  col: 1, row: 1, name: 'PARADA LIBRE', icon: '🚗' },
    { id: 7,  type: 'prop',     col: 2, row: 1, name: 'Mis Días',     color: '#e03c31', price: 240 },
    { id: 8,  type: 'prop',     col: 3, row: 1, name: 'Mi 2027',      color: '#f2c94c', price: 300 },
    { id: 9,  type: 'gotojail', col: 4, row: 1, name: '¡A LA CÁRCEL!',icon: '🚔' },
    { id: 10, type: 'chest',    col: 4, row: 2, name: 'ARCA',         icon: '💝' },
    { id: 11, type: 'prop',     col: 4, row: 3, name: 'Mi Corazón',   color: '#1a4ba3', price: 400, isHeart: true }
  ];

  const PROP_IDS = [1, 2, 4, 7, 8, 11];

  function formatMoney(n) {
    return '$' + Math.max(0, Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function dieSVG(value) {
    const v = Math.max(1, Math.min(6, value || 1));
    const coords = {
      1: [[50, 50]],
      2: [[28, 28], [72, 72]],
      3: [[28, 28], [50, 50], [72, 72]],
      4: [[28, 28], [72, 28], [28, 72], [72, 72]],
      5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
      6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]]
    };
    const pips = coords[v]
      .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="9.5" fill="#1a1210"/>`)
      .join('');
    return `
      <svg class="mono-die-svg" viewBox="0 0 100 100" aria-label="Dado ${v}">
        <rect x="4" y="4" width="92" height="92" rx="18" fill="#fffdf8" stroke="#c8beac" stroke-width="5"/>
        ${pips}
      </svg>`;
  }

  function createMonopolyScene(el, ctx) {
    const cfg = window.APP_CONFIG || {};
    const JAIL_TITLE = cfg.MONOPOLY_JAIL_TITLE || 'Presa por robarme el corazón';
    const JAIL_CARD = cfg.MONOPOLY_JAIL_CARD || 'Válida por un beso a Gero 💋';
    const BANKRUPT_TEXT =
      cfg.MONOPOLY_BANKRUPT_TEXT || 'Ya no me queda nada, porque ya sos dueña de todo lo mío. Te amo.';

    el.innerHTML = `
      <div class="mono-shell">
        <!-- Players HUD -->
        <div class="mono-hud">
          <div class="mono-player mono-player-nahi" id="mono-hud-nahi">
            <img class="mono-avatar mono-avatar-nahi" src="images/05-hermosa.jpg" alt="Nahi" />
            <div class="mono-pinfo">
              <div class="mono-pname">👑 Nahi</div>
              <div class="mono-pmoney" id="mono-money-nahi">$1.500</div>
            </div>
          </div>

          <div class="mono-player mono-player-gero" id="mono-hud-gero">
            <div class="mono-pinfo mono-pinfo-right">
              <div class="mono-pname">Gero 🎩</div>
              <div class="mono-pmoney" id="mono-money-gero">$1.500</div>
            </div>
            <img class="mono-avatar" src="images/avatar-gero.jpg" alt="Gero" />
          </div>
        </div>

        <!-- Status line -->
        <p class="mono-status" id="mono-status">¡Tu turno, Nahi! Tirá los dados 🎲</p>

        <!-- Classic 4x4 Perimeter Monopoly Board -->
        <div class="mono-board" id="mono-board" role="region" aria-label="Tablero de Monopoly">
          <div class="mono-center">
            <div class="mono-logo-wrap">
              <div class="mono-logo">MONOPOLY</div>
              <div class="mono-sublogo">Edición Nahi &amp; Gero</div>
            </div>
            <div class="mono-dice-row" id="mono-dice-row">
              <div class="mono-die" id="mono-die-1">${dieSVG(1)}</div>
              <div class="mono-die" id="mono-die-2">${dieSVG(1)}</div>
            </div>
            <div class="mono-chance-mini" aria-hidden="true">SUERTE <span>❓</span></div>
          </div>
        </div>

        <!-- Primary Roll Action -->
        <div class="mono-controls">
          <button type="button" class="primary-btn mono-roll-btn" id="mono-roll-btn">🎲 Tirar dados</button>
        </div>
      </div>
    `;

    const boardEl = el.querySelector('#mono-board');
    const statusEl = el.querySelector('#mono-status');
    const moneyNahiEl = el.querySelector('#mono-money-nahi');
    const moneyGeroEl = el.querySelector('#mono-money-gero');
    const hudGeroEl = el.querySelector('#mono-hud-gero');
    const hudNahiEl = el.querySelector('#mono-hud-nahi');
    const die1El = el.querySelector('#mono-die-1');
    const die2El = el.querySelector('#mono-die-2');
    const rollBtn = el.querySelector('#mono-roll-btn');

    // Build perimeter tiles
    const tileEls = {};
    TILES.forEach((t) => {
      const cell = document.createElement('div');
      cell.className = `mono-tile mono-tile-${t.type}` + (t.isHeart ? ' is-heart' : '');
      cell.style.gridColumn = String(t.col);
      cell.style.gridRow = String(t.row);
      cell.setAttribute('data-tile', String(t.id));

      if (t.type === 'prop') {
        cell.innerHTML = `
          <div class="mono-band" style="background:${t.color}">
            <span class="mono-hotel" hidden>🏨</span>
          </div>
          <div class="mono-tname">${t.name}</div>
          <div class="mono-tprice">${formatMoney(t.price)}</div>
          <div class="mono-tokens"></div>
        `;
      } else if (t.type === 'jail') {
        cell.innerHTML = `
          <div class="mono-jail-box">
            <div class="mono-jail-bars" aria-hidden="true"></div>
            <span class="mono-jail-label">CÁRCEL</span>
          </div>
          <div class="mono-tvisit">${t.sub}</div>
          <div class="mono-tokens"></div>
        `;
      } else if (t.type === 'go') {
        cell.innerHTML = `
          <div class="mono-go-label">${t.name}</div>
          <div class="mono-go-arrow" aria-hidden="true">${t.icon}</div>
          <div class="mono-tokens"></div>
        `;
      } else {
        cell.innerHTML = `
          <div class="mono-ticon" aria-hidden="true">${t.icon}</div>
          <div class="mono-tname mono-tname-special">${t.name}</div>
          <div class="mono-tokens"></div>
        `;
      }
      boardEl.appendChild(cell);
      tileEls[t.id] = cell;
    });

    // Modal overlay mounted on document.body (avoids .scene transform clipping)
    const modalEl = document.createElement('div');
    modalEl.id = 'mono-modal-overlay';
    modalEl.className = 'mono-modal-overlay';
    modalEl.hidden = true;
    modalEl.innerHTML = `
      <div class="mono-hearts-layer" id="mono-hearts-layer" aria-hidden="true"></div>
      <div class="mono-modal-slot" id="mono-modal-slot"></div>
    `;
    const modalSlotEl = modalEl.querySelector('#mono-modal-slot');
    const heartsLayerEl = modalEl.querySelector('#mono-hearts-layer');

    // State
    let mounted = false;
    let timers = [];
    let isBusy = false;
    let step = 0; // 0=Nahi turn1, 1=Nahi turn2 (Chance), 2=Nahi turn3 (Jail), 3=Gero final (Bankruptcy), 4=done
    let nahiPos = 0;
    let geroPos = 0;
    let nahiMoney = 1500;
    let geroMoney = 1500;
    let owners = {}; // tileId -> 'gero' | 'nahi'
    let hasHotel = {}; // tileId -> boolean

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

    function updateMoney() {
      moneyNahiEl.textContent = formatMoney(nahiMoney);
      moneyGeroEl.textContent = geroMoney <= 0 ? '$0' : formatMoney(geroMoney);
      hudGeroEl.classList.toggle('is-bankrupt', geroMoney <= 0);
    }

    function updateTurnHighlight(who) {
      hudNahiEl.classList.toggle('is-turn', who === 'nahi');
      hudGeroEl.classList.toggle('is-turn', who === 'gero');
    }

    function updateTokens() {
      TILES.forEach((t) => {
        const box = tileEls[t.id].querySelector('.mono-tokens');
        if (box) box.innerHTML = '';
      });
      const addTok = (pos, cls, emoji) => {
        const box = tileEls[pos].querySelector('.mono-tokens');
        if (!box) return;
        const tok = document.createElement('span');
        tok.className = `mono-token ${cls}`;
        tok.textContent = emoji;
        box.appendChild(tok);
      };
      addTok(geroPos, 'is-gero', '🎩');
      addTok(nahiPos, 'is-nahi', '👑');
    }

    function updateOwnershipUI() {
      PROP_IDS.forEach((id) => {
        const cell = tileEls[id];
        const t = TILES[id];
        const ownedByNahi = owners[id] === 'nahi';
        cell.classList.toggle('is-owned-nahi', ownedByNahi);
        const hotelEl = cell.querySelector('.mono-hotel');
        if (hotelEl) hotelEl.hidden = !hasHotel[id];
        const priceEl = cell.querySelector('.mono-tprice');
        if (priceEl) {
          priceEl.textContent = t.isHeart && hasHotel[id] ? '$∞' : formatMoney(t.price);
        }
      });
    }

    function spawnHearts(count) {
      heartsLayerEl.innerHTML = '';
      const emojis = ['💖', '💗', '💕', '💋', '✨'];
      for (let i = 0; i < (count || 16); i++) {
        const s = document.createElement('span');
        s.className = 'truco-heart-burst';
        s.textContent = emojis[i % emojis.length];
        const ang = (Math.PI * 2 * i) / (count || 16) + (Math.random() - 0.5) * 0.35;
        const dist = 105 + Math.random() * 115;
        s.style.setProperty('--tx', `${Math.round(Math.cos(ang) * dist)}px`);
        s.style.setProperty('--ty', `${Math.round(Math.sin(ang) * dist - 18)}px`);
        s.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
        heartsLayerEl.appendChild(s);
      }
    }

    function hideModal() {
      modalEl.hidden = true;
      modalSlotEl.innerHTML = '';
      heartsLayerEl.innerHTML = '';
    }

    function showModal(html, bindFn) {
      modalSlotEl.innerHTML = html;
      modalEl.hidden = false;
      if (bindFn) bindFn(modalSlotEl);
    }

    function animateDice(d1, d2, onDone) {
      if (window.SFX) window.SFX.playDiceRoll();
      die1El.classList.add('is-rolling');
      die2El.classList.add('is-rolling');
      let ticks = 0;
      const tick = () => {
        ticks++;
        if (ticks < 5) {
          die1El.innerHTML = dieSVG(1 + Math.floor(Math.random() * 6));
          die2El.innerHTML = dieSVG(1 + Math.floor(Math.random() * 6));
          after(75, tick);
        } else {
          die1El.innerHTML = dieSVG(d1);
          die2El.innerHTML = dieSVG(d2);
          die1El.classList.remove('is-rolling');
          die2El.classList.remove('is-rolling');
          after(180, onDone);
        }
      };
      tick();
    }

    function hopToken(who, count, onDone) {
      let left = count;
      const stepOnce = () => {
        if (left <= 0) {
          after(210, onDone);
          return;
        }
        left--;
        if (who === 'nahi') nahiPos = (nahiPos + 1) % TILES.length;
        else geroPos = (geroPos + 1) % TILES.length;
        updateTokens();
        if (window.SFX) window.SFX.playTokenStep();
        after(165, stepOnce);
      };
      stepOnce();
    }

    function setRollBtn(label, disabled) {
      rollBtn.textContent = label;
      rollBtn.disabled = !!disabled;
    }

    /* ---------------------------------------------------------------
       TURN 1: Nahi lands on "Mi Tiempo" -> FREE + Gero pays her
       Then Gero quickly lands on PARADA LIBRE
    --------------------------------------------------------------- */
    function runTurn1() {
      isBusy = true;
      setRollBtn('Tirando…', true);
      statusEl.textContent = 'Tirando los dados…';

      animateDice(1, 1, () => {
        hopToken('nahi', 2, () => {
          showModal(
            `
            <div class="mono-card mono-card-deed">
              <div class="mono-card-band" style="background:#e45ba4">
                <span class="mono-card-kicker">Propiedad de Gero</span>
                <h3>MI TIEMPO</h3>
              </div>
              <div class="mono-card-body">
                <p class="mono-card-sub">Alquiler normal: $160</p>
                <div class="mono-stamp-free">¡Para vos es GRATIS siempre! 💖</div>
                <p class="mono-card-note">Gero te paga a vos igual <strong>(+$200)</strong></p>
                <button type="button" class="primary-btn mono-modal-btn" id="mono-t1-ok">Seguir →</button>
              </div>
            </div>
            `,
            (slot) => {
              if (window.SFX) window.SFX.playCashRegister();
              nahiMoney = 1700;
              geroMoney = 1300;
              updateMoney();
              slot.querySelector('#mono-t1-ok').addEventListener('click', () => {
                if (window.SFX) window.SFX.playTap();
                hideModal();
                // Quick snappy Gero turn -> Parada Libre (6)
                updateTurnHighlight('gero');
                statusEl.textContent = 'Ahora tira Gero…';
                after(260, () => {
                  animateDice(3, 3, () => {
                    hopToken('gero', 6, () => {
                      step = 1;
                      isBusy = false;
                      updateTurnHighlight('nahi');
                      statusEl.textContent = 'Gero sacó 6 y cayó en Parada Libre 😅 — ¡Tu turno!';
                      setRollBtn('🎲 Tirar dados', false);
                    });
                  });
                });
              });
            }
          );
        });
      });
    }

    /* ---------------------------------------------------------------
       TURN 2: Nahi lands on "SUERTE" -> Takes ALL properties + hotels!
    --------------------------------------------------------------- */
    function runTurn2() {
      isBusy = true;
      setRollBtn('Tirando…', true);
      statusEl.textContent = 'Tirando los dados…';

      animateDice(2, 1, () => {
        hopToken('nahi', 3, () => {
          showModal(
            `
            <div class="mono-card mono-card-chance">
              <div class="mono-chance-top">
                <span class="mono-chance-q">❓</span>
                <h3>SUERTE</h3>
              </div>
              <div class="mono-card-body">
                <p class="mono-chance-text">
                  <strong>Multa por ser lo más hermoso que existe:</strong><br/>
                  te quedás con <strong>TODAS</strong> las propiedades de Gero (con hotel incluido).
                </p>
                <button type="button" class="primary-btn mono-modal-btn" id="mono-t2-ok">¡Quedármelas todas! 🏨</button>
              </div>
            </div>
            `,
            (slot) => {
              if (window.SFX) window.SFX.playUnlockChime();
              slot.querySelector('#mono-t2-ok').addEventListener('click', () => {
                if (window.SFX) window.SFX.playTap();
                hideModal();
                statusEl.textContent = '¡Todas las propiedades ahora son de Nahi! 🏨';
                // Sequential pink-gold flip across all 6 property tiles
                PROP_IDS.forEach((pid, idx) => {
                  after(idx * 95, () => {
                    owners[pid] = 'nahi';
                    hasHotel[pid] = true;
                    updateOwnershipUI();
                    tileEls[pid].classList.remove('is-claim-pop');
                    void tileEls[pid].offsetWidth;
                    tileEls[pid].classList.add('is-claim-pop');
                    if (window.SFX) window.SFX.playGrapePop(idx * 2);
                  });
                });
                after(PROP_IDS.length * 95 + 320, () => {
                  step = 2;
                  isBusy = false;
                  updateTurnHighlight('nahi');
                  statusEl.textContent = '¡Sos dueña de todo! Tirale una vez más 🎲';
                  setRollBtn('🎲 Tirar dados', false);
                });
              });
            }
          );
        });
      });
    }

    /* ---------------------------------------------------------------
       TURN 3: Nahi lands on "¡A LA CÁRCEL!" -> "Presa por robarme el corazón"
               + Get Out of Jail Free card ("Válida por un beso a Gero 💋")
    --------------------------------------------------------------- */
    function runTurn3() {
      isBusy = true;
      setRollBtn('Tirando…', true);
      statusEl.textContent = 'Tirando los dados…';

      animateDice(2, 2, () => {
        hopToken('nahi', 4, () => {
          if (window.SFX) window.SFX.playJailSiren();
          statusEl.textContent = '🚔 ¡¡A LA CÁRCEL!!';
          after(460, () => {
            nahiPos = 3; // Jump straight behind the jail bars!
            updateTokens();
            tileEls[3].classList.add('is-jail-flash');
            after(420, () => {
              tileEls[3].classList.remove('is-jail-flash');
              showModal(
                `
                <div class="mono-card mono-card-jail">
                  <div class="mono-jail-header">
                    <span>🚔</span> ¡A LA CÁRCEL!
                  </div>
                  <div class="mono-card-body">
                    <h3 class="mono-jail-title" id="mono-jail-title"></h3>
                    <p class="mono-jail-sub">(Y la verdad… no pienso pedir fianza 😏)</p>

                    <div class="mono-free-ticket">
                      <div class="mono-ticket-kicker">SALÍ GRATIS DE LA CÁRCEL</div>
                      <div class="mono-ticket-text" id="mono-jail-card"></div>
                    </div>

                    <button type="button" class="primary-btn mono-modal-btn" id="mono-t3-ok">
                      Usar tarjeta (darle un beso 💋)
                    </button>
                  </div>
                </div>
                `,
                (slot) => {
                  slot.querySelector('#mono-jail-title').textContent = JAIL_TITLE;
                  slot.querySelector('#mono-jail-card').textContent = JAIL_CARD;
                  slot.querySelector('#mono-t3-ok').addEventListener('click', () => {
                    if (window.SFX) window.SFX.playGrapePop(8);
                    spawnHearts(14);
                    after(520, () => {
                      hideModal();
                      step = 3;
                      isBusy = false;
                      updateTurnHighlight('gero');
                      statusEl.textContent = '¡Libre con un beso! Ahora le toca tirar a Gero…';
                      setRollBtn('🎲 Ver tirada de Gero', false);
                    });
                  });
                }
              );
            });
          });
        });
      });
    }

    /* ---------------------------------------------------------------
       TURN 4: Gero lands on "Mi Corazón" (Hotel $∞) -> BANCARROTA!
    --------------------------------------------------------------- */
    function runTurn4() {
      isBusy = true;
      setRollBtn('Tirando Gero…', true);
      statusEl.textContent = 'Gero tira los dados…';

      animateDice(3, 2, () => {
        hopToken('gero', 5, () => {
          geroMoney = 0;
          updateMoney();
          statusEl.textContent = '💔 Gero cayó en Mi Corazón (Hotel de Nahi)… ¡BANCARROTA!';
          if (window.SFX) window.SFX.playLoveReveal();

          after(680, () => {
            showModal(
              `
              <div class="mono-card mono-card-bankrupt">
                <div class="mono-card-band" style="background:linear-gradient(135deg,#1a4ba3,#0e2d6b)">
                  <span class="mono-card-kicker">Escritura de propiedad</span>
                  <h3>MI CORAZÓN Y TODO LO MÍO</h3>
                </div>
                <div class="mono-card-body">
                  <div class="mono-stamp-bankrupt">BANCARROTA</div>
                  <p class="mono-bankrupt-text" id="mono-bankrupt-text"></p>
                  <div class="mono-bankrupt-sig">— Gero 💖</div>
                  <div class="mono-bankrupt-actions">
                    <button type="button" class="primary-btn" id="mono-next-btn">Seguir →</button>
                    <button type="button" class="ghost-btn mono-replay-btn" id="mono-replay-btn">↻ Jugar otra vez</button>
                  </div>
                </div>
              </div>
              `,
              (slot) => {
                slot.querySelector('#mono-bankrupt-text').textContent = BANKRUPT_TEXT;
                spawnHearts(20);
                slot.querySelector('#mono-next-btn').addEventListener('click', () => {
                  if (window.SFX) window.SFX.playTap();
                  hideModal();
                  ctx.unlockAndGo(9);
                });
                slot.querySelector('#mono-replay-btn').addEventListener('click', () => {
                  if (window.SFX) window.SFX.playTap();
                  resetGame();
                });
              }
            );
            step = 4;
            isBusy = false;
          });
        });
      });
    }

    rollBtn.addEventListener('click', () => {
      if (isBusy) return;
      if (window.SFX) window.SFX.playTap();
      if (step === 0) runTurn1();
      else if (step === 1) runTurn2();
      else if (step === 2) runTurn3();
      else if (step === 3) runTurn4();
    });

    function resetGame() {
      clearTimers();
      isBusy = false;
      step = 0;
      nahiPos = 0;
      geroPos = 0;
      nahiMoney = 1500;
      geroMoney = 1500;
      owners = {};
      hasHotel = {};
      PROP_IDS.forEach((id) => {
        owners[id] = 'gero';
        hasHotel[id] = false;
      });
      hideModal();
      die1El.innerHTML = dieSVG(1);
      die2El.innerHTML = dieSVG(1);
      die1El.classList.remove('is-rolling');
      die2El.classList.remove('is-rolling');
      updateMoney();
      updateOwnershipUI();
      updateTokens();
      updateTurnHighlight('nahi');
      statusEl.textContent = '¡Tu turno, Nahi! Tirá los dados 🎲';
      setRollBtn('🎲 Tirar dados', false);
    }

    return {
      mount() {
        mounted = true;
        if (!modalEl.parentNode) {
          document.body.appendChild(modalEl);
        }
        resetGame();
      },
      unmount() {
        mounted = false;
        clearTimers();
        hideModal();
        if (modalEl.parentNode) {
          modalEl.parentNode.removeChild(modalEl);
        }
      }
    };
  }

  window.SCENES = window.SCENES || {};
  window.SCENES[8] = createMonopolyScene;
})();
