import { getState } from "./store";

/**
 * Little bits of feedback: a short buzz when a round is saved,
 * and a happy chime + buzz when someone wins. Sound can be turned off from the game menu.
 */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx ??= new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* not supported (e.g. iPhone): ignore */
  }
}

/** Call from a tap, so browsers allow sound later on. */
export function tapFeedback() {
  vibrate(12);
  if (getState().sound !== false) audio();
}

export function winFeedback() {
  vibrate([60, 50, 60, 50, 140]);
  if (getState().sound === false) return;
  const ac = audio();
  if (!ac) return;
  // A small rising arpeggio: C5 E5 G5 C6
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const start = ac.currentTime + 0.02;
  notes.forEach((f, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.value = f;
    const t0 = start + i * 0.11;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(0.18, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + (i === notes.length - 1 ? 0.9 : 0.3));
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + 1);
  });
}
