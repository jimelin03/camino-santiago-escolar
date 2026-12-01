let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playChime(type = 'step', enabled = true) {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const playNote = (freq, start, duration, vol = 0.11, wave = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    if (type === 'pop') {
      playNote(587.33, now, 0.11, 0.08, 'triangle');
      playNote(880, now + 0.05, 0.14, 0.09, 'sine');
    } else if (type === 'step') {
      playNote(523.25, now, 0.15, 0.11);
      playNote(659.25, now + 0.08, 0.2, 0.12);
      playNote(783.99, now + 0.16, 0.24, 0.1);
    } else if (type === 'milestone') {
      playNote(523.25, now, 0.18, 0.12, 'triangle');
      playNote(659.25, now + 0.1, 0.18, 0.12, 'triangle');
      playNote(783.99, now + 0.2, 0.2, 0.13, 'triangle');
      playNote(1046.5, now + 0.32, 0.42, 0.14, 'sine');
    } else if (type === 'victory') {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, idx) => playNote(f, now + idx * 0.11, 0.45, 0.13, 'triangle'));
    }
  } catch {
    // Ignore autoplay restrictions
  }
}
