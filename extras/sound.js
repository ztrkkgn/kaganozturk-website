/**
 * Optional Retro Web Audio Synthesizer for KO/OS
 * -------------------------------------------------------------------------
 * Zero external audio assets. Strictly OFF by default so visitors are never
 * startled by unexpected noise. Persists opt-in state in localStorage.
 */

const STORAGE_KEY = 'ko-os.sound-enabled';

let audioCtx = null;
let enabled = false;

try {
  enabled = localStorage.getItem(STORAGE_KEY) === '1';
} catch {
  enabled = false;
}

function getContext() {
  if (!enabled) return null;
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, duration, type = 'square', volume = 0.045, delay = 0) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

export function isSoundEnabled() {
  return enabled;
}

export function setSoundEnabled(next) {
  enabled = Boolean(next);
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Keep preference in memory for this session.
  }
  document.dispatchEvent(new CustomEvent('ko:soundchange', { detail: { enabled } }));
  if (enabled) playSound('toggleOn');
}

export function toggleSound() {
  setSoundEnabled(!enabled);
  return enabled;
}

export function playSound(kind) {
  if (!enabled) return;
  switch (kind) {
    case 'toggleOn':
      tone(523.25, 0.07, 'square', 0.04, 0);
      tone(659.25, 0.09, 'square', 0.04, 0.07);
      break;
    case 'click':
      tone(920, 0.025, 'triangle', 0.03, 0);
      break;
    case 'open':
      tone(392, 0.055, 'square', 0.035, 0);
      tone(587.33, 0.08, 'square', 0.035, 0.05);
      break;
    case 'close':
      tone(440, 0.05, 'square', 0.03, 0);
      tone(293.66, 0.07, 'square', 0.03, 0.045);
      break;
    case 'success':
      tone(523.25, 0.08, 'square', 0.04, 0);
      tone(659.25, 0.08, 'square', 0.04, 0.08);
      tone(783.99, 0.14, 'square', 0.04, 0.16);
      break;
    case 'error':
      tone(220, 0.09, 'sawtooth', 0.045, 0);
      tone(174.61, 0.14, 'sawtooth', 0.045, 0.09);
      break;
    case 'print':
      for (let i = 0; i < 6; i++) {
        tone(1100 + (i % 2) * 320, 0.025, 'sawtooth', 0.025, i * 0.045);
      }
      break;
    case 'modem':
      tone(1200, 0.09, 'sine', 0.035, 0);
      tone(2400, 0.09, 'sine', 0.035, 0.1);
      tone(1650, 0.12, 'sawtooth', 0.025, 0.21);
      tone(2100, 0.12, 'square', 0.02, 0.34);
      break;
    case 'key':
      tone(640, 0.018, 'triangle', 0.02, 0);
      break;
    case 'cat':
      tone(660, 0.06, 'sine', 0.04, 0);
      tone(880, 0.09, 'sine', 0.04, 0.06);
      break;
    default:
      tone(720, 0.025, 'triangle', 0.025, 0);
  }
}
