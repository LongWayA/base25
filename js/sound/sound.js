// @ts-check
/**
 * @copyright Copyright (c) 2026, AnBr75. All rights reserved.
 * @author AnBr75
 * @name sound.js
 * @description Процедурный синтез игровых звуковых эффектов с регулировкой громкости
 */

const sound = {
    /** @type {AudioContext | null} */
    ctx: null,

    /** @type {GainNode | null} */
    masterGain: null,

    /** Общая громкость от 0.0 до 1.0 */
    volume: 0.7,

    /** Флаг отключения звука (Mute) */
    isMuted: false,

    /**
     * Инициализация AudioContext и общего регулятора громкости
     * @returns {{ ctx: AudioContext, output: GainNode } | null}
     */
    getAudioOutput() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
                this.masterGain.connect(this.ctx.destination);
            }
        }
        if (!this.ctx || !this.masterGain) return null;

        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return { ctx: this.ctx, output: this.masterGain };
    },

    /**
     * Установить громкость (от 0.0 до 1.0)
     * @param {number} value
     */
    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, Number(value.toFixed(2))));
        if (this.masterGain && !this.isMuted) {
            this.masterGain.gain.value = this.volume;
        }
    },

    /**
     * Изменить громкость на шаг (например, +0.1 или -0.1)
     * @param {number} delta
     */
    changeVolume(delta) {
        if (this.isMuted && delta > 0) {
            this.isMuted = false;
        }
        this.setVolume(this.volume + delta);
    },

    /**
     * Включить / выключить звук (Mute)
     */
    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain) {
            this.masterGain.gain.value = this.isMuted ? 0 : this.volume;
        }
    },

    /**
     * @param {AudioContext} ctx
     * @param {number} duration
     * @returns {AudioBuffer}
     */
    createNoiseBuffer(ctx, duration) {
        const bufferSize = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    },

    playPlayerShoot() {
        const audio = this.getAudioOutput();
        if (!audio) return;
        const { ctx, output } = audio;
        const now = ctx.currentTime;

        const noise = ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(ctx, 0.25);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, now);
        filter.frequency.exponentialRampToValueAtTime(150, now + 0.22);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.45, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(output); // Подключаем к общему регулятору output!
        noise.start(now);

        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(0.5, now);
        oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.13);

        osc.connect(oscGain);
        oscGain.connect(output); // Подключаем к output!
        osc.start(now);
        osc.stop(now + 0.14);
    },

    /**
     * @param {number} distance
     */
    playEnemyShoot(distance = 1) {
        const audio = this.getAudioOutput();
        if (!audio) return;
        const { ctx, output } = audio;
        const now = ctx.currentTime;

        const volume = Math.max(0.05, Math.min(0.35, 1.5 / Math.max(1, distance)));
        const noise = ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(ctx, 0.18);

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1100, now);
        filter.Q.value = 1.2;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.17);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(output);
        noise.start(now);
    },

    playEnemyHit() {
        const audio = this.getAudioOutput();
        if (!audio) return;
        const { ctx, output } = audio;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.09);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(output);
        osc.start(now);
        osc.stop(now + 0.1);
    },

    playPlayerHurt() {
        const audio = this.getAudioOutput();
        if (!audio) return;
        const { ctx, output } = audio;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.linearRampToValueAtTime(55, now + 0.18);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.19);

        osc.connect(gain);
        gain.connect(output);
        osc.start(now);
        osc.stop(now + 0.2);
    }
};

export { sound };
