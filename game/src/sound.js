// sound.js — the forge's voice: tiny synthesized notes, no audio files, no network.
// Every sound is one short oscillator blip, built the first time the player acts.
let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function blip(freq, seconds, type, gainValue) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(gainValue, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}

/** A bright strike when a link forges. Golden links ring higher. */
export function soundForge(golden) {
  blip(golden ? 880 : 660, 0.12, 'triangle', 0.12);
  window.setTimeout(() => blip(golden ? 1320 : 990, 0.14, 'triangle', 0.1), 70);
}

/** A dull clang when a guess fails. */
export function soundMiss() {
  blip(160, 0.18, 'sawtooth', 0.06);
}

/** A little fanfare when a forge completes. */
export function soundWin() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    window.setTimeout(() => blip(freq, 0.2, 'triangle', 0.12), i * 90);
  });
}

/** A soft click for buttons. */
export function soundClick() {
  blip(440, 0.05, 'sine', 0.05);
}
