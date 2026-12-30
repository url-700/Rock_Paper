/**
 * Zero-dependency Web Audio API sound synthesizer.
 * Generates clean tactile tones for countdown, selection, and outcomes.
 */
(function (root) {
  "use strict";

  let audioCtx = null;
  let soundEnabled = true;

  function getContext() {
    if (!soundEnabled) return null;
    const AudioContextClass = root.AudioContext || root.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      try {
        audioCtx = new AudioContextClass();
      } catch {
        return null;
      }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function setSoundEnabled(enabled) {
    soundEnabled = Boolean(enabled);
  }

  function playTone(freq, duration, { type = "triangle", gain = 0.08, delay = 0, slideTo = null } = {}) {
    const ctx = getContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), start + duration);
    }

    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  const sfx = {
    select() {
      playTone(520, 0.06, { type: "sine", gain: 0.05 });
    },
    tick(step = 1) {
      const pitches = [260, 330, 440];
      playTone(pitches[step - 1] ?? 330, 0.09, { type: "triangle", gain: 0.07 });
    },
    win() {
      playTone(523.25, 0.12, { type: "triangle", gain: 0.08, delay: 0 });
      playTone(659.25, 0.12, { type: "triangle", gain: 0.08, delay: 0.08 });
      playTone(783.99, 0.22, { type: "triangle", gain: 0.09, delay: 0.16 });
    },
    loss() {
      playTone(340, 0.16, { type: "sawtooth", gain: 0.04, delay: 0, slideTo: 240 });
      playTone(230, 0.24, { type: "sawtooth", gain: 0.04, delay: 0.12, slideTo: 165 });
    },
    draw() {
      playTone(415, 0.1, { type: "sine", gain: 0.06, delay: 0 });
      playTone(415, 0.14, { type: "sine", gain: 0.06, delay: 0.11 });
    },
    matchWin() {
      playTone(523.25, 0.14, { type: "triangle", gain: 0.09, delay: 0 });
      playTone(659.25, 0.14, { type: "triangle", gain: 0.09, delay: 0.09 });
      playTone(783.99, 0.14, { type: "triangle", gain: 0.09, delay: 0.18 });
      playTone(1046.5, 0.34, { type: "triangle", gain: 0.1, delay: 0.27 });
    },
    matchLoss() {
      playTone(330, 0.18, { type: "triangle", gain: 0.07, delay: 0 });
      playTone(293.66, 0.18, { type: "triangle", gain: 0.07, delay: 0.14 });
      playTone(246.94, 0.34, { type: "triangle", gain: 0.07, delay: 0.28 });
    },
  };

  root.RPS = root.RPS || {};
  root.RPS.sound = { setSoundEnabled, sfx };
})(typeof window !== "undefined" ? window : globalThis);
