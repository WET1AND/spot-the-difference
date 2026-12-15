// The view layer: builds the two SVG plates, draws marker/hint/feedback layers, updates the
// HUD and renders the title, pause, results, time-up and finale cards. No game rules live here.

import { PLATES, SCORING, TIMING, VIEW, formatClock, formatScore, rankTitle } from './config.js';
import { getScene } from './scenes/index.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

const EMBLEMS = {
  lantern: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v4.5"/><rect x="7" y="6.5" width="10" height="12" rx="4"/><path d="M9 6.5h6M9 18.5h6M12 18.5V22"/><path d="M9.5 11.5h5M9.5 14.5h5"/></svg>`,
  leaf: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19c0-8 5-13 14-14 0 9-4 14-12 14"/><path d="M5 19c2-4 5-7 9-9"/><path d="M4 21h3"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/><circle cx="12" cy="12" r="7"/></svg>`,
};

const STAR_PATH = 'M12 2.6 l2.8 5.9 6.5 0.9 -4.7 4.6 1.1 6.5 -5.7 -3 -5.7 3 1.1 -6.5 -4.7 -4.6 6.5 -0.9 Z';

/** Build the three plate preview cards on the title screen. */
function titlePlatesMarkup() {
  return PLATES.map((meta) => {
    const count = getScene(meta.id).diffs.length;
    const dots = '●'.repeat(meta.difficulty) + '○'.repeat(Math.max(0, 3 - meta.difficulty));
    return `<article class="plate-card">
      <span class="plate-emblem">${EMBLEMS[meta.emblem] ?? ''}</span>
      <div class="plate-card-body">
        <span class="plate-card-kicker">Plate ${meta.numeral}</span>
        <span class="plate-card-title">${meta.title}</span>
        <span class="plate-card-blurb">${meta.blurb}</span>
        <span class="plate-card-meta"><span>${count} differences</span><span>${meta.duration}s</span><span>${meta.hints} hints</span><span class="dots" aria-label="Difficulty ${meta.difficulty} of 3">${dots}</span></span>
      </div>
    </article>`;
  }).join('');
}

/** Marker drawn on both panels at a found difference. */
function markerMarkup(diff) {
  const r = diff.r - 2;
  const bx = (r * 0.72).toFixed(1);
  const by = (-r * 0.72).toFixed(1);
  return `<g class="marker" transform="translate(${diff.cx} ${diff.cy})">
    <circle class="marker-fill" r="${r}"/>
    <circle class="marker-halo" r="${r}"/>
    <circle class="marker-ring" r="${r}" pathLength="100"/>
    <circle class="marker-inner" r="${Math.max(12, r - 15)}"/>
    <g transform="translate(${bx} ${by})"><g class="marker-badge">
      <circle class="badge-disc" r="13"/>
      <path class="badge-check" d="M -5.2 0.6 L -1.4 4.6 L 5.8 -4.4"/>
    </g></g>
  </g>`;
}

/** Hint halo drawn on both panels around one unfound difference. */
function hintMarkup(diff) {
  const above = diff.cy - (diff.r + 36) >= 14;
  const labelY = above ? -(diff.r + 36) : diff.r + 36;
  return `<g class="hint" transform="translate(${diff.cx} ${diff.cy})">
    <circle class="hint-glow" r="${diff.r + 22}"/>
    <circle class="hint-ring" r="${diff.r + 4}" pathLength="100"/>
    <circle class="hint-ring second" r="${diff.r + 14}" pathLength="100"/>
    <g class="hint-label" transform="translate(0 ${labelY})">
      <rect x="-31" y="-12" width="62" height="22" rx="11"/>
      <text x="0" y="4" text-anchor="middle">HINT</text>
    </g>
  </g>`;
}

/** Twelve small sparks radiating from a found difference. */
function sparkMarkup(cx, cy) {
  const colors = ['#ffd166', '#ff6b57', '#fff6e0', '#7fe3ff', '#ffb347'];
  const out = [];
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2 + (i % 2) * 0.22;
    const dist = 48 + (i % 3) * 14;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const radius = 2.6 + (i % 3) * 1.1;
    out.push(`<circle class="spark" cx="${cx}" cy="${cy}" r="${radius}" fill="${colors[i % colors.length]}" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;--delay:${(i % 3) * 0.02}s"/>`);
  }
  return out.join('');
}

