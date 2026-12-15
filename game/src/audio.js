// Synthesized sound effects with WebAudio: no audio files, no network. Every sound is a short
// shaped oscillator envelope; the context is created lazily on the first user gesture.

import { STORAGE } from './config.js';

const PENTATONIC = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

function readSoundPref() {
  try {
    return window.localStorage.getItem(STORAGE.soundOn) !== 'off';
  } catch {
    return true;
  }
}

function writeSoundPref(on) {
  try {
    window.localStorage.setItem(STORAGE.soundOn, on ? 'on' : 'off');
  } catch {
    // Storage may be unavailable; the preference then lasts for this visit only.
  }
}

export function createAudio() {
  let ctx = null;
  let master = null;
  let enabled = readSoundPref();
  let noiseBuffer = null;

  function ensureContext() {
    if (ctx !== null) return ctx;
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.24;
      master.connect(ctx.destination);
    } catch {
      ctx = null;
      master = null;
    }
    return ctx;
  }

  /** Call from a pointer/key gesture so the browser allows audio to start. */
  function unlock() {
    const c = ensureContext();
    if (c !== null && c.state === 'suspended') c.resume().catch(() => {});
  }

  function ready() {
    if (!enabled) return null;
    const c = ensureContext();
    if (c === null) return null;
    if (c.state === 'suspended') c.resume().catch(() => {});
    return c;
  }

  /** One shaped oscillator tone. */
  function tone({ freq, to = freq, type = 'sine', at = 0, duration = 0.18, gain = 0.2, attack = 0.006 }) {
    const c = ready();
    if (c === null) return;
    const t0 = c.currentTime + at;
    const osc = c.createOscillator();
    const env = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + duration);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(env);
    env.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.04);
  }

  /** Short filtered noise burst (used for soft swooshes). */
  function swoosh({ at = 0, duration = 0.3, gain = 0.08, from = 400, to = 1800 }) {
    const c = ready();
    if (c === null) return;
    if (noiseBuffer === null) {
      noiseBuffer = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    const t0 = c.currentTime + at;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(to, t0 + duration);
    filter.Q.value = 0.9;
    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain, t0 + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(master);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  const api = {
    unlock,
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      writeSoundPref(enabled);
      if (enabled) api.uiClick();
      return enabled;
    },
    setEnabled(value) {
      enabled = Boolean(value);
    },
    uiClick() {
      tone({ freq: 660, to: 470, type: 'triangle', duration: 0.075, gain: 0.09 });
    },
    start() {
      swoosh({ duration: 0.34, gain: 0.05, from: 380, to: 1400 });
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        tone({ freq, type: 'triangle', at: 0.04 + i * 0.085, duration: 0.22, gain: 0.13 });
      });
    },
    /** Rising chime that climbs the pentatonic scale with the current streak. */
    found(streak = 1) {
      const freq = PENTATONIC[Math.min(PENTATONIC.length - 1, Math.max(0, streak - 1))];
      tone({ freq, type: 'sine', duration: 0.36, gain: 0.2 });
      tone({ freq: freq * 2, type: 'sine', duration: 0.22, gain: 0.07, at: 0.01 });
      tone({ freq: freq * 1.5, type: 'triangle', at: 0.06, duration: 0.26, gain: 0.08 });
    },
    wrong() {
      tone({ freq: 190, to: 96, type: 'triangle', duration: 0.26, gain: 0.2 });
      tone({ freq: 150, to: 80, type: 'sawtooth', duration: 0.16, gain: 0.06, at: 0.02 });
    },
    repeat() {
      tone({ freq: 520, to: 500, type: 'sine', duration: 0.08, gain: 0.06 });
    },
    hint() {
      [783.99, 987.77, 1174.66].forEach((freq, i) => {
        tone({ freq, type: 'sine', at: i * 0.085, duration: 0.3, gain: 0.12 });
      });
    },
    empty() {
      tone({ freq: 240, to: 200, type: 'triangle', duration: 0.14, gain: 0.09 });
    },
    tick() {
      tone({ freq: 880, type: 'square', duration: 0.035, gain: 0.035 });
    },
    timeUp() {
      [440, 349.23, 293.66, 220].forEach((freq, i) => {
        tone({ freq, type: 'triangle', at: i * 0.16, duration: 0.34, gain: 0.14 });
      });
    },
    levelComplete() {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        tone({ freq, type: 'triangle', at: i * 0.095, duration: 0.34, gain: 0.15 });
      });
      tone({ freq: 523.25, type: 'sine', at: 0.42, duration: 0.7, gain: 0.1 });
      tone({ freq: 783.99, type: 'sine', at: 0.42, duration: 0.7, gain: 0.08 });
    },
    finale() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
        tone({ freq, type: 'triangle', at: i * 0.1, duration: 0.4, gain: 0.15 });
      });
      [523.25, 783.99, 1046.5].forEach((freq, i) => {
        tone({ freq, type: 'sine', at: 0.56 + i * 0.03, duration: 1.0, gain: 0.09 });
      });
    },
  };
  return api;
}
