// Boot and flow controller for Lumen: title -> play -> pause -> results -> finale (or time-up).
// A single requestAnimationFrame loop advances the clock while a plate is being played; the
// view layer paints whatever the session exposes.

import { PLATES, STORAGE, TIMING, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createSession } from './game.js';
import { getScene } from './scenes/index.js';
import { createView } from './ui.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

function readBest() {
  try {
    const value = Number.parseInt(window.localStorage.getItem(STORAGE.bestScore) ?? '0', 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function writeBest(value) {
  try {
    window.localStorage.setItem(STORAGE.bestScore, String(value));
  } catch {
    // Storage can be off; the best score then lasts for this visit only.
  }
}

function createApp() {
  const audio = createAudio();
  let state = 'title';
  let plateIndex = 0;
  let session = null;
  let results = [];
  let best = readBest();
  let celebrateUntil = 0;
  let celebrateTimer = null;
  let staging = false;
  let reticle = { active: false, panel: 'a', x: VIEW.width / 2, y: VIEW.height / 2 };
  let lastFrame = performance.now();

  const view = createView({
    onStart,
    onPick: handlePick,
    onHint: handleHint,
    onPause,
    onResume,
    onRestart,
    onNext,
    onReplay,
    onRetry,
    onPlayAgain,
    onQuit,
    onToggleSound,
    onPanelPointer: hideReticle,
  });

  function hideReticle() {
    if (!reticle.active) return;
    reticle.active = false;
    view.showReticle(null, 0, 0);
  }

  /** Sum the finished plates so far, optionally including one more result. */
  function summarizeRun(extraIndex = -1, extra = null) {
    const list = results.slice();
    if (extraIndex >= 0) list[extraIndex] = extra;
    let totalScore = 0;
    let totalStars = 0;
    for (const result of list) {
      if (!result) continue;
      totalScore += result.score;
      totalStars += result.stars;
    }
    return { results: list, totalScore, totalStars };
  }

  function boot() {
    view.setSound(audio.isEnabled());
    view.setState('title');
    if (shotName === null) {
      view.showTitle(best);
      state = 'title';
    }
    lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  function startRun() {
    results = [];
    startPlate(0);
  }

  /** Load plate `index` fresh and enter the playing state. */
  function startPlate(index) {
    plateIndex = index;
    const meta = PLATES[index];
    const scene = getScene(meta.id);
    reticle = { active: false, panel: 'a', x: VIEW.width / 2, y: VIEW.height / 2 };
    view.hideOverlay();
    view.hideTitle();
    view.loadPlate(meta, scene);
    session = createSession({
      diffs: scene.diffs,
      duration: meta.duration,
      hints: meta.hints,
      wrongPenalty: meta.wrongPenalty,
      seed: scene.seed,
      label: meta.id,
    });
    state = 'playing';
    view.setState('playing');
    view.update(session);
    lastFrame = performance.now();
    view.announce(`Plate ${meta.numeral}: ${meta.title}. Find ${scene.diffs.length} differences. You have ${meta.duration} seconds and ${meta.hints} hints.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;

    if (state === 'playing' && session) {
      const { tickedSecond } = session.tick(dt);
      view.update(session);
      if (tickedSecond !== null && tickedSecond > 0 && tickedSecond <= 10 && session.state.phase === 'playing') {
        audio.tick();
      }
      if (session.state.phase === 'timeup') handleTimeUp();
    } else if (state === 'celebrating' && session) {
      view.update(session);
      if (now >= celebrateUntil) finishPlate();
    }
  }

  function onStart() {
    audio.unlock();
    audio.start();
    startRun();
  }

  function handlePick(panelKey, x, y) {
    if (state !== 'playing' || !session) return;
    audio.unlock();
    const res = session.click(x, y);

    if (res.type === 'found') {
      if (!staging) audio.found(res.streak);
      view.addFoundMarker(res.diff);
      if (!staging) view.showFoundFx(panelKey, res.diff, res.points, res.streak);
      view.update(session);
      view.announce(res.completed
        ? `Difference found: ${res.diff.name}. That is all of them!`
        : `Difference found: ${res.diff.name}. ${session.remainingCount()} remaining.`);
      if (res.completed) beginCelebration();
    } else if (res.type === 'wrong') {
      if (!staging) {
        audio.wrong();
        view.showWrongFx(panelKey, x, y, res.penaltySeconds, res.pointsLost);
      }
      view.update(session);
      view.announce(`Not a difference. ${res.penaltySeconds} seconds lost. ${session.remainingCount()} remaining.`);
      if (res.timeUp) handleTimeUp();
    } else if (res.type === 'repeat') {
      if (!staging) {
        audio.repeat();
        view.showRepeatFx(panelKey, x, y);
      }
    }
  }

  function handleHint() {
    if (state !== 'playing' || !session) return;
    audio.unlock();
    const res = session.hint();
    if (res.type === 'hint') {
      if (!staging) audio.hint();
      view.update(session);
      view.announce(`Hint: look near ${res.diff.hint}. ${session.state.hintsLeft} hints left.`);
    } else if (res.type === 'empty') {
      if (!staging) audio.empty();
      view.announce('No hints left on this plate.');
    } else if (res.type === 'active') {
      view.announce('A hint is already glowing.');
    }
  }

  function beginCelebration() {
    if (staging) {
      finishPlate();
      return;
    }
    state = 'celebrating';
    view.setState('celebrating');
    celebrateUntil = performance.now() + TIMING.completeDelayMs;
    // A timeout backs up the frame loop in case rendering is throttled (e.g. a background tab).
    clearTimeout(celebrateTimer);
    celebrateTimer = setTimeout(() => {
      if (state === 'celebrating') finishPlate();
    }, TIMING.completeDelayMs + 30);
  }

  /** Record the finished plate and show either the results card or the expedition finale. */
  function finishPlate() {
    if (!session) return;
    clearTimeout(celebrateTimer);
    const meta = PLATES[plateIndex];
    const summary = session.summary();
    const result = {
      score: summary.score,
      stars: summary.stars,
      remaining: summary.remaining,
      mistakes: summary.mistakes,
      pointsLost: summary.pointsLost,
      hintsUsed: summary.hintsUsed,
      bestStreak: summary.bestStreak,
      timeBonus: summary.timeBonus,
      perfectBonus: summary.perfectBonus,
    };
    results[plateIndex] = result;
    const totals = summarizeRun();

    if (plateIndex === PLATES.length - 1) {
      state = 'finale';
      view.setState('finale');
      if (!staging) audio.finale();
      if (totals.totalScore > best) {
        best = totals.totalScore;
        writeBest(best);
      }
      view.showFinale(totals);
      view.announce(`Expedition complete. ${totals.totalScore} points across ${PLATES.length} plates.`);
    } else {
      state = 'results';
      view.setState('results');
      if (!staging) audio.levelComplete();
      view.showResults(meta, result);
      view.announce(`Plate cleared: ${meta.title}. Score ${result.score}.`);
    }
  }

  function handleTimeUp() {
    if (!session || state !== 'playing') return;
    state = 'timeup';
    view.setState('timeup');
    if (!staging) audio.timeUp();
    view.update(session);
    view.showTimeUp(PLATES[plateIndex], session.summary());
    view.announce("Time's up. The plate got away this time.");
  }

  function onPause() {
    if (state === 'playing') {
      state = 'paused';
      view.setState('paused');
      view.showPause(PLATES[plateIndex]);
      audio.uiClick();
      view.announce('Paused.');
    } else if (state === 'paused') {
      onResume();
    }
  }

  function onResume() {
    if (state !== 'paused') return;
    state = 'playing';
    view.setState('playing');
    view.hideOverlay();
    lastFrame = performance.now();
    audio.uiClick();
    view.announce('Resumed.');
  }

  function onRestart() {
    if (state !== 'paused' && state !== 'timeup') return;
    audio.uiClick();
    results[plateIndex] = undefined;
    startPlate(plateIndex);
  }

  function onNext() {
    if (state !== 'results') return;
    if (plateIndex + 1 >= PLATES.length) return;
    audio.uiClick();
    startPlate(plateIndex + 1);
  }

  function onReplay() {
    if (state !== 'results') return;
    audio.uiClick();
    results[plateIndex] = undefined;
    startPlate(plateIndex);
  }

  function onRetry() {
    if (state !== 'timeup') return;
    audio.uiClick();
    results[plateIndex] = undefined;
    startPlate(plateIndex);
  }

  function onPlayAgain() {
    if (state !== 'finale') return;
    audio.uiClick();
    audio.start();
    startRun();
  }

  function onQuit() {
    audio.uiClick();
    if (state === 'paused' && session) session.abort();
    state = 'title';
    view.setState('title');
    view.hideOverlay();
    view.showTitle(best);
    view.announce('Back at the title screen.');
  }

  function onToggleSound() {
    audio.unlock();
    const on = audio.toggle();
    view.setSound(on);
    view.announce(on ? 'Sound on.' : 'Sound off.');
  }

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      event.preventDefault();
      onToggleSound();
      return;
    }
    if (state === 'playing' || state === 'paused') {
      if (key === 'h') {
        event.preventDefault();
        if (state === 'playing') handleHint();
        return;
      }
      if (key === 'p' || key === 'escape') {
        event.preventDefault();
        onPause();
        return;
      }
    }
    if (state === 'playing' && (key === 'arrowup' || key === 'arrowdown' || key === 'arrowleft' || key === 'arrowright')) {
      event.preventDefault();
      if (!reticle.active) {
        reticle.active = true;
        reticle.panel = 'a';
        reticle.x = VIEW.width / 2;
        reticle.y = VIEW.height / 2;
      }
      const step = event.shiftKey ? 8 : 22;
      if (key === 'arrowleft') reticle.x = Math.max(0, reticle.x - step);
      if (key === 'arrowright') reticle.x = Math.min(VIEW.width, reticle.x + step);
      if (key === 'arrowup') reticle.y = Math.max(0, reticle.y - step);
      if (key === 'arrowdown') reticle.y = Math.min(VIEW.height, reticle.y + step);
      view.showReticle(reticle.panel, reticle.x, reticle.y);
      return;
    }
    if (state === 'playing' && reticle.active && key === 'tab') {
      event.preventDefault();
      reticle.panel = reticle.panel === 'a' ? 'b' : 'a';
      view.showReticle(reticle.panel, reticle.x, reticle.y);
      view.announce(`Aiming on Plate ${reticle.panel.toUpperCase()}. Press Enter to check, Tab to switch plates.`);
      return;
    }
    if (state === 'playing' && reticle.active && (key === 'enter' || key === ' ')) {
      event.preventDefault();
      handlePick(reticle.panel, reticle.x, reticle.y);
      return;
    }
    if (state === 'title' && (key === 'enter' || key === ' ') && (document.activeElement === document.body || document.activeElement === null)) {
      event.preventDefault();
      onStart();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') onPause();
  });

  const app = {
    boot,
    view,
    audio,
    startRun,
    startPlate,
    handlePick,
    handleHint,
    handleTimeUp,
    finishPlate,
    onPause,
    onResume,
    onQuit,
    onToggleSound,
    setStaging(value) { staging = Boolean(value); },
    halt() { state = 'staged'; },
    get state() { return state; },
    get plateIndex() { return plateIndex; },
    get session() { return session; },
    get results() { return results; },
  };
  return app;
}

const app = createApp();
if (shotName !== null) {
  app.boot();
  stageShot(shotName, app);
} else {
  app.boot();
}
