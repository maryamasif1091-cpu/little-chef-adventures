/**
 * SoundSystem.js
 * ------------------------------------------------------------------
 * All sound effects and the background music are synthesised live
 * with the Web Audio API — no audio files to download.
 *
 * Browsers block audio until the player interacts, so main.js calls
 * Sound.unlock() on the first click/tap.
 *
 * Want real recordings instead? Put files in public/assets/sounds/
 * and load them with this.load.audio() in BootScene.
 */
import { loadSave, updateSave } from './StorageSystem.js';

class SoundSystem {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.musicOn = true;
        this.musicTimer = null;
        this.sizzleNode = null;
    }

    /** Create / resume the AudioContext (must happen after a user gesture). */
    unlock() {
        const save = loadSave();
        this.enabled = save.sound;
        this.musicOn = save.music;
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            this.ctx = new AC();
            this.master = this.ctx.createGain();
            this.master.gain.value = 0.9;
            this.master.connect(this.ctx.destination);
            this.sfx = this.ctx.createGain(); this.sfx.connect(this.master);
            this.music = this.ctx.createGain(); this.music.gain.value = 0.5; this.music.connect(this.master);
            this.noiseBuffer = this.makeNoise();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.sfx.gain.value = this.enabled ? 1 : 0;
        if (this.musicOn && this.enabled) this.startMusic();
    }

    get ready() { return !!this.ctx && this.enabled; }

    makeNoise() {
        const len = this.ctx.sampleRate * 1.5;
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        return buf;
    }

    /* ---------- low level building blocks ---------- */

    tone(freq, dur = 0.15, o = {}) {
        if (!this.ready) return;
        const t = this.ctx.currentTime + (o.delay || 0);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = o.type || 'sine';
        osc.frequency.setValueAtTime(freq, t);
        if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(o.vol ?? 0.2, t + (o.attack ?? 0.01));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(g); g.connect(o.bus || this.sfx);
        osc.start(t); osc.stop(t + dur + 0.05);
    }

    noise(dur = 0.1, o = {}) {
        if (!this.ready) return;
        const t = this.ctx.currentTime + (o.delay || 0);
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const f = this.ctx.createBiquadFilter();
        f.type = o.filter || 'bandpass';
        f.frequency.value = o.freq || 1200;
        f.Q.value = o.q || 1;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(o.vol ?? 0.3, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(f); f.connect(g); g.connect(this.sfx);
        src.start(t, Math.random()); src.stop(t + dur + 0.05);
    }

    /* ---------- game sound effects ---------- */

    click() { this.tone(660, 0.08, { type: 'triangle', vol: 0.18 }); this.tone(990, 0.06, { type: 'sine', vol: 0.1, delay: 0.03 }); }
    hover() { this.tone(880, 0.04, { type: 'sine', vol: 0.05 }); }
    pop() { this.tone(420, 0.12, { type: 'sine', vol: 0.25, slideTo: 900 }); }
    drop() { this.tone(600, 0.14, { type: 'sine', vol: 0.2, slideTo: 260 }); }
    chop() { this.noise(0.07, { freq: 2500, q: 0.8, vol: 0.5 }); this.tone(180, 0.06, { type: 'square', vol: 0.06 }); }
    miss() { this.tone(200, 0.2, { type: 'sawtooth', vol: 0.08, slideTo: 120 }); }
    stir() { this.noise(0.12, { freq: 500, q: 2, vol: 0.12, filter: 'lowpass' }); }
    bubble() { this.tone(300 + Math.random() * 300, 0.08, { type: 'sine', vol: 0.06, slideTo: 700 }); }
    whoosh() { this.noise(0.3, { freq: 900, q: 0.6, vol: 0.18 }); }
    ding() { this.tone(1046, 0.5, { type: 'triangle', vol: 0.2 }); this.tone(1568, 0.6, { type: 'sine', vol: 0.12, delay: 0.05 }); }
    coin() { this.tone(988, 0.08, { type: 'square', vol: 0.07 }); this.tone(1319, 0.25, { type: 'square', vol: 0.07, delay: 0.08 }); }
    eat() { this.noise(0.09, { freq: 700, q: 1.5, vol: 0.3 }); this.noise(0.07, { freq: 600, q: 1.5, vol: 0.25, delay: 0.12 }); }
    fail() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', vol: 0.15, delay: i * 0.15 })); }
    success() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.3, { type: 'triangle', vol: 0.16, delay: i * 0.09 })); }
    fanfare() {
        [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.32, { type: 'triangle', vol: 0.16, delay: i * 0.11 }));
    }
    star(i = 0) { this.tone(784 * Math.pow(1.26, i), 0.35, { type: 'triangle', vol: 0.18 }); }

    /** Continuous frying sound; level 0..1 controls loudness. */
    setSizzle(level) {
        if (!this.ready) { this.stopSizzle(); return; }
        if (!this.sizzleNode) {
            const src = this.ctx.createBufferSource();
            src.buffer = this.noiseBuffer; src.loop = true;
            const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3000;
            const g = this.ctx.createGain(); g.gain.value = 0;
            src.connect(f); f.connect(g); g.connect(this.sfx);
            src.start();
            this.sizzleNode = { src, g };
        }
        this.sizzleNode.g.gain.setTargetAtTime(Math.max(0, level) * 0.12, this.ctx.currentTime, 0.1);
    }

    stopSizzle() {
        if (this.sizzleNode) {
            try { this.sizzleNode.src.stop(); } catch (e) { /* already stopped */ }
            this.sizzleNode = null;
        }
    }

    /* ---------- background music (tiny looping tune) ---------- */

    startMusic() {
        if (!this.ctx || this.musicTimer || !this.musicOn || !this.enabled) return;
        const bpm = 112, step = 60 / bpm / 2;
        const melody = [659, 0, 784, 659, 587, 0, 523, 587, 659, 0, 784, 880, 784, 0, 659, 0,
            587, 0, 659, 587, 523, 0, 440, 523, 587, 0, 659, 587, 523, 0, 0, 0];
        const bass = [131, 196, 165, 196, 147, 220, 175, 220];
        let i = 0;
        let next = this.ctx.currentTime + 0.1;
        this.musicTimer = setInterval(() => {
            while (next < this.ctx.currentTime + 0.3) {
                const n = melody[i % melody.length];
                const t = next - this.ctx.currentTime;
                if (n) this.tone(n, step * 1.6, { type: 'triangle', vol: 0.05, delay: t, bus: this.music });
                if (i % 2 === 0) this.tone(bass[(i / 2) % bass.length], step * 1.8, { type: 'sine', vol: 0.07, delay: t, bus: this.music });
                if (i % 4 === 2) this.tone(2000, 0.03, { type: 'square', vol: 0.012, delay: t, bus: this.music });
                next += step;
                i++;
            }
        }, 80);
    }

    stopMusic() {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
    }

    toggleSound() {
        this.enabled = !this.enabled;
        updateSave({ sound: this.enabled });
        if (this.sfx) this.sfx.gain.value = this.enabled ? 1 : 0;
        if (!this.enabled) { this.stopMusic(); this.stopSizzle(); } else if (this.musicOn) this.startMusic();
        return this.enabled;
    }
}

// One shared instance for the whole game.
export const Sound = new SoundSystem();
