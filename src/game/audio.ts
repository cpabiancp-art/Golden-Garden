// Gentle, warm wooden marimba & orchard chime synthesizer using Web Audio API.
// Zero external sound files needed, zero harsh beeps.

let audioCtx: AudioContext | null = null;
let enabled = true;

function getCtx(): AudioContext | null {
  if (!enabled) return null;
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPickupSound(): void {
  playTone(440, 0.075, 'triangle', 0.08);
}

export function playPlaceSound(): void {
  // Soft hollow wooden tap
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(115, now + 0.08);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

export function playLineClearSound(combo: number, hasGolden: boolean): void {
  // Warm pentatonic marimba chord ascending with combo streak!
  const scale = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
  const baseIdx = Math.min(scale.length - 3, Math.max(0, combo - 1));
  const notes = [scale[baseIdx], scale[baseIdx + 1], scale[baseIdx + 2]];

  notes.forEach((freq, i) => {
    playTone(freq, 0.34, 'sine', 0.14, i * 0.055);
    playTone(freq * 2, 0.18, 'triangle', 0.04, i * 0.055);
  });

  if (hasGolden) {
    [1046.5, 1318.5, 1567.98].forEach((freq, i) => {
      playTone(freq, 0.42, 'sine', 0.09, 0.12 + i * 0.06);
    });
  }
}

export function playLevelUpSound(): void {
  const melody = [523.25, 659.25, 783.99, 1046.5];
  melody.forEach((freq, i) => {
    playTone(freq, 0.36, 'sine', 0.14, i * 0.09);
    playTone(freq * 0.5, 0.38, 'triangle', 0.06, i * 0.09);
  });
}

export function playHintSound(): void {
  playTone(659.25, 0.16, 'sine', 0.08, 0);
  playTone(880.0, 0.22, 'sine', 0.08, 0.08);
}

export function playUndoSound(): void {
  playTone(349.23, 0.09, 'triangle', 0.09, 0);
  playTone(261.63, 0.11, 'triangle', 0.08, 0.05);
}

export function playSoftErrorSound(): void {
  playTone(196.0, 0.11, 'triangle', 0.07, 0);
}

export function playCoinSound(): void {
  playTone(987.77, 0.1, 'sine', 0.09, 0);
  playTone(1318.51, 0.18, 'sine', 0.08, 0.06);
}

export function playHammerSound(): void {
  playTone(320, 0.07, 'triangle', 0.14, 0);
  playTone(580, 0.16, 'sine', 0.1, 0.05);
  playTone(860, 0.2, 'sine', 0.06, 0.09);
}

export function playShuffleSound(): void {
  [440, 523.25, 659.25].forEach((freq, i) => {
    playTone(freq, 0.12, 'triangle', 0.08, i * 0.045);
  });
}

export function playGiftSound(): void {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
    playTone(freq, 0.28, 'sine', 0.11, i * 0.07);
  });
}
