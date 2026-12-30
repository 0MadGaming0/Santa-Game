import { AUDIO_PATHS } from './rules.js';

const MOOD_PATTERNS = {
  office: {
    tempo: 390,
    gain: 0.026,
    type: 'triangle',
    notes: [220, 246.94, 261.63, 246.94, 196, 220, 246.94, 196],
  },
  sad: {
    tempo: 520,
    gain: 0.028,
    type: 'sine',
    notes: [293.66, 261.63, 233.08, 220, 196, 220, 174.61, 146.83],
  },
  repo: {
    tempo: 320,
    gain: 0.032,
    type: 'sawtooth',
    notes: [146.83, 146.83, 174.61, 164.81, 130.81, 146.83, 164.81, 130.81],
  },
  calm: {
    tempo: 360,
    gain: 0.028,
    type: 'triangle',
    notes: [261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63, 196],
  },
  adventure: {
    tempo: 205,
    gain: 0.04,
    type: 'triangle',
    // Energetic sleigh-bell holiday riff
    notes: [329.63, 329.63, 329.63, 392, 523.25, 493.88, 392, 329.63, 349.23, 349.23, 392, 440, 523.25, 493.88, 440, 392],
  },
  gameplay: {
    tempo: 255,
    gain: 0.033,
    type: 'triangle',
    notes: [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66, 329.63, 392, 440, 493.88, 523.25, 392, 349.23, 293.66],
  },
  silence: {
    tempo: 900,
    gain: 0,
    type: 'sine',
    notes: [220],
  },
  finale: {
    tempo: 185,
    gain: 0.044,
    type: 'triangle',
    notes: [392, 493.88, 587.33, 783.99, 659.25, 587.33, 523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 783.99, 880, 1046.5],
  },
};

