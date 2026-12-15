// One plate session: the clock, the diff hunt, hints, wrong-click penalties and the score.
// Pure logic with no DOM access, so every rule is easy to read and verify.

import { MIN_HIT_RADIUS, SCORING, TIMING, VIEW, starsFor } from './config.js';
import { mulberry32, shuffled } from './random.js';

/**
 * Check a plate's diff table before a session starts: every hit circle must sit inside the
 * viewBox and no two circles may overlap (with breathing room), so every difference is
 * reachable and unambiguous.
 */
export function validateDiffs(diffs, label = 'plate') {
  const problems = [];
  for (const diff of diffs) {
    if (!(diff.r >= MIN_HIT_RADIUS)) problems.push(`${label}:${diff.id} radius ${diff.r} < ${MIN_HIT_RADIUS}`);
    if (diff.cx - diff.r < 0 || diff.cx + diff.r > VIEW.width || diff.cy - diff.r < 0 || diff.cy + diff.r > VIEW.height) {
      problems.push(`${label}:${diff.id} hit circle leaves the ${VIEW.width}x${VIEW.height} viewBox`);
    }
  }
  for (let i = 0; i < diffs.length; i += 1) {
    for (let j = i + 1; j < diffs.length; j += 1) {
      const a = diffs[i];
      const b = diffs[j];
      const gap = Math.hypot(a.cx - b.cx, a.cy - b.cy) - a.r - b.r;
      if (gap < 12) problems.push(`${label}:${a.id} and ${b.id} are only ${gap.toFixed(1)} apart`);
    }
  }
  return problems;
}

/**
 * Create a live session for one plate.
 * plate: { diffs, duration, hints, wrongPenalty, seed }
 */
export function createSession({ diffs, duration, hints, wrongPenalty, seed = 1, label = 'plate' }) {
  const problems = validateDiffs(diffs, label);
  if (problems.length > 0) console.warn(`Lumen diff validation: ${problems.join(' | ')}`);

  const hintOrder = shuffled(
    mulberry32(seed * 7919 + diffs.length),
    diffs.map((diff) => diff.id),
  );

  const state = {
    phase: 'playing', // 'playing' | 'complete' | 'timeup'
    remaining: duration,
    duration,
    elapsed: 0,
    found: new Map(), // diff id -> { order, points, at }
    byId: new Map(diffs.map((diff) => [diff.id, diff])),
    hintsLeft: hints,
    hintsUsed: 0,
    hintId: null,
    hintRemaining: 0,
    mistakes: 0,
    pointsLost: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    lastTickSecond: Math.ceil(duration),
    timeBonus: 0,
    perfectBonus: 0,
  };

  const foundCount = () => state.found.size;
  const remainingCount = () => diffs.length - state.found.size;
  const isDone = () => state.phase !== 'playing';

  function stopHint() {
    state.hintId = null;
    state.hintRemaining = 0;
  }

  /** Resolve a click at canonical viewBox coordinates. Either panel may be clicked. */
  function click(x, y) {
    if (state.phase !== 'playing') return { type: 'ignored' };

    let match = null;
    let matchDist = Infinity;
    for (const diff of diffs) {
      if (state.found.has(diff.id)) continue;
      const dist = Math.hypot(x - diff.cx, y - diff.cy);
      if (dist <= diff.r && dist < matchDist) {
        match = diff;
        matchDist = dist;
      }
    }

    if (match !== null) {
      const order = state.found.size + 1;
      const streakBonus = Math.min(SCORING.maxStreakBonus, state.streak * SCORING.streakStep);
      const points = SCORING.perDiff + streakBonus;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.score += points;
      state.found.set(match.id, { order, points, at: state.elapsed });
      if (state.hintId === match.id) stopHint();

      const completed = state.found.size === diffs.length;
      if (completed) {
        state.timeBonus = Math.ceil(state.remaining) * SCORING.timeBonusPerSecond;
        state.perfectBonus = state.mistakes === 0 && state.hintsUsed === 0 ? SCORING.perfectBonus : 0;
        state.score += state.timeBonus + state.perfectBonus;
        state.phase = 'complete';
        stopHint();
      }
      return { type: 'found', diff: match, points, order, streak: state.streak, completed };
    }

    for (const diff of diffs) {
      if (state.found.has(diff.id) && Math.hypot(x - diff.cx, y - diff.cy) <= diff.r) {
        return { type: 'repeat', diff };
      }
    }

    state.mistakes += 1;
    state.streak = 0;
    const pointsLost = Math.min(state.score, SCORING.wrongPoints);
    state.pointsLost += pointsLost;
    state.score -= pointsLost;
    state.remaining = Math.max(0, state.remaining - wrongPenalty);
    const timeUp = state.remaining <= 0;
    if (timeUp) {
      state.phase = 'timeup';
      stopHint();
    }
    return { type: 'wrong', penaltySeconds: wrongPenalty, pointsLost, timeUp };
  }

  /** Spend one hint: reveals the next unfound diff in the plate's seeded order for a moment. */
  function hint() {
    if (state.phase !== 'playing') return { type: 'ignored' };
    if (state.hintId !== null) return { type: 'active', diff: state.byId.get(state.hintId) };
    if (state.hintsLeft <= 0) return { type: 'empty' };
    const next = hintOrder.find((id) => !state.found.has(id));
    if (next === undefined) return { type: 'none' };
    state.hintsLeft -= 1;
    state.hintsUsed += 1;
    state.score = Math.max(0, state.score - SCORING.hintCost);
    state.hintId = next;
    state.hintRemaining = TIMING.hintSeconds;
    return { type: 'hint', diff: state.byId.get(next) };
  }

  /** Advance the clock by dt seconds. Returns the whole second just entered, when it changed. */
  function tick(dt) {
    if (state.phase !== 'playing') return { tickedSecond: null };
    state.elapsed += dt;
    state.remaining = Math.max(0, state.remaining - dt);

    const second = Math.ceil(state.remaining);
    let tickedSecond = null;
    if (second !== state.lastTickSecond) {
      state.lastTickSecond = second;
      tickedSecond = second;
    }

    if (state.hintId !== null) {
      state.hintRemaining -= dt;
      if (state.hintRemaining <= 0) stopHint();
    }

    if (state.remaining <= 0) {
      state.phase = 'timeup';
      stopHint();
    }
    return { tickedSecond };
  }

  /** Freeze the session (pause / quit); the clock stops because main stops ticking it. */
  function abort() {
    if (state.phase === 'playing') {
      state.phase = 'aborted';
      stopHint();
    }
  }

  /** Result snapshot used by the results card and the final summary. */
  function summary() {
    const stars = state.phase === 'complete' ? starsFor(state) : 0;
    return {
      phase: state.phase,
      score: state.score,
      stars,
      found: state.found.size,
      total: diffs.length,
      remaining: state.remaining,
      elapsed: state.elapsed,
      mistakes: state.mistakes,
      pointsLost: state.pointsLost,
      hintsUsed: state.hintsUsed,
      hintsLeft: state.hintsLeft,
      bestStreak: state.bestStreak,
      timeBonus: state.timeBonus,
      perfectBonus: state.perfectBonus,
      completed: state.phase === 'complete',
    };
  }

  return { state, diffs, click, hint, tick, abort, summary, foundCount, remainingCount, isDone };
}
