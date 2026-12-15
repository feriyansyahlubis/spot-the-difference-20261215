// audio.js — all sound is synthesised with WebAudio: no audio files, no
// network.  A soft train ambience (low hum + rhythmic rail clacks) runs under
// gentle chimes; every effect has an envelope so nothing clicks or blares.

let ctx = null, master = null, ambienceTimer = null;
export let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
  } catch { ctx = null; }
  return ctx;
}

export function setMuted(m) {
  muted = m;
  if (master && ctx) master.gain.linearRampToValueAtTime(m ? 0 : 0.9, ctx.currentTime + 0.12);
  return muted;
}

// one enveloped oscillator note (the building block for every jingle)
function tone(freq, { at = 0, dur = 0.25, type = 'sine', vol = 0.16, slide = 0 } = {}) {
  if (!ensureAudio() || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);          // attack
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);    // decay envelope
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

// short filtered noise burst (rail clack, paper shuffle, thud body)
function noise({ at = 0, dur = 0.08, vol = 0.1, freq = 900, q = 1 } = {}) {
  if (!ensureAudio() || muted) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass';
  filter.frequency.value = freq; filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
export const sfx = {
  click() { tone(740, { dur: 0.07, type: 'triangle', vol: 0.08 }); },
  hover() { tone(980, { dur: 0.04, type: 'sine', vol: 0.025 }); },
  // found it: a bright two-note chime that climbs with the streak
  found(streak = 0) {
    const base = PENTA[Math.min(streak, PENTA.length - 2)];
    tone(base, { dur: 0.32, type: 'triangle', vol: 0.17 });
    tone(base * 1.5, { at: 0.07, dur: 0.38, type: 'sine', vol: 0.15 });
    tone(base * 2, { at: 0.14, dur: 0.3, type: 'sine', vol: 0.07 });
    noise({ dur: 0.05, vol: 0.03, freq: 4200, q: 2 });
  },
  wrong() {
    tone(160, { dur: 0.28, type: 'sawtooth', vol: 0.07, slide: -70 });
    tone(110, { at: 0.02, dur: 0.3, type: 'triangle', vol: 0.12, slide: -40 });
    noise({ dur: 0.12, vol: 0.08, freq: 220, q: 0.8 });
  },
  hint() {
    tone(1318.5, { dur: 0.5, type: 'sine', vol: 0.1 });
    tone(1760, { at: 0.12, dur: 0.55, type: 'sine', vol: 0.09 });
    tone(2637, { at: 0.24, dur: 0.5, type: 'sine', vol: 0.05 });
  },
  lens() { noise({ dur: 0.16, vol: 0.05, freq: 2600, q: 3 }); tone(1180, { dur: 0.12, type: 'sine', vol: 0.05, slide: 500 }); },
  unlock() { [659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { at: i * 0.09, dur: 0.4, type: 'triangle', vol: 0.14 })); },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, { at: i * 0.13, dur: 0.55, type: 'triangle', vol: 0.16 }));
    [261.6, 329.6, 392, 523.25].forEach((f) => tone(f, { at: 0.78, dur: 1.1, type: 'sine', vol: 0.09 }));
    noise({ at: 0.8, dur: 0.5, vol: 0.03, freq: 5200, q: 1 });
  },
  finale() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093].forEach((f, i) =>
      tone(f, { at: i * 0.14, dur: 0.7, type: 'triangle', vol: 0.15 }));
    // a happy two-tone train whistle to close the journey
    tone(659.25, { at: 1.25, dur: 0.9, type: 'sine', vol: 0.11 });
    tone(830.6, { at: 1.25, dur: 0.9, type: 'sine', vol: 0.11 });
    tone(659.25, { at: 2.3, dur: 0.45, type: 'sine', vol: 0.09 });
    tone(830.6, { at: 2.3, dur: 0.45, type: 'sine', vol: 0.09 });
  },
};

// gentle carriage ambience: low hum + a soft clack-clack every ~0.9 s
export function startAmbience() {
  if (!ensureAudio() || ambienceTimer) return;
  const hum = ctx.createOscillator(), humGain = ctx.createGain();
  hum.type = 'sine'; hum.frequency.value = 58;
  humGain.gain.value = 0.016;
  hum.connect(humGain); humGain.connect(master); hum.start();
  const clack = () => {
    if (!muted) { noise({ dur: 0.05, vol: 0.028, freq: 480, q: 2.5 }); noise({ at: 0.14, dur: 0.05, vol: 0.022, freq: 420, q: 2.5 }); }
    ambienceTimer = setTimeout(clack, 880 + Math.random() * 160);
  };
  ambienceTimer = setTimeout(clack, 500);
}
