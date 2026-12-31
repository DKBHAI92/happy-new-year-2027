/* ==========================================================================
   ROMANTIC SOUNDTRACK ENGINE (Pure Web Audio API)
   - Starts ONLY after explicit user interaction
   - Lush Bollywood-inspired D Major / B Minor felt piano, warm strings & harp
   - Zero external audio asset dependencies (works offline & online)
   ========================================================================== */

(function (global) {
  'use strict';

  const NOTE_FREQ = {
    E2: 82.41, 'F#2': 92.5, G2: 98.0, A2: 110.0, B2: 123.47,
    'C#3': 138.59, D3: 146.83, E3: 164.81, 'F#3': 185.0, G3: 196.0, A3: 220.0, B3: 246.94,
    'C#4': 277.18, D4: 293.66, E4: 329.63, 'F#4': 369.99, G4: 392.0, A4: 440.0, B4: 493.88,
    'C#5': 554.37, D5: 587.33, E5: 659.25, 'F#5': 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
    D6: 1174.66
  };

  // 8-bar cinematic romantic progression in D Major (Raag Yaman / modern ballad warmth)
  const SCORE_BARS = [
    {
      pad: ['D3', 'A3', 'F#4'],
      arp: ['D3', 'A3', 'E4', 'F#4', 'A4', 'F#4'],
      melody: [
        { step: 0.0, note: 'F#5', dur: 1.6, vel: 0.14 },
        { step: 1.8, note: 'E5', dur: 0.9, vel: 0.11 },
        { step: 2.5, note: 'D5', dur: 1.4, vel: 0.12 }
      ]
    },
    {
      pad: ['C#3', 'A3', 'E4'],
      arp: ['C#3', 'A3', 'E4', 'B4', 'E4', 'A3'],
      melody: [
        { step: 0.4, note: 'E5', dur: 1.5, vel: 0.13 },
        { step: 2.1, note: 'C#5', dur: 1.3, vel: 0.11 }
      ]
    },
    {
      pad: ['B2', 'F#3', 'D4'],
      arp: ['B2', 'F#3', 'A3', 'D4', 'F#4', 'D4'],
      melody: [
        { step: 0.0, note: 'D5', dur: 1.4, vel: 0.14 },
        { step: 1.5, note: 'E5', dur: 0.8, vel: 0.12 },
        { step: 2.2, note: 'F#5', dur: 1.6, vel: 0.14 }
      ]
    },
    {
      pad: ['G2', 'D3', 'B3'],
      arp: ['G2', 'D3', 'B3', 'F#4', 'B3', 'D3'],
      melody: [
        { step: 0.2, note: 'A5', dur: 1.5, vel: 0.13 },
        { step: 1.8, note: 'G5', dur: 0.9, vel: 0.11 },
        { step: 2.6, note: 'F#5', dur: 1.2, vel: 0.12 }
      ]
    },
    {
      pad: ['F#2', 'D3', 'A3'],
      arp: ['F#2', 'D3', 'A3', 'C#4', 'E4', 'A3'],
      melody: [
        { step: 0.0, note: 'E5', dur: 1.7, vel: 0.13 },
        { step: 2.0, note: 'D5', dur: 1.3, vel: 0.11 }
      ]
    },
    {
      pad: ['E2', 'B2', 'G3'],
      arp: ['E2', 'B2', 'G3', 'D4', 'F#4', 'B3'],
      melody: [
        { step: 0.3, note: 'B4', dur: 1.0, vel: 0.11 },
        { step: 1.2, note: 'D5', dur: 1.1, vel: 0.12 },
        { step: 2.3, note: 'E5', dur: 1.4, vel: 0.13 }
      ]
    },
    {
      pad: ['G2', 'D3', 'B3'],
      arp: ['G2', 'D3', 'B3', 'D4', 'F#4', 'A4'],
      melody: [
        { step: 0.0, note: 'G5', dur: 1.4, vel: 0.13 },
        { step: 1.6, note: 'F#5', dur: 1.0, vel: 0.12 },
        { step: 2.5, note: 'E5', dur: 1.2, vel: 0.11 }
      ]
    },
    {
      pad: ['A2', 'E3', 'C#4'],
      arp: ['A2', 'E3', 'G3', 'C#4', 'E4', 'A4'],
      melody: [
        { step: 0.2, note: 'E5', dur: 1.3, vel: 0.12 },
        { step: 1.8, note: 'C#5', dur: 1.6, vel: 0.12 }
      ]
    }
  ];

  const PENTATONIC_CHIMES = ['D5', 'E5', 'F#5', 'A5', 'B5', 'D6'];

  class RomanticAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.reverbSend = null;
      this.isStarted = false;
      this.isMuted = true;
      this.barTimer = null;
      this.barIndex = 0;
      this.barDuration = 3.5; // seconds per bar (~68 BPM lush tempo)
      this.lastBarTime = -10;
      this.listeners = [];
    }

    onStateChange(cb) {
      if (typeof cb === 'function') this.listeners.push(cb);
    }

    notify() {
      this.listeners.forEach((cb) => cb({ isStarted: this.isStarted, isMuted: this.isMuted }));
    }

    initContext() {
      if (this.ctx) return true;
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      // Compressor for silk-smooth dynamic warmth
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, ctx.currentTime);
      compressor.knee.setValueAtTime(24, ctx.currentTime);
      compressor.ratio.setValueAtTime(3.2, ctx.currentTime);
      compressor.attack.setValueAtTime(0.02, ctx.currentTime);
      compressor.release.setValueAtTime(0.3, ctx.currentTime);

      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);

      // Warm concert-hall convolution reverb
      const convolver = ctx.createConvolver();
      convolver.buffer = this.createImpulseResponse(ctx, 3.3, 2.7);

      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.setValueAtTime(2400, ctx.currentTime);

      this.reverbSend = ctx.createGain();
      this.reverbSend.gain.setValueAtTime(0.42, ctx.currentTime);

      this.masterGain.connect(compressor);
      this.reverbSend.connect(convolver);
      convolver.connect(reverbFilter);
      reverbFilter.connect(compressor);
      compressor.connect(ctx.destination);

      return true;
    }

    createImpulseResponse(ctx, duration, decay) {
      const rate = ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const channelData = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          channelData[i] = (Math.random() * 2 - 1) * env;
        }
      }
      return impulse;
    }

    async start() {
      if (!this.initContext()) return false;
      if (this.ctx.state === 'suspended') {
        try {
          await this.ctx.resume();
        } catch (_) {
          return false;
        }
      }

      if (!this.isStarted) {
        this.isStarted = true;
        this.barIndex = 0;
        this.barTimer = global.setInterval(() => {
          if (this.isStarted && !this.isMuted) {
            this.scheduleBar();
          }
        }, this.barDuration * 1000);
      }

      this.unmute();
      return true;
    }

    unmute() {
      if (!this.ctx || !this.masterGain) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.68, now + 1.4);

      if (this.isMuted) {
        this.isMuted = false;
        if (this.isStarted) {
          this.scheduleBar();
        }
      }
      this.notify();
    }

    mute() {
      if (!this.ctx || !this.masterGain) {
        this.isMuted = true;
        this.notify();
        return;
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      this.isMuted = true;
      this.notify();
    }

    async toggle() {
      if (!this.isStarted) {
        await this.start();
        return !this.isMuted;
      }
      if (this.isMuted) {
        this.unmute();
        return true;
      }
      this.mute();
      return false;
    }

    scheduleBar() {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      if (now - this.lastBarTime < this.barDuration * 0.72) return;
      this.lastBarTime = now;

      const bar = SCORE_BARS[this.barIndex % SCORE_BARS.length];
      this.barIndex++;

      const baseTime = this.ctx.currentTime + 0.06;

      // 1. Lush silky string pad
      bar.pad.forEach((note) => {
        this.playStringNote(NOTE_FREQ[note], baseTime, this.barDuration + 0.7, 0.052);
      });

      // 2. Felt piano warm arpeggio
      const stepSpacing = this.barDuration / bar.arp.length;
      bar.arp.forEach((note, idx) => {
        const humanJitter = (Math.random() - 0.5) * 0.018;
        const when = baseTime + idx * stepSpacing + humanJitter;
        this.playFeltPianoNote(NOTE_FREQ[note], when, 2.4, idx === 0 ? 0.14 : 0.105);
      });

      // 3. Expressive lead melody phrase
      bar.melody.forEach((item) => {
        const when = baseTime + item.step;
        this.playFeltPianoNote(NOTE_FREQ[item.note], when, item.dur + 1.1, item.vel, true);
      });
    }

    playFeltPianoNote(freq, startTime, duration, velocity = 0.12, isLead = false) {
      if (!this.ctx || !freq) return;
      const ctx = this.ctx;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const harmonicGain = ctx.createGain();
      harmonicGain.gain.setValueAtTime(isLead ? 0.18 : 0.11, startTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isLead ? 2200 : 1450, startTime);
      filter.frequency.exponentialRampToValueAtTime(420, startTime + Math.min(duration, 2.0));

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 0.028);
      env.gain.exponentialRampToValueAtTime(velocity * 0.42, startTime + 0.45);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc1.connect(filter);
      osc2.connect(harmonicGain);
      harmonicGain.connect(filter);
      filter.connect(env);

      env.connect(this.masterGain);
      env.connect(this.reverbSend);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.05);
      osc2.stop(startTime + duration + 0.05);
    }

    playStringNote(freq, startTime, duration, velocity = 0.05) {
      if (!this.ctx || !freq) return;
      const ctx = this.ctx;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(640, startTime);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, startTime);
      env.gain.linearRampToValueAtTime(velocity, startTime + 1.05);
      env.gain.setValueAtTime(velocity * 0.88, startTime + duration - 0.9);
      env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      [-3.8, 0, 3.8].forEach((cents) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);
        osc.detune.setValueAtTime(cents, startTime);
        osc.connect(filter);
        osc.start(startTime);
        osc.stop(startTime + duration + 0.05);
      });

      filter.connect(env);
      env.connect(this.masterGain);
      env.connect(this.reverbSend);
    }

    playChime(index = 0) {
      if (!this.ctx || this.isMuted || this.ctx.state !== 'running') return;
      const note = PENTATONIC_CHIMES[index % PENTATONIC_CHIMES.length];
      const now = this.ctx.currentTime + 0.01;
      this.playFeltPianoNote(NOTE_FREQ[note], now, 2.2, 0.14, true);
    }

    playRevealFlourish() {
      if (!this.ctx || this.isMuted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime + 0.03;
      ['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5'].forEach((n, idx) => {
        this.playFeltPianoNote(NOTE_FREQ[n], now + idx * 0.085, 2.3, 0.11, true);
      });
    }
  }

  global.LoveAudio = new RomanticAudioEngine();
})(window);