function starSvg(filled, index) {
  const cls = filled ? 'star is-pop' : 'star is-empty';
  const style = filled ? ` style="animation-delay:${(0.08 + index * 0.13).toFixed(2)}s"` : '';
  return `<svg class="${cls}"${style} viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}" fill="currentColor"/></svg>`;
}

function starsRow(stars, label) {
  const icons = [0, 1, 2].map((i) => starSvg(i < stars, i)).join('');
  return `<div class="stars-row" aria-label="${stars} of 3 stars">${icons}<span class="stars-label">${label}</span></div>`;
}

/**
 * Create the view. `handlers` receives every user intent:
 * onStart, onPick, onHint, onPause, onResume, onRestart, onNext, onReplay, onRetry,
 * onPlayAgain, onQuit, onToggleSound.
 */
export function createView(handlers) {
  const $ = (id) => document.getElementById(id);
  const dom = {
    app: $('app'),
    titleScreen: $('titleScreen'),
    titlePlates: $('titlePlates'),
    startBtn: $('startBtn'),
    bestLine: $('bestLine'),
    bestScore: $('bestScore'),
    plateKicker: $('plateKicker'),
    plateTitle: $('plateTitle'),
    timer: $('timer'),
    timerText: $('timerText'),
    timerFill: $('timerFill'),
    counter: $('counter'),
    remainCount: $('remainCount'),
    foundCount: $('foundCount'),
    totalCount: $('totalCount'),
    pips: $('pips'),
    hintBtn: $('hintBtn'),
    hintCount: $('hintCount'),
    soundBtn: $('soundBtn'),
    pauseBtn: $('pauseBtn'),
    panelA: $('panelA'),
    panelB: $('panelB'),
    overlay: $('overlay'),
    overlayCard: $('overlayCard'),
    live: $('live'),
  };

  dom.titlePlates.innerHTML = titlePlatesMarkup();

  const panels = { a: null, b: null };
  let sceneDiffs = [];
  let currentHintId = null;
  let fxSeq = 0;
  const timers = new Set();

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  }

  /** Build one panel: the generated scene plus empty marker, hint and fx layers on top. */
  function buildPanel(container, key, scene, meta) {
    const changed = key === 'b' ? new Set(scene.diffs.map((diff) => diff.id)) : new Set();
    // Everything is plain inline SVG markup; no namespace constants or external references.
    container.innerHTML = `<svg class="scene" viewBox="0 0 ${VIEW.width} ${VIEW.height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${meta.title}, Plate ${key.toUpperCase()}">${scene.renderScene(key, changed)}<g class="layer-markers" pointer-events="none"></g><g class="layer-hint" pointer-events="none"></g><g class="layer-reticle" pointer-events="none"></g><g class="layer-fx" pointer-events="none"></g></svg>`;
    const svg = container.querySelector('svg.scene');

    const layers = {
      svg,
      markers: svg.querySelector('.layer-markers'),
      hint: svg.querySelector('.layer-hint'),
      reticle: svg.querySelector('.layer-reticle'),
      fx: svg.querySelector('.layer-fx'),
    };

    // Canonical viewBox hit-testing: convert the pointer once with the SVG's own screen matrix.
    svg.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.preventDefault();
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
      handlers.onPanelPointer?.(key);
      handlers.onPick(key, point.x, point.y);
    });

    return layers;
  }

  function syncHint(diff) {
    const id = diff ? diff.id : null;
    if (id === currentHintId) return;
    currentHintId = id;
    const markup = diff ? hintMarkup(diff) : '';
    if (panels.a) panels.a.hint.innerHTML = markup;
    if (panels.b) panels.b.hint.innerHTML = markup;
  }

  function announce(message) {
    dom.live.textContent = message;
  }

  function openOverlay(markup, focusSelector) {
    dom.overlayCard.innerHTML = markup;
    dom.overlay.hidden = false;
    const target = dom.overlayCard.querySelector(focusSelector) ?? dom.overlayCard.querySelector('button');
    target?.focus({ preventScroll: true });
  }

  function hideOverlay() {
    dom.overlay.hidden = true;
    dom.overlayCard.innerHTML = '';
  }

  // Global delegation for every button that carries data-action.
  const ACTIONS = {
    start: () => handlers.onStart(),
    hint: () => handlers.onHint(),
    sound: () => handlers.onToggleSound(),
    pause: () => handlers.onPause(),
    resume: () => handlers.onResume(),
    restart: () => handlers.onRestart(),
    quit: () => handlers.onQuit(),
    next: () => handlers.onNext(),
    replay: () => handlers.onReplay(),
    retry: () => handlers.onRetry(),
    playagain: () => handlers.onPlayAgain(),
  };
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('[data-action]') : null;
    if (!(target instanceof HTMLButtonElement) || target.disabled) return;
    const action = ACTIONS[target.dataset.action];
    if (action) action();
  });

  const view = {
    announce,
    showTitle(bestScore) {
      if (bestScore > 0) {
        dom.bestLine.hidden = false;
        dom.bestScore.textContent = formatScore(bestScore);
      } else {
        dom.bestLine.hidden = true;
      }
      dom.titleScreen.hidden = false;
      dom.overlay.hidden = true;
      dom.app.dataset.state = 'title';
    },
    hideTitle() {
      dom.titleScreen.hidden = true;
    },
    setState(state) {
      dom.app.dataset.state = state;
    },
    /** Load a plate's scene into both panels and reset all transient layers. */
    loadPlate(meta, scene) {
      sceneDiffs = scene.diffs;
      currentHintId = null;
      dom.plateKicker.textContent = `Plate ${meta.numeral} of ${ROMAN[PLATES.length - 1] ?? 'III'}`;
      dom.plateTitle.textContent = meta.title;
      panels.a = buildPanel(dom.panelA, 'a', scene, meta);
      panels.b = buildPanel(dom.panelB, 'b', scene, meta);
      dom.pips.innerHTML = sceneDiffs.map(() => '<span class="pip"></span>').join('');
      dom.totalCount.textContent = String(sceneDiffs.length);
      dom.foundCount.textContent = '0';
      dom.remainCount.textContent = String(sceneDiffs.length);
      dom.counter.classList.remove('is-zero');
      dom.timerText.textContent = formatClock(meta.duration);
      dom.timerFill.style.width = '100%';
      dom.timer.classList.remove('low', 'critical');
      dom.hintBtn.disabled = false;
      dom.hintBtn.classList.remove('is-active');
      dom.hintCount.textContent = String(meta.hints);
    },
    /** Refresh the HUD, pips and hint layer from a live session. */
    update(session) {
      const state = session.state;
      dom.timerText.textContent = formatClock(state.remaining);
      const ratio = Math.max(0, Math.min(1, state.remaining / state.duration));
      dom.timerFill.style.width = `${(ratio * 100).toFixed(1)}%`;
      const critical = state.phase === 'playing' && state.remaining <= TIMING.criticalTime;
      const low = state.phase === 'playing' && state.remaining <= TIMING.lowTime;
      dom.timer.classList.toggle('critical', critical);
      dom.timer.classList.toggle('low', low && !critical);

      const found = session.foundCount();
      const total = session.diffs.length;
      const remain = total - found;
      dom.foundCount.textContent = String(found);
      dom.remainCount.textContent = String(remain);
      dom.counter.classList.toggle('is-zero', remain === 0);
      const pips = dom.pips.children;
      for (let i = 0; i < pips.length; i += 1) pips[i].classList.toggle('is-found', i < found);

      dom.hintBtn.disabled = state.phase !== 'playing' || state.hintsLeft <= 0 || state.hintId !== null;
      dom.hintBtn.classList.toggle('is-active', state.hintId !== null);
      dom.hintCount.textContent = String(state.hintsLeft);
      dom.hintBtn.setAttribute('aria-label', state.hintsLeft > 0 ? `Use a hint, ${state.hintsLeft} left` : 'No hints left');

      const hinted = state.hintId ? session.diffs.find((diff) => diff.id === state.hintId) : null;
      syncHint(hinted ?? null);
    },
    /** Show the keyboard aiming reticle on one panel, or hide it when panelKey is null. */
    showReticle(panelKey, x, y) {
      const markup = panelKey === null
        ? ''
        : `<g class="reticle" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
            <circle class="reticle-ring" r="22"/>
            <path class="reticle-cross" d="M -32 0 H -10 M 10 0 H 32 M 0 -32 V -10 M 0 10 V 32"/>
            <circle class="reticle-dot" r="3.2"/>
          </g>`;
      if (panels.a) panels.a.reticle.innerHTML = panelKey === 'a' ? markup : '';
      if (panels.b) panels.b.reticle.innerHTML = panelKey === 'b' ? markup : '';
    },
    /** Pop a found marker onto both panels. */
    addFoundMarker(diff) {
      const markup = markerMarkup(diff);
      panels.a?.markers.insertAdjacentHTML('beforeend', markup);
      panels.b?.markers.insertAdjacentHTML('beforeend', markup);
    },
    /** Restore a whole set of markers at once (used by screenshot staging and tests). */
    setMarkers(diffs) {
      const markup = diffs.map(markerMarkup).join('');
      if (panels.a) panels.a.markers.innerHTML = markup;
      if (panels.b) panels.b.markers.innerHTML = markup;
    },
    showFoundFx(panelKey, diff, points, streak) {
      const layer = panels[panelKey]?.fx;
      if (!layer) return;
      const id = `fx-${(fxSeq += 1)}`;
      const sub = streak >= 2
        ? `<text class="float-sub" x="${diff.cx}" y="${diff.cy + 16}" text-anchor="middle">streak ×${streak}</text>`
        : '';
      layer.insertAdjacentHTML(
        'beforeend',
        `<g class="fx-burst" data-fx="${id}">${sparkMarkup(diff.cx, diff.cy)}<text class="float-score" x="${diff.cx}" y="${diff.cy - 16}" text-anchor="middle">+${points}</text>${sub}</g>`,
      );
      later(() => layer.querySelector(`[data-fx="${id}"]`)?.remove(), 1150);
    },
    showWrongFx(panelKey, x, y, penaltySeconds, pointsLost) {
      const id = `fx-${(fxSeq += 1)}`;
      const sub = pointsLost > 0
        ? `<text class="float-wrong-sub" y="-32" text-anchor="middle">−${pointsLost} pts</text>`
        : '';
      for (const key of ['a', 'b']) {
        const layer = panels[key]?.fx;
        if (!layer) continue;
        layer.insertAdjacentHTML(
          'beforeend',
          `<g class="fx-wrong" data-fx="${id}" transform="translate(${x} ${y})">
            <circle class="wrong-ring" r="28"/>
            <path class="wrong-cross" d="M -11 -11 L 11 11 M 11 -11 L -11 11"/>
            <text class="float-wrong" y="-58" text-anchor="middle">−${penaltySeconds}s</text>${sub}
          </g>`,
        );
        later(() => layer.querySelector(`[data-fx="${id}"]`)?.remove(), 950);
      }
      view.shakePanel(panelKey);
    },
    showRepeatFx(panelKey, x, y) {
      const layer = panels[panelKey]?.fx;
      if (!layer) return;
      const id = `fx-${(fxSeq += 1)}`;
      layer.insertAdjacentHTML(
        'beforeend',
        `<g data-fx="${id}"><text class="float-note" x="${x}" y="${y - 30}" text-anchor="middle">already found</text></g>`,
      );
      later(() => layer.querySelector(`[data-fx="${id}"]`)?.remove(), 850);
    },
    shakePanel(panelKey) {
      const panel = panelKey === 'a' ? dom.panelA : dom.panelB;
      panel.classList.remove('shake');
      void panel.offsetWidth;
      panel.classList.add('shake');
      later(() => panel.classList.remove('shake'), 420);
    },
    setSound(on) {
      dom.soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    },
    hideOverlay,
    showPause(meta) {
      openOverlay(
        `<div class="overlay-kicker">Paused</div>
        <h2 class="overlay-title" id="overlayTitle">${meta.title}</h2>
        <p class="overlay-note">The clock is stopped and the plates are waiting. Take a breath, then pick up the hunt.</p>
        <div class="overlay-actions">
          <button class="btn btn-primary" type="button" data-action="resume">Resume the Hunt</button>
          <button class="btn btn-ghost-dark" type="button" data-action="restart">Restart Plate</button>
          <button class="btn btn-ghost-dark" type="button" data-action="quit">Quit to Title</button>
        </div>`,
        '[data-action="resume"]',
      );
    },
    showResults(meta, result) {
      const starNote = result.stars === 3 ? 'Flawless' : result.stars === 2 ? 'A steady eye' : 'Plate cleared';
      const flavour = result.perfectBonus > 0
        ? `No wrong clicks, no hints — a perfect read of ${meta.title}.`
        : result.stars === 2
          ? 'One more clean sweep and the next plate will be yours to brag about.'
          : 'Every difference is found. The next plate hides them a little deeper.';
      openOverlay(
        `<div class="overlay-kicker">Plate ${meta.numeral} cleared</div>
        <h2 class="overlay-title" id="overlayTitle">${meta.title}</h2>
        ${starsRow(result.stars, starNote)}
        <div class="score-hero"><span class="score-value">${formatScore(result.score)}</span><span class="score-label">plate score</span></div>
        <div class="stat-grid">
          <div class="stat"><span class="stat-label">Time left</span><span class="stat-value">${Math.ceil(result.remaining)}s <small>+${formatScore(result.timeBonus)}</small></span></div>
          <div class="stat"><span class="stat-label">Mistakes</span><span class="stat-value">${result.mistakes}${result.pointsLost > 0 ? ` <small>−${result.pointsLost}</small>` : ''}</span></div>
          <div class="stat"><span class="stat-label">Hints used</span><span class="stat-value">${result.hintsUsed}${result.hintsUsed > 0 ? ` <small>−${result.hintsUsed * SCORING.hintCost}</small>` : ''}</span></div>
          <div class="stat"><span class="stat-label">Best streak</span><span class="stat-value">×${result.bestStreak}</span></div>
        </div>
        ${result.perfectBonus > 0 ? `<p class="perfect-note">Perfect eye bonus +${result.perfectBonus}</p>` : ''}
        <p class="overlay-note">${flavour}</p>
        <div class="overlay-actions">
          <button class="btn btn-primary" type="button" data-action="next">Next Plate <span aria-hidden="true">→</span></button>
          <button class="btn btn-ghost-dark" type="button" data-action="replay">Replay Plate</button>
        </div>`,
        '[data-action="next"]',
      );
    },
    showTimeUp(meta, summary) {
      openOverlay(
        `<div class="overlay-kicker">Out of time</div>
        <h2 class="overlay-title" id="overlayTitle">The lanterns dim…</h2>
        <p class="overlay-note">You spotted <strong>${summary.found}</strong> of <strong>${summary.total}</strong> differences on ${meta.title}. The rest slipped back into the shadows.</p>
        <div class="stat-grid">
          <div class="stat"><span class="stat-label">Found</span><span class="stat-value">${summary.found}/${summary.total}</span></div>
          <div class="stat"><span class="stat-label">Mistakes</span><span class="stat-value">${summary.mistakes}</span></div>
          <div class="stat"><span class="stat-label">Hints used</span><span class="stat-value">${summary.hintsUsed}</span></div>
          <div class="stat"><span class="stat-label">Score so far</span><span class="stat-value">${formatScore(summary.score)}</span></div>
        </div>
        <div class="overlay-actions">
          <button class="btn btn-primary" type="button" data-action="retry">Try This Plate Again</button>
          <button class="btn btn-ghost-dark" type="button" data-action="quit">Back to Title</button>
        </div>`,
        '[data-action="retry"]',
      );
    },
    showFinale(run) {
      const title = rankTitle(run.totalStars, PLATES.length);
      const rows = PLATES.map((meta, index) => {
        const result = run.results[index];
        if (!result) return '';
        const stars = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
        return `<div class="plate-summary-row">
          <span class="plate-summary-num">${meta.numeral}</span>
          <span class="plate-summary-name">${meta.title}</span>
          <span class="plate-summary-stars" aria-label="${result.stars} of 3 stars">${stars}</span>
          <span class="plate-summary-score">${formatScore(result.score)}</span>
        </div>`;
      }).join('');
      const note = run.totalStars >= PLATES.length * 3
        ? 'Three flawless plates. The atlas has never been read so cleanly.'
        : 'Three plates, every difference accounted for. The atlas closes with your name in the margin.';
      openOverlay(
        `<div class="overlay-kicker">Expedition complete</div>
        <h2 class="overlay-title" id="overlayTitle">${title}</h2>
        ${starsRow(Math.round(run.totalStars / PLATES.length), `${run.totalStars} of ${PLATES.length * 3} stars`)}
        <div class="score-hero"><span class="score-value">${formatScore(run.totalScore)}</span><span class="score-label">expedition score</span></div>
        <div class="plate-summary">${rows}</div>
        <p class="overlay-note">${note}</p>
        <div class="overlay-actions">
          <button class="btn btn-primary" type="button" data-action="playagain">Play Again</button>
          <button class="btn btn-ghost-dark" type="button" data-action="quit">Back to Title</button>
        </div>`,
        '[data-action="playagain"]',
      );
    },
  };

  return view;
}
