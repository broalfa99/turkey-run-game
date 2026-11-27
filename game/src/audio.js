// Turkey Run — all sound is synthesised with WebAudio, no audio files.
// One clear job: short effects for every game event plus a quiet farm
// tune that keeps the chase cheerful. Starts only after a user gesture.
export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let step = 0;

  // A bouncy pentatonic walk, two bars, looped quietly under the action.
  const TUNE = [523, 659, 784, 659, 587, 659, 784, 880, 784, 659, 587, 523, 587, 659, 587, 523];
  const BASS = [131, 131, 175, 196, 131, 131, 175, 220, 196, 175, 131, 98, 131, 175, 196, 220];

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.05;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, slideTo, when = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, filterFreq) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  function musicStep() {
    if (!ctx || muted) return;
    const note = TUNE[step % TUNE.length];
    const bass = BASS[step % BASS.length];
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = note;
    gain.gain.setValueAtTime(0.9, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    osc.connect(gain);
    gain.connect(musicGain);
    osc.start(t0);
    osc.stop(t0 + 0.25);
    if (step % 4 === 0) {
      const b = ctx.createOscillator();
      const bg = ctx.createGain();
      b.type = 'sine';
      b.frequency.value = bass;
      bg.gain.setValueAtTime(0.9, t0);
      bg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5);
      b.connect(bg);
      bg.connect(musicGain);
      b.start(t0);
      b.stop(t0 + 0.55);
    }
    step += 1;
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    startMusic() {
      if (!ensure() || musicTimer) return;
      musicTimer = window.setInterval(musicStep, 240);
    },
    stopMusic() {
      if (musicTimer) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(320, 0.16, 'square', 0.12, 640);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.16, 1320);
      tone(1320, 0.12, 'sine', 0.1, 1760, 0.06);
    },
    stumble() {
      noise(0.18, 0.25, 900);
      tone(140, 0.25, 'sawtooth', 0.18, 60);
    },
    dash() {
      noise(0.22, 0.14, 2600);
      tone(520, 0.07, 'square', 0.1, 480);
      tone(420, 0.07, 'square', 0.1, 380, 0.07);
      tone(620, 0.09, 'square', 0.1, 560, 0.14);
    },
    stageClear() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.16, null, i * 0.09));
    },
    win() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
        tone(f, 0.22, 'triangle', 0.18, null, i * 0.12),
      );
    },
    caught() {
      [300, 260, 220, 150, 90].forEach((f, i) => tone(f, 0.28, 'sawtooth', 0.14, f * 0.85, i * 0.16));
      noise(0.3, 0.12, 500);
    },
    click() {
      tone(700, 0.06, 'sine', 0.12, 900);
    },
  };
}
