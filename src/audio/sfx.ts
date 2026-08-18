/* ============================================================================
   Sound effects — synthesized at runtime with the Web Audio API.
   ----------------------------------------------------------------------------
   No audio files to ship, no network requests, no licensing questions. Every
   sound is built from oscillators + envelopes, which also means pitch/timbre
   are tunable in one place.
   ========================================================================== */

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let enabled = true;

/** Browsers block audio until a user gesture; we lazily create on first use. */
function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.28;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setSfxEnabled(v: boolean) {
  enabled = v;
}
export function isSfxEnabled() {
  return enabled;
}

/** Unlocks the audio context from a real user gesture (called on first tap). */
export function primeAudio() {
  audio();
}

interface ToneOpts {
  freq: number;
  /** seconds */
  dur?: number;
  type?: OscillatorType;
  /** seconds from now */
  delay?: number;
  gain?: number;
  /** glide to this frequency across the note */
  slideTo?: number;
}

function tone({ freq, dur = 0.16, type = 'sine', delay = 0, gain = 0.5, slideTo }: ToneOpts) {
  const ac = audio();
  if (!ac || !masterGain || !enabled) return;

  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const env = ac.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(slideTo, 1), t0 + dur);

  // Short attack, exponential decay — reads as "plucky" rather than "beep".
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  osc.connect(env);
  env.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/** Filtered noise burst — used for the confetti pop and the heart break. */
function noise(dur = 0.2, gain = 0.25, filterHz = 1200) {
  const ac = audio();
  if (!ac || !masterGain || !enabled) return;

  const frames = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames) ** 2;
  }

  const src = ac.createBufferSource();
  src.buffer = buf;

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterHz;

  const env = ac.createGain();
  env.gain.value = gain;

  src.connect(filter);
  filter.connect(env);
  env.connect(masterGain);
  src.start();
}

function haptic(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* Safari/desktop — no-op */
    }
  }
}

export const sfx = {
  /** Generic button press. */
  tap() {
    tone({ freq: 520, dur: 0.06, type: 'triangle', gain: 0.22 });
  },

  /** Selecting an answer option / word tile. */
  select() {
    tone({ freq: 660, dur: 0.07, type: 'triangle', gain: 0.26 });
  },

  /** Removing a word tile from the answer row. */
  deselect() {
    tone({ freq: 400, dur: 0.06, type: 'triangle', gain: 0.2 });
  },

  /** Correct answer — rising major arpeggio. */
  correct() {
    tone({ freq: 587.33, dur: 0.13, type: 'triangle', gain: 0.4 }); // D5
    tone({ freq: 739.99, dur: 0.13, type: 'triangle', gain: 0.38, delay: 0.075 }); // F#5
    tone({ freq: 880.0, dur: 0.26, type: 'triangle', gain: 0.42, delay: 0.15 }); // A5
    haptic(18);
  },

  /** Wrong answer — descending minor second, deliberately soft not punitive. */
  wrong() {
    tone({ freq: 233.08, dur: 0.19, type: 'sawtooth', gain: 0.2, slideTo: 174.61 });
    tone({ freq: 116.54, dur: 0.24, type: 'sine', gain: 0.24 });
    haptic([25, 45, 25]);
  },

  /** Losing a heart. */
  heartLost() {
    tone({ freq: 392, dur: 0.1, type: 'sine', gain: 0.3, slideTo: 196 });
    noise(0.16, 0.14, 700);
    haptic([30, 60, 30]);
  },

  /** Lesson complete fanfare. */
  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C E G C
    notes.forEach((f, i) => tone({ freq: f, dur: 0.34, type: 'triangle', gain: 0.4, delay: i * 0.1 }));
    tone({ freq: 1318.51, dur: 0.5, type: 'sine', gain: 0.3, delay: 0.42 });
    noise(0.5, 0.12, 3000);
    haptic([20, 40, 20, 40, 60]);
  },

  /** Level up / achievement unlocked. */
  levelUp() {
    [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      tone({ freq: f, dur: 0.3, type: 'triangle', gain: 0.36, delay: i * 0.07 }),
    );
    haptic([30, 30, 30, 30, 80]);
  },

  /** XP counter ticking up. */
  tick() {
    tone({ freq: 1200, dur: 0.03, type: 'square', gain: 0.07 });
  },

  /** A path node unlocking. */
  unlock() {
    tone({ freq: 440, dur: 0.15, type: 'triangle', gain: 0.3, slideTo: 880 });
    tone({ freq: 1320, dur: 0.3, type: 'sine', gain: 0.22, delay: 0.1 });
    haptic(30);
  },

  /** Spending berries in the shop. */
  purchase() {
    tone({ freq: 880, dur: 0.1, type: 'triangle', gain: 0.3 });
    tone({ freq: 1174.66, dur: 0.22, type: 'triangle', gain: 0.3, delay: 0.08 });
  },

  /** Mic listening start / stop. */
  micOn() {
    tone({ freq: 660, dur: 0.1, type: 'sine', gain: 0.26, slideTo: 990 });
  },
  micOff() {
    tone({ freq: 880, dur: 0.11, type: 'sine', gain: 0.24, slideTo: 550 });
  },
};
