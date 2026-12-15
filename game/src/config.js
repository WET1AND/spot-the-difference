// Every tuning number in one place: plate metadata, timers, hint budgets, scoring and the
// canonical scene size shared by all three plates.

/** Canonical viewBox of every plate panel (4:3, scales cleanly to any screen). */
export const VIEW = { width: 1000, height: 750 };

/** Minimum canonical hit radius for a difference, so every difference is comfortably clickable. */
export const MIN_HIT_RADIUS = 36;

/** Plate running order. Art and difference locations live in ./scenes/<id>.js. */
export const PLATES = [
  {
    id: 'harbor',
    numeral: 'I',
    title: 'Harbor of Lanterns',
    blurb: 'Dusk settles over the old quay. Six details drifted in the evening tide.',
    duration: 90,
    hints: 3,
    wrongPenalty: 2,
    difficulty: 1,
    emblem: 'lantern',
  },
  {
    id: 'glasshouse',
    numeral: 'II',
    title: 'The Glasshouse',
    blurb: 'Sunlight through iron and glass. Eight small tricks hide among the leaves.',
    duration: 80,
    hints: 2,
    wrongPenalty: 3,
    difficulty: 2,
    emblem: 'leaf',
  },
  {
    id: 'observatory',
    numeral: 'III',
    title: 'Clockwork Observatory',
    blurb: 'Brass, starlight and one restless mouse. Ten subtle differences wait.',
    duration: 70,
    hints: 2,
    wrongPenalty: 4,
    difficulty: 3,
    emblem: 'gear',
  },
];

/** Scoring rules. Every number is surfaced in the results card and README. */
export const SCORING = {
  perDiff: 100,
  streakStep: 25,
  maxStreakBonus: 100,
  wrongPoints: 20,
  hintCost: 50,
  timeBonusPerSecond: 5,
  perfectBonus: 150,
};

/** Timing and feel constants. */
export const TIMING = {
  hintSeconds: 3.4,
  completeDelayMs: 750,
  lowTime: 15,
  criticalTime: 8,
};

export const STORAGE = {
  bestScore: 'lumen.best',
  soundOn: 'lumen.sound',
};

/** Format seconds as m:ss for the HUD timer. */
export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

/** Format a score with thin thousands separators. */
export function formatScore(value) {
  return Math.round(value).toLocaleString('en-US');
}

/** Star rating for a finished plate: 3 = flawless, 2 = a slip or a single hint, else 1. */
export function starsFor(result) {
  if (result.mistakes === 0 && result.hintsUsed === 0) return 3;
  if (result.mistakes <= 1 && result.hintsUsed <= 1) return 2;
  return 1;
}

/** Overall rank title for the final expedition summary. */
export function rankTitle(totalStars, plateCount) {
  const max = plateCount * 3;
  if (totalStars >= max) return 'Grand Cartographer';
  if (totalStars >= max - 2) return 'Master Observer';
  if (totalStars >= max - 4) return 'Seasoned Explorer';
  return 'Curious Wanderer';
}
