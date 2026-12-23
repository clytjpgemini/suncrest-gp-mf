export class ProceduralAudio {
constructor() {
this.ctx = null;
this.engineOsc = null;
this.engineGain = null;
this.muted = false;
this.ready = false;
}
unlock() {
if (this.ready) return;
try {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
this.ctx = new AC();
this.engineOsc = this.ctx.createOscillator();
this.engineGain = this.ctx.createGain();
this.engineOsc.type = 'sawtooth';
const filter = this.ctx.createBiquadFilter();
filter.type = 'lowpass';
filter.frequency.value = 320;
this.engineGain.gain.value = 0.0;
this.engineOsc.connect(filter);
filter.connect(this.engineGain);
this.engineGain.connect(this.ctx.destination);
this.engineOsc.start();
this.ready = true;
} catch {
this.ready = false;
}
}
setMuted(m) {
this.muted = m;
if (this.engineGain && m) this.engineGain.gain.value = 0;
}
}
function tone(audio, freq, endFreq, dur, type = 'triangle', vol = 0.08, delay = 0) {
if (!audio.ready || audio.muted || !audio.ctx) return;
const now = audio.ctx.currentTime + delay;
const osc = audio.ctx.createOscillator();
const gain = audio.ctx.createGain();
osc.type = type;
osc.frequency.setValueAtTime(freq, now);
if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
gain.gain.setValueAtTime(vol, now);
gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
osc.connect(gain);
gain.connect(audio.ctx.destination);
osc.start(now);
osc.stop(now + dur + 0.02);
}
export function updateEngineSynth(audio, speedRatio, active) {
if (!audio.ready || !audio.engineOsc || !audio.engineGain || !audio.ctx) return;
const targetFreq = 68 + Math.max(0, Math.min(1.8, speedRatio)) * 145;
const targetGain = (!audio.muted && active) ? 0.026 + Math.min(0.024, speedRatio * 0.018) : 0;
const now = audio.ctx.currentTime;
audio.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
audio.engineGain.gain.setTargetAtTime(targetGain, now, 0.08);
}
export function playDriftSpark(audio, tier) {
const freqs = [0, 540, 720, 960];
tone(audio, freqs[tier] || 540, (freqs[tier] || 540) * 1.35, 0.12, 'triangle', 0.07);
}
export function playBoostBurst(audio, tier = 2) {
tone(audio, 180, 620 + tier * 90, 0.28, 'sawtooth', 0.08);
tone(audio, 420, 960, 0.22, 'triangle', 0.05, 0.03);
}
export function playItemPickup(audio) {
tone(audio, 520, 520, 0.08, 'sine', 0.07, 0);
tone(audio, 680, 680, 0.08, 'sine', 0.07, 0.06);
tone(audio, 880, 880, 0.12, 'triangle', 0.07, 0.12);
}
export function playLockOnWarning(audio) {
tone(audio, 980, 980, 0.07, 'square', 0.05, 0);
tone(audio, 1280, 1280, 0.08, 'square', 0.05, 0.11);
}
export function playSingleSpinHit(audio) {
tone(audio, 280, 85, 0.36, 'sawtooth', 0.11);
tone(audio, 640, 220, 0.25, 'triangle', 0.06, 0.05);
}
export function playCountdownBeep(audio, go = false) {
if (go) tone(audio, 880, 1046, 0.28, 'triangle', 0.10);
else tone(audio, 440, 440, 0.14, 'triangle', 0.08);
}
export function playFinishFanfare(audio) {
[523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
tone(audio, f, f, 0.26, 'triangle', 0.09, idx * 0.11);
});
}
