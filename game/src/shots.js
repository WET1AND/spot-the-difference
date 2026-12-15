// Deterministic screenshot scenes reached with ?shot=cover|glasshouse|observatory|results.
// Each scene drives the real game objects (real sessions, real markers, real results card),
// freezes the clock and sets window.__shotReady when two animation frames have settled.

import { PLATES } from './config.js';
import { getScene } from './scenes/index.js';

/** Find the diff record with the given id in a scene. */
function diffOf(scene, id) {
  const diff = scene.diffs.find((item) => item.id === id);
  if (!diff) throw new Error(`shot: unknown diff ${id}`);
  return diff;
}

/** Click a list of diffs on a chosen panel using the normal pick path (staging mode). */
function clickDiffs(app, scene, ids, panelKey = 'a') {
  for (const id of ids) {
    const diff = diffOf(scene, id);
    app.handlePick(panelKey, diff.cx, diff.cy);
  }
}

/** Wait for fonts and two rendered frames, then flag the page as ready to capture. */
async function settle() {
  try {
    await document.fonts.ready;
  } catch {
    // Font loading status is best-effort only.
  }
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  window.__shotReady = true;
}

/**
 * Stage one named scene. `app` is the controller returned by main.js; staging mode suppresses
 * sound and transient click effects so the frame is reproducible.
 */
export function stageShot(name, app) {
  document.documentElement.classList.add('shot');
  app.setStaging(true);

  if (name === 'title') {
    app.view.showTitle(0);
    app.halt();
    settle();
    return;
  }

  if (name === 'cover') {
    // Plate I mid-hunt: three markers on, three still to find, comfortable clock.
    app.startPlate(0);
    const scene = getScene(PLATES[0].id);
    clickDiffs(app, scene, ['lantern-glow', 'moon-star', 'quay-cat']);
    const session = app.session;
    session.state.remaining = 62.4;
    session.state.lastTickSecond = Math.ceil(session.state.remaining);
    app.view.update(session);
    app.halt();
    settle();
    return;
  }

  if (name === 'glasshouse') {
    // Plate II mid-hunt: three of eight found, one hint used.
    app.startPlate(1);
    const scene = getScene(PLATES[1].id);
    const session = app.session;
    session.state.hintsUsed = 1;
    session.state.hintsLeft = PLATES[1].hints - 1;
    clickDiffs(app, scene, ['rose-pane', 'cactus-flower', 'watering-can']);
    session.state.remaining = 47.2;
    session.state.lastTickSecond = Math.ceil(session.state.remaining);
    app.view.update(session);
    app.halt();
    settle();
    return;
  }

  if (name === 'observatory') {
    // Plate III under pressure: five of ten found, red clock, two mistakes already paid for.
    app.startPlate(2);
    const scene = getScene(PLATES[2].id);
    const session = app.session;
    session.state.mistakes = 2;
    session.state.hintsUsed = 1;
    session.state.hintsLeft = PLATES[2].hints - 1;
    clickDiffs(app, scene, ['constellation-star', 'telescope-lens', 'book-spine', 'moon-crescent', 'small-gear']);
    session.state.remaining = 7.2;
    session.state.lastTickSecond = Math.ceil(session.state.remaining);
    app.view.update(session);
    app.halt();
    settle();
    return;
  }

  if (name === 'results') {
    // Plate II cleared: all eight markers on, real results card with stars and score breakdown.
    app.startPlate(1);
    const scene = getScene(PLATES[1].id);
    const session = app.session;
    session.state.mistakes = 1;
    session.state.pointsLost = 20;
    session.state.hintsUsed = 1;
    session.state.hintsLeft = PLATES[1].hints - 1;
    session.state.remaining = 24.6;
    session.state.lastTickSecond = Math.ceil(session.state.remaining);
    clickDiffs(app, scene, scene.diffs.map((diff) => diff.id));
    app.halt();
    settle();
    return;
  }

  // Unknown shot names fall back to the title screen.
  app.view.showTitle(0);
  app.halt();
  settle();
}
