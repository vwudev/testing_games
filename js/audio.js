/* Pixel World P4 - relaxed ambient audio remake (100% WebAudio procedural synthesis, royalty-free).
   Zero external audio files; unlocks on first user gesture via unlock().
   Safe no-op if WebAudio is unavailable or fails. */
(function(){
'use strict';
const PW = window.PW = window.PW || {};
const AC = window.AudioContext || window.webkitAudioContext;

const A = PW.audio = {
  enabled: !!AC,
  ready: false,
  music: true,
  sfxOn: true,
  volume: 0.6,
  ctx: null,
  stats: { sfx: {}, muted: 0 }
};

let ctx, master, musicGain, sfxGain, noiseBuffer;
let musicBus, delayNode, delayFb, delayLp, reverbBus, waterGain;
let schedulerTimer = null;
let nextBarTime = 0;
let nextNoteTime = 0;
let barIndex = 0;
let stepIndex = 0;

const lastPlayed = {};

// Calm, dreamy progression: Am7 -> Fmaj7 -> Cmaj7 -> Em7
const PROGRESSION = [
  { root: 55,    pad: [220, 261.63, 329.63, 392.0],  scale: [440, 523.25, 587.33, 659.25, 783.99] },
  { root: 43.65, pad: [174.61, 220, 261.63, 329.63], scale: [349.23, 440, 523.25, 659.25, 783.99] },
  { root: 65.41, pad: [196, 246.94, 293.66, 392.0],  scale: [392.0, 493.88, 587.33, 659.25, 783.99] },
  { root: 41.2,  pad: [164.81, 196, 246.94, 293.66], scale: [329.63, 392.0, 493.88, 587.33, 659.25] }
];

function createNoiseBuffer(audioCtx) {
  const len = audioCtx.sampleRate * 2;
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.0990460;
    b1 = 0.96300 * b1 + white * 0.2965164;
    b2 = 0.57000 * b2 + white * 1.0526913;
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.15;
  }
  return buf;
}

function createImpulseLikeReverb(audioCtx, duration = 2.2, decay = 2.6) {
  const rate = audioCtx.sampleRate;
  const length = Math.max(1, Math.floor(rate * duration));
  const impulse = audioCtx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const env = Math.pow(1 - i / length, decay);
      channelData[i] = (Math.random() * 2 - 1) * env * 0.32;
    }
  }
  const conv = audioCtx.createConvolver();
  conv.buffer = impulse;
  return conv;
}

function make() {
  if (ctx || !AC) return;
  try {
    ctx = new AC();
  } catch (e) {
    A.enabled = false;
    return;
  }
  A.ctx = ctx;

  master = ctx.createGain();
  master.gain.value = A.volume;
  master.connect(ctx.destination);

  musicGain = ctx.createGain();
  musicGain.gain.value = A.music ? 0.5 : 0;
  musicGain.connect(master);

  sfxGain = ctx.createGain();
  sfxGain.gain.value = A.sfxOn ? 0.9 : 0;
  sfxGain.connect(master);

  noiseBuffer = createNoiseBuffer(ctx);

  musicBus = ctx.createGain();
  musicBus.gain.value = 0.88;
  musicBus.connect(musicGain);

  reverbBus = createImpulseLikeReverb(ctx, 2.2, 2.6);
  const revWet = ctx.createGain();
  revWet.gain.value = 0.36;
  musicBus.connect(reverbBus);
  reverbBus.connect(revWet);
  revWet.connect(musicGain);

  delayNode = ctx.createDelay(1.2);
  delayNode.delayTime.value = 0.48;
  delayFb = ctx.createGain();
  delayFb.gain.value = 0.36;
  delayLp = ctx.createBiquadFilter();
  delayLp.type = 'lowpass';
  delayLp.frequency.value = 1250;

  musicBus.connect(delayNode);
  delayNode.connect(delayLp);
  delayLp.connect(delayFb);
  delayFb.connect(delayNode);
  delayLp.connect(musicGain);

  // Gentle stream ambience
  const waterSrc = ctx.createBufferSource();
  waterSrc.buffer = noiseBuffer;
  waterSrc.loop = true;

  const waterBp = ctx.createBiquadFilter();
  waterBp.type = 'bandpass';
  waterBp.frequency.value = 430;
  waterBp.Q.value = 0.8;

  const waterLfo = ctx.createOscillator();
  waterLfo.type = 'sine';
  waterLfo.frequency.value = 0.14;
  const waterLfoGain = ctx.createGain();
  waterLfoGain.gain.value = 95;
  waterLfo.connect(waterLfoGain);
  waterLfoGain.connect(waterBp.frequency);

  waterGain = ctx.createGain();
  waterGain.gain.value = 0;

  waterSrc.connect(waterBp);
  waterBp.connect(waterGain);
  waterGain.connect(sfxGain);

  waterSrc.start();
  waterLfo.start();

  A.ready = true;
}

function jitter(amount = 0.03) {
  return 1 + (Math.random() * 2 - 1) * amount;
}

