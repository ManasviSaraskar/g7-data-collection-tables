// Lightweight Web Audio API sound effects for simulation interactions
let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, freq, duration, type = 'sine', gainVal = 0.14, delay = 0) {
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(gainVal, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/**
 * Play a short UI sound effect for simulation interactions.
 * @param {'tally'|'place'|'select'|'error'|'complete'} kind
 */
export function playSimulationSfx(kind) {
  const ctx = getCtx();
  if (!ctx) return;

  switch (kind) {
    case 'tally':
      // Crisp double-tick pop
      playTone(ctx, 660, 0.08, 'triangle', 0.15, 0);
      playTone(ctx, 880, 0.09, 'sine', 0.12, 0.04);
      break;
    case 'place':
      // Pleasant marimba-like pop
      playTone(ctx, 523.25, 0.1, 'sine', 0.14, 0);
      playTone(ctx, 783.99, 0.14, 'sine', 0.14, 0.05);
      break;
    case 'select':
      // Subtle soft click
      playTone(ctx, 580, 0.06, 'sine', 0.09, 0);
      break;
    case 'error':
      // Gentle low muted buzz
      playTone(ctx, 220, 0.14, 'triangle', 0.12, 0);
      playTone(ctx, 185, 0.18, 'triangle', 0.1, 0.08);
      break;
    case 'complete':
      // Cheerful ascending triad chime
      playTone(ctx, 523.25, 0.16, 'sine', 0.14, 0);
      playTone(ctx, 659.25, 0.16, 'sine', 0.14, 0.09);
      playTone(ctx, 783.99, 0.18, 'sine', 0.14, 0.18);
      playTone(ctx, 1046.5, 0.35, 'sine', 0.16, 0.27);
      break;
    default:
      break;
  }
}
