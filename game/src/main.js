import { buildCircuit, CIRCUITS, sampleMainAtT, sampleShortcutAtU } from './tracks.js';
import { RACER_ROSTER, computeAiControl } from './ai.js';
import { createKartState, resolveKartCollisions, stepKartPhysics, triggerBoost, applySingleSpinHit } from './physics.js';
import { COMEBACK_ITEMS, spawnItemProjectile, updateProjectilesAndHazards } from './items.js';
import { ChaseCamera, computeViewProjection, updateChaseCamera } from './camera.js';
import { createWebGL2Context } from './gl.js';
import {
SceneRenderer,
renderItemsAndTelegraphs,
renderKartsAndShadows,
renderParticlesAndConfetti,
renderWorld3D,
spawnDriftSparks,
} from './renderer.js';
import { HudRenderer, drawRaceHud } from './hud.js';
import { InputController, bindKeyboardAndMouse, readPlayerControls } from './input.js';
import {
ProceduralAudio,
playBoostBurst,
playCountdownBeep,
playDriftSpark,
playFinishFanfare,
playItemPickup,
playLockOnWarning,
playSingleSpinHit,
updateEngineSynth,
} from './audio.js';
function createRng(seed = 20261223) {
let s = seed >>> 0;
return () => {
s = (s * 1664525 + 1013904223) >>> 0;
return s / 4294967296;
};
}
class SuncrestGame {
constructor() {
this.glCanvas = document.getElementById('gl-canvas');
this.hudCanvas = document.getElementById('hud-canvas');
this.titleOverlay = document.getElementById('title-overlay');
this.pauseOverlay = document.getElementById('pause-overlay');
this.circuitGrid = document.getElementById('circuit-grid');
this.playBtn = document.getElementById('play-btn');
this.muteBtn = document.getElementById('mute-btn');
this.resumeBtn = document.getElementById('resume-btn');
this.restartBtn = document.getElementById('restart-btn');
this.menuBtn = document.getElementById('menu-btn');
this.gl = createWebGL2Context(this.glCanvas);
this.renderer = new SceneRenderer(this.gl);
this.hud = new HudRenderer(this.hudCanvas);
this.camera = new ChaseCamera();
this.input = new InputController();
this.audio = new ProceduralAudio();
this.circuitIndex = 0;
this.circuit = null;
this.karts = [];
this.player = null;
this.projectiles = [];
this.hazards = [];
this.particles = [];
this.skids = [];
this.confetti = [];
this.nextId = 1;
this.rng = createRng();
this.mode = 'title';
this.countdownVal = 3.0;
this.lastBeep = 4;
this.raceTime = 0;
this.time = 0;
this.lastFrame = 0;
this.accum = 0;
this.showLockAlert = false;
this.externalControl = null;
this.frozen = false;
this.buildCircuitCards();
this.bindUi();
this.resize();
window.addEventListener('resize', () => this.resize());
this.loadCircuit(0, 'title');
this.exposeAutomationHook();
this.lastFrame = performance.now();
requestAnimationFrame((ts) => this.loop(ts));
}
buildCircuitCards() {
this.circuitGrid.innerHTML = '';
CIRCUITS.forEach((c, idx) => {
const btn = document.createElement('button');
btn.className = `circuit-tile${idx === this.circuitIndex ? ' active' : ''}`;
btn.innerHTML = `
<span class="circuit-badge" style="background:${c.accent}">${c.theme}</span>
<div class="circuit-name">${c.name}</div>
<div class="circuit-desc">${c.summary}</div>
`;
btn.addEventListener('click', () => {
this.audio.unlock();
this.loadCircuit(idx, 'title');
});
this.circuitGrid.appendChild(btn);
});
}
bindUi() {
bindKeyboardAndMouse(this.input, this.hudCanvas, (action, payload) => {
this.audio.unlock();
if (action === 'pause' && (this.mode === 'racing' || this.mode === 'paused')) {
this.setMode(this.mode === 'paused' ? 'racing' : 'paused');
} else if (action === 'restart' && this.mode !== 'title') {
this.loadCircuit(this.circuitIndex, 'countdown');
} else if (action === 'mute') {
this.toggleMute();
} else if (action === 'circuit') {
this.loadCircuit(payload, this.mode === 'title' ? 'title' : 'countdown');
} else if (action === 'canvasClick' && this.mode === 'finished') {
const rect = this.hudCanvas.getBoundingClientRect();
const cx = ((payload.clientX - rect.left) / Math.max(1, rect.width)) * this.hudCanvas.width;
const cy = ((payload.clientY - rect.top) / Math.max(1, rect.height)) * this.hudCanvas.height;
for (const b of this.hud.buttons) {
if (cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h) {
if (b.action === 'restart') this.loadCircuit(this.circuitIndex, 'countdown');
if (b.action === 'next') this.loadCircuit((this.circuitIndex + 1) % CIRCUITS.length, 'countdown');
}
}
}
});
this.playBtn.addEventListener('click', () => {
this.audio.unlock();
this.loadCircuit(this.circuitIndex, 'countdown');
});
this.muteBtn.addEventListener('click', () => this.toggleMute());
this.resumeBtn.addEventListener('click', () => this.setMode('racing'));
this.restartBtn.addEventListener('click', () => this.loadCircuit(this.circuitIndex, 'countdown'));
this.menuBtn.addEventListener('click', () => this.loadCircuit(this.circuitIndex, 'title'));
}
toggleMute() {
this.audio.setMuted(!this.audio.muted);
this.muteBtn.textContent = `SOUND: ${this.audio.muted ? 'OFF' : 'ON'}`;
}
resize() {
const w = Math.max(640, window.innerWidth);
const h = Math.max(360, window.innerHeight);
this.glCanvas.width = w;
this.glCanvas.height = h;
this.hudCanvas.width = w;
this.hudCanvas.height = h;
}
setMode(mode) {
this.mode = mode;
this.titleOverlay.classList.toggle('hidden', mode !== 'title');
this.pauseOverlay.classList.toggle('hidden', mode !== 'paused');
}
loadCircuit(idx, startMode = 'countdown') {
this.circuitIndex = ((idx % CIRCUITS.length) + CIRCUITS.length) % CIRCUITS.length;
[...this.circuitGrid.children].forEach((el, i) => el.classList.toggle('active', i === this.circuitIndex));
this.circuit = buildCircuit(this.circuitIndex);
this.renderer.loadCircuit(this.circuit);
this.rng = createRng(20261223 + this.circuitIndex * 777);
this.karts = RACER_ROSTER.map((r, i) => createKartState(r, i, this.circuit, i === 0));
this.player = this.karts[0];
this.projectiles = [];
this.hazards = [];
this.particles = [];
this.skids = [];
this.confetti = [];
this.countdownVal = 3.0;
this.lastBeep = 4;
this.raceTime = 0;
this.showLockAlert = false;
this.setMode(startMode);
this.camera.snapBehind(this.player, 12, 5.4, 14);
updateChaseCamera(this.camera, this.player, startMode, this.time, 1);
}
spawnConfettiBurst(count = 140) {
const colors = [
[0.95, 0.25, 0.28], [0.98, 0.78, 0.14], [0.16, 0.85, 0.96],
[0.96, 0.34, 0.76], [0.14, 0.84, 0.56], [0.98, 0.98, 1.0],
];
for (let i = 0; i < count; i++) {
const col = colors[i % colors.length];
this.confetti.push({
x: (this.rng() - 0.5) * 44,
y: 3.5 + this.rng() * 16,
z: -24 + this.rng() * 34,
vx: (this.rng() - 0.5) * 3.5,
vy: -1.6 - this.rng() * 2.2,
vz: (this.rng() - 0.5) * 3.5,
rx: this.rng() * 6,
ry: this.rng() * 6,
rz: this.rng() * 6,
scale: 0.75 + this.rng() * 0.9,
r: col[0], g: col[1], b: col[2],
});
}
}
updateRanks() {
const ordered = [...this.karts].sort((a, b) => {
if (a.finished && b.finished) return a.finishTime - b.finishTime;
if (a.finished) return -1;
if (b.finished) return 1;
return b.totalProgress - a.totalProgress;
});
ordered.forEach((k, i) => { k.rank = i + 1; });
}
step(dt) {
this.time += dt;
if (this.mode === 'paused') return;
if (this.mode === 'countdown') {
this.countdownVal = Math.max(0, this.countdownVal - dt);
const sec = Math.ceil(this.countdownVal);
if (sec < this.lastBeep) {
this.lastBeep = sec;
playCountdownBeep(this.audio, sec === 0);
}
if (this.countdownVal <= 0) this.setMode('racing');
updateChaseCamera(this.camera, this.player, this.mode, this.time, dt);
return;
}
if (this.mode === 'racing') {
this.raceTime += dt;
for (const k of this.karts) {
const ctrl = k.isPlayer
? (this.externalControl || readPlayerControls(this.input))
: computeAiControl(k, this.circuit, this.karts, this.player, dt);
k.speedScale = k.isPlayer ? 1.04 : (ctrl.speedScale || 1.0);
if (ctrl.useItem && k.item) {
const used = k.item;
k.item = null;
spawnItemProjectile(k, used, this.karts, this, {
onBoost: (who, tier) => { if (who.isPlayer) playBoostBurst(this.audio, tier); },
onLockOn: (tgt) => { if (tgt && tgt.isPlayer) playLockOnWarning(this.audio); },
});
}
stepKartPhysics(k, ctrl, this.circuit, dt, {
onSparkTier: (who, tier) => { if (who.isPlayer) playDriftSpark(this.audio, tier); },
onBoostRelease: (who, tier) => { if (who.isPlayer) playBoostBurst(this.audio, tier); },
onBoostPad: (who) => { if (who.isPlayer) playBoostBurst(this.audio, 3); },
onLap: (who) => {
if (who.lap > this.circuit.def.laps && !who.finished) {
who.finished = true;
who.finishTime = this.raceTime;
if (who.isPlayer) {
this.setMode('finished');
playFinishFanfare(this.audio);
this.spawnConfettiBurst(160);
}
}
},
});
if (k.skidActive) {
const fx = Math.sin(k.heading), fz = -Math.cos(k.heading);
const rx = Math.cos(k.heading), rz = Math.sin(k.heading);
for (const s of [-0.95, 0.95]) {
this.skids.push({
x: k.x + rx * s - fx * 1.15,
y: k.groundY,
z: k.z + rz * s - fz * 1.15,
yaw: k.heading,
len: Math.max(0.8, k.speed * dt * 2.2),
alpha: 0.58,
});
}
if (k.driftTier > 0) spawnDriftSparks(this.particles, k, k.driftTier >= 3 ? 4 : 2, k.driftTier, this.rng);
}
}
resolveKartCollisions(this.karts);
updateProjectilesAndHazards(this, this.circuit, this.karts, dt, {
onPickup: (k) => { if (k.isPlayer) playItemPickup(this.audio); },
onHit: (k) => { if (k.isPlayer) playSingleSpinHit(this.audio); },
});
this.updateRanks();
updateEngineSynth(this.audio, this.player.speed / 60, true);
} else if (this.mode === 'finished') {
updateEngineSynth(this.audio, 0, false);
for (const c of this.confetti) {
c.x += c.vx * dt;
c.y += c.vy * dt;
c.z += c.vz * dt;
c.rx += dt * 3.1;
c.ry += dt * 2.4;
if (c.y < 0.2) c.y = 14 + this.rng() * 6;
}
}
for (let i = this.particles.length - 1; i >= 0; i--) {
const p = this.particles[i];
p.life -= dt;
if (p.life <= 0) { this.particles.splice(i, 1); continue; }
p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
p.vy -= 18 * dt;
}
if (this.skids.length > 260) this.skids.splice(0, this.skids.length - 260);
for (let i = this.skids.length - 1; i >= 0; i--) {
this.skids[i].alpha -= dt * 0.08;
if (this.skids[i].alpha <= 0.02) this.skids.splice(i, 1);
}
updateChaseCamera(this.camera, this.player, this.mode, this.time, dt);
}
render() {
const aspect = this.glCanvas.width / Math.max(1, this.glCanvas.height);
const { vp } = computeViewProjection(this.camera, aspect);
renderWorld3D(this.renderer, vp, this.camera, this.time, this.mode, this.countdownVal);
renderKartsAndShadows(this.renderer, vp, this.karts, this.skids, this.time);
renderItemsAndTelegraphs(this.renderer, vp, this.circuit, this, this.karts, this.time);
renderParticlesAndConfetti(this.renderer, vp, this.camera, this.particles, this.confetti);
drawRaceHud(this.hud, this);
}
loop(ts) {
const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrame) / 1000));
this.lastFrame = ts;
if (!this.frozen) {
this.accum += dt;
while (this.accum >= 1 / 60) {
this.step(1 / 60);
this.accum -= 1 / 60;
}
this.render();
}
requestAnimationFrame((next) => this.loop(next));
}
exposeAutomationHook() {
window.__SUNCREST__ = {
listCircuits: () => CIRCUITS.map((c) => c.id),
startRace: (idx = 0) => this.loadCircuit(idx, 'countdown'),
setFrozen: (f) => { this.frozen = !!f; if (f) this.render(); },
advance: (steps = 1, ctrl = null) => {
this.externalControl = ctrl;
for (let i = 0; i < steps; i++) this.step(1 / 60);
this.externalControl = null;
this.render();
},
placeOnTrack: (kartIndex, t, lat = 0, lap = 1) => {
const k = this.karts[kartIndex];
const s = sampleMainAtT(this.circuit.samples, t);
k.x = s.x + s.rx * lat;
k.y = s.y;
k.groundY = s.y;
k.z = s.z + s.rz * lat;
k.heading = Math.atan2(s.fx, -s.fz);
k.trackT = t;
k.lastTrackT = t;
k.lap = lap;
k.maxCheckpoint = Math.min(3, Math.floor(t * 4));
k.totalProgress = (lap - 1) + (t > 0.8 && k.maxCheckpoint === 0 ? t - 1 : t);
this.updateRanks();
},
placeOnShortcut: (kartIndex, u, lat = 0, lap = 2) => {
const k = this.karts[kartIndex];
const s = sampleShortcutAtU(this.circuit.shortcut.samples, u);
k.x = s.x + s.rx * lat;
k.y = s.y;
k.groundY = s.y;
k.z = s.z + s.rz * lat;
k.heading = Math.atan2(s.fx, -s.fz);
k.onShortcut = true;
k.shortcutU = u;
k.lap = lap;
k.trackT = this.circuit.shortcut.entryT + (this.circuit.shortcut.exitT - this.circuit.shortcut.entryT) * u;
k.totalProgress = (lap - 1) + k.trackT;
this.updateRanks();
},
sampleShortcutAtU: (u) => sampleShortcutAtU(this.circuit.shortcut.samples, u),
setShotState: (fn) => {
fn({
game: this,
karts: this.karts,
player: this.player,
circuit: this.circuit,
camera: this.camera,
triggerBoost,
applySingleSpinHit,
spawnItemProjectile,
spawnDriftSparks: (k, count, tier) => spawnDriftSparks(this.particles, k, count, tier, this.rng),
});
this.updateRanks();
this.render();
},
getState: () => ({
mode: this.mode,
circuit: this.circuit?.def.id,
lap: this.player?.lap,
rank: this.player?.rank,
speedKmh: this.player ? Math.round(this.player.speed * 3.82) : 0,
item: this.player?.item,
driftTier: this.player?.driftTier,
boostTimer: this.player?.boostTimer,
projectiles: this.projectiles.length,
hazards: this.hazards.length,
}),
};
}
}
window.addEventListener('DOMContentLoaded', () => {
new SuncrestGame();
});
