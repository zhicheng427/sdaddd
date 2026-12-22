// Lightweight Web Audio API sound cues for the newsgame (warm paper / editorial tone).
// Gracefully no-ops if AudioContext is unavailable or muted.

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay resume errors
    });
  }
  return sharedAudioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  volume: number,
  delaySec = 0,
  type: OscillatorType = 'sine',
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playStartCue(enabled: boolean) {
  if (!enabled) return;
  playTone(392, 0.14, 0.04, 0, 'triangle');
  playTone(523.25, 0.22, 0.045, 0.08, 'triangle');
}

export function playChoiceCue(enabled: boolean) {
  if (!enabled) return;
  playTone(440, 0.11, 0.035, 0, 'sine');
  playTone(554.37, 0.14, 0.03, 0.05, 'sine');
}

export function playNextCue(enabled: boolean) {
  if (!enabled) return;
  playTone(349.23, 0.1, 0.028, 0, 'triangle');
}

export function playEndingCue(enabled: boolean) {
  if (!enabled) return;
  playTone(392, 0.22, 0.035, 0, 'triangle');
  playTone(493.88, 0.24, 0.035, 0.09, 'triangle');
  playTone(587.33, 0.36, 0.04, 0.18, 'triangle');
}