function env(gainParam, t, attack, peak, release) {
  gainParam.cancelScheduledValues(t);
  gainParam.setValueAtTime(0.0001, t);
  gainParam.linearRampToValueAtTime(Math.max(0.0001, peak), t + Math.max(0.003, attack));
  gainParam.exponentialRampToValueAtTime(0.0001, t + Math.max(0.003, attack) + Math.max(0.02, release));
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, when = null, dest = null, attack = 0.008) {
  if (!ctx) return;
  const t = when != null ? when : ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  }
  env(g.gain, t, attack, vol, dur);
  osc.connect(g);
  g.connect(dest || sfxGain);
  osc.start(t);
  osc.stop(t + attack + dur + 0.04);
}

function burst(dur, vol, f0, f1, type = 'bandpass', q = 1.2, when = null, dest = null) {
  if (!ctx || !noiseBuffer) return;
  const t = when != null ? when : ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.playbackRate.value = jitter(0.14);

  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(Math.max(30, f0), t);
  if (f1 && f1 !== f0) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  }

  const g = ctx.createGain();
  env(g.gain, t, 0.006, vol, dur);

  src.connect(filter);
  filter.connect(g);
  g.connect(dest || sfxGain);

  const offset = Math.random() * Math.max(0.1, noiseBuffer.duration - dur - 0.1);
  src.start(t, offset, dur + 0.05);
}

// ---- Relaxed Sound Effects ----
const SFX = {
  chop() {
    const t = ctx.currentTime;
    const p = jitter(0.04);
    tone(135 * p, 0.13, 'sine', 0.26, 62 * p, t, sfxGain, 0.004);
    burst(0.095, 0.24, 980 * p, 260 * p, 'bandpass', 1.5, t, sfxGain);
    burst(0.13, 0.08, 1750 * p, 750 * p, 'bandpass', 2.2, t + 0.02, sfxGain);
  },
  mine() {
    const t = ctx.currentTime;
    const p = jitter(0.03);
    // Soft stone/crystal tap instead of harsh square clatter
    tone(920 * p, 0.14, 'sine', 0.1, 880 * p, t, sfxGain, 0.003);
    tone(1380 * p, 0.1, 'triangle', 0.055, 1320 * p, t + 0.01, sfxGain, 0.003);
    burst(0.06, 0.11, 2400 * p, 1100 * p, 'bandpass', 1.6, t, sfxGain);
  },
  rustle() {
    const t = ctx.currentTime;
    const p = jitter(0.06);
    burst(0.18, 0.14, 2100 * p, 1200 * p, 'bandpass', 1.8, t, sfxGain);
    burst(0.15, 0.08, 1450 * p, 1950 * p, 'bandpass', 2.4, t + 0.05, sfxGain);
  },
  pickup() {
    const t = ctx.currentTime;
    const p = jitter(0.02);
    tone(523.25 * p, 0.12, 'sine', 0.14, null, t, sfxGain, 0.008);
    tone(783.99 * p, 0.18, 'sine', 0.15, null, t + 0.09, sfxGain, 0.008);
  },
  craft() {
    const t = ctx.currentTime;
    const notes = [440, 523.25, 659.25, 880];
    notes.forEach((f, i) => {
      tone(f, 0.26, 'sine', 0.12, null, t + i * 0.09, sfxGain, 0.012);
    });
  },
  tonic() {
    const t = ctx.currentTime;
    tone(220, 0.28, 'sine', 0.16, 440, t, sfxGain, 0.02);
    tone(659.25, 0.24, 'sine', 0.08, null, t + 0.18, sfxGain, 0.015);
  },
  quest() {
    const t = ctx.currentTime;
    const chord = [392.0, 493.88, 587.33, 783.99];
    chord.forEach((f, i) => {
      tone(f, 0.48, 'sine', 0.11, null, t + i * 0.13, sfxGain, 0.02);
    });
  },
  shrine() {
    const t = ctx.currentTime;
    const notes = [440, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const start = t + i * 0.09;
      tone(f, 1.7, 'sine', 0.085, null, start, sfxGain, 0.06);
    });
  },
  error() {
    const t = ctx.currentTime;
    tone(196, 0.16, 'sine', 0.1, 146.83, t, sfxGain, 0.008);
    tone(146.83, 0.2, 'sine', 0.09, 110, t + 0.1, sfxGain, 0.008);
  },
  ui() {
    const t = ctx.currentTime;
    tone(659.25 * jitter(0.02), 0.055, 'sine', 0.065, 740, t, sfxGain, 0.005);
  },
  step() {
    const t = ctx.currentTime;
    const p = jitter(0.06);
    burst(0.05, 0.038, 380 * p, 170 * p, 'lowpass', 1.2, t, sfxGain);
    tone(105 * p, 0.04, 'sine', 0.03, 70 * p, t, sfxGain, 0.004);
  }
};