export class AudioSystem {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicGain = null;
    this.effectsGain = null;
    this.muted = false;
    this.volume = 0.6;
    this.musicTimer = null;
    this.step = 0;
    this.mood = 'calm';
    this.lastPlayed = new Map();
    this.tracks = {};
    this.activeTrack = null;
    this.activeCue = null;
    this.activeOnEnded = null;
    this.voiceAssetsReady = false;
    this.santaHoCooldownMs = 650;
  }

  initVoiceAssets() {
    if (this.voiceAssetsReady || typeof Audio === 'undefined') return;
    this.voiceAssetsReady = true;
    const setupClip = (key, src) => {
      const el = new Audio();
      el.preload = 'auto';
      el.src = src;
      el.volume = this.muted ? 0 : Math.min(1, this.volume * 0.95);
      el.addEventListener('error', () => {
        el.dataset.missing = '1';
        console.warn(`[AudioSystem] Failed to load audio track "${key}" (${src}).`);
      });
      this.tracks[key] = el;
      return el;
    };
    setupClip('narratorStart', AUDIO_PATHS.narratorStart);
    setupClip('santaStart', AUDIO_PATHS.santaStart);
    setupClip('narratorEnd', AUDIO_PATHS.narratorEnd);
    setupClip('santaEnd', AUDIO_PATHS.santaEnd);
    setupClip('santaLaugh', AUDIO_PATHS.santaLaugh);
  }

  syncVoiceVolume() {
    const vol = this.muted ? 0 : Math.min(1, this.volume * 0.95);
    Object.values(this.tracks).forEach((el) => {
      if (el) el.volume = vol;
    });
  }

  playVoiceCue(cue, onEnded = null) {
    this.initVoiceAssets();
    this.stopSpeech();
    if (!cue) return false;
    const el = this.tracks[cue.track];
    if (!el || el.dataset.missing === '1') {
      console.warn(`[AudioSystem] Track "${cue.track}" is unavailable for cue "${cue.id}".`);
      if (onEnded) onEnded();
      return false;
    }

    this.activeTrack = el;
    this.activeCue = cue;
    this.activeOnEnded = onEnded;

    const finishCue = () => {
      if (this.activeCue !== cue) return;
      const cb = this.activeOnEnded;
      el.removeEventListener('ended', finishCue);
      el.pause();
      this.activeTrack = null;
      this.activeCue = null;
      this.activeOnEnded = null;
      if (cb) cb();
    };

    const startPlayback = () => {
      if (this.activeCue !== cue) return;
      try {
        el.currentTime = Math.max(0, cue.start || 0);
      } catch {
        // Ignore seek errors before metadata finishes
      }
      el.volume = this.muted ? 0 : Math.min(1, this.volume * 0.95);
      el.addEventListener('ended', finishCue, { once: true });
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          console.warn(`[AudioSystem] Autoplay/playback blocked for "${cue.track}":`, err?.message || err);
        });
      }
    };

    if (el.readyState >= 1) {
      startPlayback();
    } else {
      el.addEventListener('loadedmetadata', startPlayback, { once: true });
      el.load();
    }
    return true;
  }

  // Called every frame by the game loop to advance precisely at cue.end without drifting timers
  updateVoiceCue() {
    if (!this.activeTrack || !this.activeCue) return;
    if (this.activeCue.end !== null && this.activeTrack.currentTime >= this.activeCue.end) {
      const el = this.activeTrack;
      const cb = this.activeOnEnded;
      el.pause();
      this.activeTrack = null;
      this.activeCue = null;
      this.activeOnEnded = null;
      if (cb) cb();
    }
  }

  getActiveCueProgress() {
    if (!this.activeTrack || !this.activeCue) return 0;
    const start = this.activeCue.start || 0;
    const end = this.activeCue.end ?? (Number.isFinite(this.activeTrack.duration) ? this.activeTrack.duration : start + 10);
    const span = Math.max(0.5, end - start);
    return Math.max(0, Math.min(1, (this.activeTrack.currentTime - start) / span));
  }

  pauseVoice() {
    if (this.activeTrack && !this.activeTrack.paused) {
      this.activeTrack.pause();
    }
  }

  resumeVoice() {
    if (this.activeTrack && this.activeCue && !this.muted) {
      this.activeTrack.play().catch(() => {});
    }
  }

  playSantaHoHoHo() {
    if (this.muted || !this.canPlay('santa-hohoho', this.santaHoCooldownMs)) return;
    this.ensure();
    this.initVoiceAssets();
    const el = this.tracks.santaLaugh;
    if (!el || el.dataset.missing === '1') {
      console.warn('[AudioSystem] Santa laugh.mp3 is unavailable.');
      return;
    }
    el.pause();
    try {
      el.currentTime = 0;
    } catch {
      // Ignore seek before ready
    }
    el.volume = Math.min(1, this.volume * 0.95);
    el.play().catch((err) => {
      console.warn('[AudioSystem] Could not play Santa laugh.mp3:', err?.message || err);
    });
  }

  canPlay(key, minGapMs = 90) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayed.get(key) || 0;
    if (now - prev < minGapMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') {
        this.context.resume().catch(() => {});
      }
      return;
    }
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) return;
    this.context = new AudioContextCtor();
    this.master = this.context.createGain();
    this.musicGain = this.context.createGain();
    this.effectsGain = this.context.createGain();
    this.musicGain.connect(this.master);
    this.effectsGain.connect(this.master);
    this.master.connect(this.context.destination);
    this.setVolume(this.volume);
    this.startMusic();
  }

  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, Number(value)));
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.context.currentTime, 0.03);
    }
    this.syncVoiceVolume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.context.currentTime, 0.03);
    }
    this.syncVoiceVolume();
    if (this.muted) this.stopSpeech();
    return this.muted;
  }

  tone(frequency, duration = 0.12, type = 'sine', gain = 0.18, destination = this.effectsGain, when = 0, slideTo = null) {
    if (!this.context || !destination || this.muted) return;
    const now = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, frequency), now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(Math.max(gain, 0.001), now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(amp);
    amp.connect(destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  noiseBurst(duration = 0.15, gain = 0.08, when = 0) {
    if (!this.context || !this.effectsGain || this.muted) return;
    const bufferSize = Math.max(1, Math.floor(this.context.sampleRate * duration));
    const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const amp = this.context.createGain();
    const now = this.context.currentTime + when;
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(amp);
    amp.connect(this.effectsGain);
    source.start(now);
  }

  setMusicMood(mood) {
    if (!MOOD_PATTERNS[mood] || this.mood === mood) return;
    this.mood = mood;
    this.step = 0;
    if (this.context) {
      this.stopMusic();
      this.startMusic();
    }
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  startMusic() {
    if (!this.context || this.musicTimer) return;
    const pattern = MOOD_PATTERNS[this.mood] || MOOD_PATTERNS.gameplay;
    if (pattern.gain <= 0) return;
    this.musicTimer = window.setInterval(() => {
      if (!this.context || this.muted) return;
      const note = pattern.notes[this.step % pattern.notes.length];
      this.tone(note, (pattern.tempo / 1000) * 0.92, pattern.type, pattern.gain, this.musicGain);
      if (this.step % 4 === 0) {
        this.tone(note / 2, (pattern.tempo / 1000) * 1.4, 'sine', pattern.gain * 0.72, this.musicGain);
      }
      if ((this.mood === 'adventure' || this.mood === 'finale') && this.step % 2 === 1) {
        // Festive sleigh-bell shimmer
        this.tone(2637, 0.045, 'sine', 0.014, this.musicGain);
        this.tone(3135, 0.04, 'sine', 0.011, this.musicGain, 0.02);
      }
      this.step += 1;
    }, pattern.tempo);
  }

  ui() {
    this.ensure();
    this.tone(560, 0.07, 'square', 0.075);
    this.tone(760, 0.09, 'square', 0.055, this.effectsGain, 0.045);
  }

  officeAmbience() {
    this.ensure();
    this.tone(980, 0.025, 'square', 0.02, this.effectsGain, 0);
    this.tone(780, 0.025, 'square', 0.018, this.effectsGain, 0.55);
  }

  firingSting() {
    this.ensure();
    this.noiseBurst(0.08, 0.08, 0); // Letter slap
    this.tone(196, 0.24, 'sawtooth', 0.14, this.effectsGain, 0.05, 180);
    this.tone(146.83, 0.24, 'sawtooth', 0.15, this.effectsGain, 0.3, 130);
    this.tone(110, 0.58, 'sawtooth', 0.17, this.effectsGain, 0.56, 78);
  }

  noodleSlurp() {
    this.ensure();
    this.noiseBurst(0.18, 0.045, 0);
    this.tone(290, 0.22, 'sine', 0.07, this.effectsGain, 0.02, 620);
    this.tone(620, 0.16, 'sine', 0.055, this.effectsGain, 0.22, 340);
  }

  sadTrombone() {
    this.ensure();
    this.tone(293.66, 0.28, 'sawtooth', 0.065, this.effectsGain, 0, 277.18);
    this.tone(277.18, 0.28, 'sawtooth', 0.065, this.effectsGain, 0.3, 261.63);
    this.tone(261.63, 0.28, 'sawtooth', 0.065, this.effectsGain, 0.6, 246.94);
    this.tone(246.94, 0.65, 'sawtooth', 0.075, this.effectsGain, 0.9, 200);
  }

  repoHorn() {
    this.ensure();
    this.tone(330, 0.13, 'square', 0.07, this.effectsGain, 0);
    this.tone(277, 0.13, 'square', 0.07, this.effectsGain, 0.17);
    this.tone(150, 0.42, 'sawtooth', 0.08, this.effectsGain, 0.36, 95);
  }

  ideaDing() {
    this.ensure();
    this.tone(880, 0.18, 'sine', 0.14, this.effectsGain, 0);
    this.tone(1174.66, 0.22, 'triangle', 0.13, this.effectsGain, 0.08);
    this.tone(1760, 0.38, 'sine', 0.11, this.effectsGain, 0.16);
  }

  jumpWhoosh() {
    this.ensure();
    this.tone(180, 0.24, 'sine', 0.1, this.effectsGain, 0, 680);
    this.noiseBurst(0.14, 0.05, 0.02);
  }

  takeoffFanfare() {
    this.ensure();
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, i) => {
      this.tone(n, 0.26, 'triangle', 0.12, this.effectsGain, i * 0.09);
    });
    this.tone(2637, 0.14, 'sine', 0.05, this.effectsGain, 0.12);
    this.tone(3135, 0.18, 'sine', 0.05, this.effectsGain, 0.22);
    this.noiseBurst(0.26, 0.05, 0.1);
  }

  drop() {
    this.ensure();
    this.tone(210, 0.12, 'sawtooth', 0.1, this.effectsGain, 0, 120);
    this.tone(100, 0.17, 'sine', 0.07, this.effectsGain, 0.03);
  }

  success() {
    this.ensure();
    [523.25, 659.25, 783.99].forEach((note, index) => {
      this.tone(note, 0.18, 'triangle', 0.13, this.effectsGain, index * 0.055);
    });
  }

  miss() {
    this.ensure();
    this.tone(240, 0.2, 'sawtooth', 0.11, this.effectsGain, 0, 180);
    this.tone(170, 0.25, 'sawtooth', 0.09, this.effectsGain, 0.12, 120);
  }

  cloudBump() {
    this.ensure();
    this.noiseBurst(0.16, 0.07, 0);
    this.tone(190, 0.19, 'sine', 0.13, this.effectsGain, 0, 95);
  }

  grinchLaugh() {
    this.ensure();
    [390, 340, 310, 260].forEach((note, idx) => {
      this.tone(note, 0.09, 'sawtooth', 0.075, this.effectsGain, idx * 0.095, note - 35);
    });
  }

  victory() {
    this.ensure();
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((note, index) => {
      this.tone(note, 0.28, 'triangle', 0.12, this.effectsGain, index * 0.11);
    });
  }

  collect(isGold = false) {
    if (!this.canPlay('collect', 85)) return;
    this.ensure();
    if (isGold) {
      this.tone(659.25, 0.13, 'triangle', 0.13);
      this.tone(880, 0.16, 'triangle', 0.12, this.effectsGain, 0.06);
      this.tone(1318.5, 0.24, 'sine', 0.1, this.effectsGain, 0.12);
    } else {
      this.tone(587.33, 0.11, 'triangle', 0.11);
      this.tone(880, 0.14, 'sine', 0.09, this.effectsGain, 0.055);
    }
  }

  powerup() {
    if (!this.canPlay('powerup', 140)) return;
    this.ensure();
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
      this.tone(n, 0.16, 'sine', 0.1, this.effectsGain, i * 0.05);
    });
  }

  shieldBlock() {
    if (!this.canPlay('shield', 180)) return;
    this.ensure();
    this.tone(740, 0.18, 'triangle', 0.12, this.effectsGain, 0, 1180);
    this.tone(440, 0.22, 'sine', 0.09, this.effectsGain, 0.04, 620);
  }

  nearMiss() {
    if (!this.canPlay('nearmiss', 380)) return;
    this.ensure();
    this.tone(420, 0.2, 'sine', 0.075, this.effectsGain, 0, 260);
  }

  achievement() {
    if (!this.canPlay('achievement', 300)) return;
    this.ensure();
    [587.33, 739.99, 880, 1174.66].forEach((n, i) => {
      this.tone(n, 0.2, 'triangle', 0.11, this.effectsGain, i * 0.075);
    });
  }

  doorOpen() {
    if (!this.canPlay('door', 400)) return;
    this.ensure();
    this.tone(180, 0.26, 'sawtooth', 0.04, this.effectsGain, 0, 290);
    this.noiseBurst(0.12, 0.03, 0.08);
  }

  paperShuffle() {
    if (!this.canPlay('paper', 300)) return;
    this.ensure();
    this.noiseBurst(0.09, 0.06, 0);
    this.noiseBurst(0.11, 0.05, 0.12);
  }

  emptyWallet() {
    if (!this.canPlay('wallet', 400)) return;
    this.ensure();
    this.tone(520, 0.14, 'sine', 0.06, this.effectsGain, 0, 310);
    this.noiseBurst(0.09, 0.03, 0.16);
  }

  stomachGrowl() {
    if (!this.canPlay('growl', 500)) return;
    this.ensure();
    this.tone(110, 0.25, 'sawtooth', 0.05, this.effectsGain, 0, 72);
    this.tone(92, 0.22, 'sawtooth', 0.045, this.effectsGain, 0.24, 65);
  }

  santaSigh() {
    if (!this.canPlay('sigh', 500)) return;
    this.ensure();
    this.noiseBurst(0.32, 0.045, 0);
    this.tone(240, 0.34, 'sine', 0.04, this.effectsGain, 0, 145);
  }

  repoEngine() {
    if (!this.canPlay('engine', 500)) return;
    this.ensure();
    this.tone(72, 0.55, 'sawtooth', 0.055, this.effectsGain, 0, 110);
    this.tone(68, 0.45, 'triangle', 0.05, this.effectsGain, 0.48, 86);
  }

  sleighDrag() {
    if (!this.canPlay('drag', 500)) return;
    this.ensure();
    this.noiseBurst(0.45, 0.05, 0);
    this.tone(140, 0.4, 'square', 0.03, this.effectsGain, 0.08, 95);
  }

  reindeerBells() {
    if (!this.canPlay('bells', 300)) return;
    this.ensure();
    [2093, 2637, 2093, 3135, 2637].forEach((n, i) => {
      this.tone(n, 0.09, 'sine', 0.045, this.effectsGain, i * 0.09);
    });
  }

  windRush() {
    if (!this.canPlay('wind', 500)) return;
    this.ensure();
    this.noiseBurst(0.65, 0.05, 0);
    this.tone(220, 0.55, 'sine', 0.03, this.effectsGain, 0, 520);
  }

  helicopterRotor() {
    if (!this.canPlay('chopper', 400)) return;
    this.ensure();
    for (let i = 0; i < 6; i += 1) {
      this.noiseBurst(0.06, 0.055, i * 0.14);
      this.tone(88, 0.07, 'square', 0.025, this.effectsGain, i * 0.14, 64);
    }
  }

  contractTear() {
    if (!this.canPlay('tear', 300)) return;
    this.ensure();
    this.noiseBurst(0.14, 0.11, 0);
    this.noiseBurst(0.18, 0.09, 0.11);
    this.tone(420, 0.12, 'sawtooth', 0.05, this.effectsGain, 0.05, 190);
  }

  fireworkPop() {
    if (!this.canPlay('firework', 220)) return;
    this.ensure();
    this.tone(280, 0.18, 'sine', 0.07, this.effectsGain, 0, 880);
    this.noiseBurst(0.28, 0.08, 0.17);
    this.tone(1320, 0.22, 'triangle', 0.04, this.effectsGain, 0.22, 660);
  }

  santaHoHoHo() {
    if (!this.canPlay('hohoho', 500)) return;
    this.ensure();
    [220, 196, 246.94].forEach((n, i) => {
      this.tone(n, 0.16, 'triangle', 0.11, this.effectsGain, i * 0.22, n * 0.85);
    });
  }

  stopSpeech() {
    this.activeCue = null;
    this.activeOnEnded = null;
    if (this.activeTrack) {
      this.activeTrack.pause();
      this.activeTrack = null;
    }
    Object.values(this.tracks).forEach((el) => {
      if (el) el.pause();
    });
  }

  voice() {
    // Disabled intentionally: only real recorded audio files (Santa Voice.mp3 & Narrator Voice.wav) are used.
  }

  cleanup() {
    this.stopMusic();
    this.stopSpeech();
    if (this.context) {
      this.context.close().catch(() => {});
      this.context = null;
    }
  }
}