A.sfx = function(name) {
  if (!SFX[name]) return;
  if (!A.sfxOn || !ctx || ctx.state !== 'running') {
    A.stats.muted++;
    return;
  }
  const now = ctx.currentTime;
  if (lastPlayed[name] && now - lastPlayed[name] < 0.04) return;
  lastPlayed[name] = now;
  try {
    SFX[name]();
    A.stats.sfx[name] = (A.stats.sfx[name] || 0) + 1;
  } catch (e) {}
};

A.water = function(level) {
  if (!waterGain || !ctx || ctx.state !== 'running') return;
  const clamped = Math.max(0, Math.min(1, Number(level) || 0));
  const target = A.sfxOn ? clamped * clamped * 0.18 : 0;
  waterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.45);
};

// ---- Slow, Relaxing Generative Music ----
function schedulePad(chordData, t, barDur) {
  const totalDur = barDur + 0.9;
  tone(chordData.root, barDur * 0.95, 'sine', 0.09, null, t, musicBus, 0.28);

  for (const f of chordData.pad) {
    for (const [type, det] of [['sine', -4], ['triangle', 4]]) {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = type;
      osc.frequency.value = f;
      osc.detune.value = det;

      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(380, t);
      flt.frequency.linearRampToValueAtTime(620, t + barDur * 0.5);
      flt.frequency.linearRampToValueAtTime(360, t + totalDur);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(type === 'sine' ? 0.032 : 0.018, t + 1.8);
      g.gain.setValueAtTime(type === 'sine' ? 0.032 : 0.018, t + Math.max(1.9, barDur - 1.5));
      g.gain.exponentialRampToValueAtTime(0.0001, t + totalDur);

      osc.connect(flt);
      flt.connect(g);
      g.connect(musicBus);

      osc.start(t);
      osc.stop(t + totalDur + 0.06);
    }
  }
}

function scheduleSoftNote(freq, t, dur, vel = 0.055) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);

  env(g.gain, t, 0.035, vel, dur);

  osc.connect(g);
  g.connect(musicBus);

  osc.start(t);
  osc.stop(t + dur + 0.12);
}

function scheduleAhead() {
  if (!ctx || !A.music || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const barDur = 7.5;
  const stepDur = 1.25; // 6 gentle steps per bar

  if (nextBarTime < now) nextBarTime = now + 0.05;
  while (nextBarTime < now + 2.5) {
    const chord = PROGRESSION[barIndex % PROGRESSION.length];
    schedulePad(chord, nextBarTime, barDur);
    barIndex++;
    nextBarTime += barDur;
  }

  if (nextNoteTime < now) nextNoteTime = now + 0.05;
  while (nextNoteTime < now + 2.5) {
    const currentBar = Math.floor(stepIndex / 6);
    const chord = PROGRESSION[currentBar % PROGRESSION.length];
    const beatInBar = stepIndex % 6;

    // Sparse, unhurried notes so silence has room to breathe
    const chance = beatInBar === 0 ? 0.42 : (beatInBar === 3 ? 0.35 : 0.18);
    if (Math.random() < chance) {
      const noteIdx = Math.floor(Math.random() * chord.scale.length);
      const noteFreq = chord.scale[noteIdx] * jitter(0.002);
      const noteDur = 1.5 + Math.random() * 1.4;
      const noteVel = (beatInBar === 0 ? 0.058 : 0.04) * jitter(0.15);
      scheduleSoftNote(noteFreq, nextNoteTime, noteDur, noteVel);
    }

    stepIndex++;
    nextNoteTime += stepDur;
  }
}

function startMusic() {
  if (!schedulerTimer) {
    schedulerTimer = setInterval(scheduleAhead, 450);
  }
  scheduleAhead();
}

function stopMusic() {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
}

A.unlock = function() {
  if (!AC || !A.enabled) return;
  make();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx.resume()
      .then(() => {
        A.stats.unlocked = (A.stats.unlocked || 0) + 1;
        if (A.music) startMusic();
      })
      .catch(() => {});
  } else if (A.music) {
    startMusic();
  }
};

// settings: { music, sfx, volume }
A.configure = function(s) {
  if (!s) return;
  A.music = !!s.music;
  A.sfxOn = !!s.sfx;
  A.volume = Math.min(1, Math.max(0, s.volume == null ? 0.6 : s.volume));

  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(A.volume, t, 0.06);
  musicGain.gain.setTargetAtTime(A.music ? 0.5 : 0, t, 0.25);
  sfxGain.gain.setTargetAtTime(A.sfxOn ? 0.9 : 0, t, 0.06);

  if (A.music && ctx.state === 'running') {
    startMusic();
  } else if (!A.music) {
    stopMusic();
  }
};

A.destroy = function() {
  stopMusic();
  if (ctx) {
    try { ctx.close(); } catch (e) {}
    ctx = null;
    A.ctx = null;
    A.ready = false;
  }
};

document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) {
    stopMusic();
    ctx.suspend().catch(() => {});
  } else if (A.ready) {
    ctx.resume()
      .then(() => {
        if (A.music) startMusic();
      })
      .catch(() => {});
  }
});
})();
