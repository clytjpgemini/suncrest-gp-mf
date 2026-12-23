import { queryTrackSurface, sampleMainAtT } from './tracks.js';
export const DRIFT_TIERS = [
{ tier: 0, time: 0.0, boost: 0.0, bonus: 0.0, label: '', color: '#94a3b8', rgb: [0.6, 0.7, 0.8] },
{ tier: 1, time: 0.55, boost: 0.95, bonus: 22, label: 'CYAN', color: '#22d3ee', rgb: [0.13, 0.83, 0.93] },
{ tier: 2, time: 1.25, boost: 1.45, bonus: 30, label: 'GOLD', color: '#fbbf24', rgb: [0.98, 0.75, 0.14] },
{ tier: 3, time: 2.05, boost: 2.05, bonus: 38, label: 'MAGENTA', color: '#f472b6', rgb: [0.96, 0.30, 0.82] },
];
export const KART_RADIUS = 1.65;
export const BASE_TOP_SPEED = 60; // Displayed ~228 KM/H; boosts reach 270–310 KM/H!
export const DISPLAY_KMH_SCALE = 3.82;
export function createKartState(racer, index, circuit, isPlayer = false) {
const row = Math.floor(index / 2);
const col = index % 2;
const gridOffsetS = 10 + row * 7.6 + col * 1.4;
const t = ((1 - gridOffsetS / circuit.length) % 1 + 1) % 1;
const s = sampleMainAtT(circuit.samples, t);
const lat = (col === 0 ? -1 : 1) * 4.4;
const heading = Math.atan2(s.fx, -s.fz);
return {
id: racer.id,
name: racer.name,
index,
racer,
isPlayer,
x: s.x + s.rx * lat,
y: s.y,
z: s.z + s.rz * lat,
vx: 0,
vz: 0,
vy: 0,
groundY: s.y,
nx: s.ux,
ny: s.uy,
nz: s.uz,
heading,
speed: 0,
steerInput: 0,
wheelAngle: 0,
wheelSpin: 0,
visualRoll: 0,
visualPitch: 0,
hopY: 0,
hopVy: 0,
drifting: false,
driftDir: 0,
driftTime: 0,
driftTier: 0,
driftWasDown: false,
boostTimer: 0,
boostStrength: 0,
boostColorTier: 1,
overdriveTimer: 0,
shieldTimer: 0,
hitSpinTimer: 0,
hitSpinAngle: 0,
hitInvulnTimer: 0,
dizzyTimer: 0,
shockwaveTimer: 0,
lockOnTimer: 0,
item: null,
itemCooldown: 0,
trackT: t,
lastTrackT: t,
maxCheckpoint: 0,
lap: 1,
totalProgress: (t > 0.8 ? t - 1 : t),
rank: index + 1,
finished: false,
finishTime: 0,
onShortcut: false,
shortcutU: 0,
shortcutCooldown: 0,
shortcutsTaken: 0,
boostsTriggered: 0,
skidActive: false,
scarfPhase: index * 1.1,
exhaustFlame: 0,
speedScale: 1,
padCooldown: 0,
};
}
export function triggerBoost(kart, duration, strength, tier = 2) {
kart.boostTimer = Math.max(kart.boostTimer, duration);
kart.boostStrength = Math.max(kart.boostStrength, strength);
kart.boostColorTier = Math.max(kart.boostColorTier, tier);
kart.exhaustFlame = 1.0;
kart.boostsTriggered++;
}
export function applySingleSpinHit(kart) {
if (kart.hitInvulnTimer > 0 || kart.overdriveTimer > 0) return false;
if (kart.shieldTimer > 0) {
kart.shieldTimer = 0;
kart.shockwaveTimer = 0.65;
kart.hitInvulnTimer = 0.8;
return false;
}
kart.hitSpinTimer = 0.85; // EXACTLY one crisp 360-degree yaw spin!
kart.hitSpinAngle = 0;
kart.hitInvulnTimer = 1.65;
kart.dizzyTimer = 1.15;
kart.shockwaveTimer = 0.72;
kart.speed *= 0.42;
kart.drifting = false;
kart.driftTime = 0;
kart.driftTier = 0;
return true;
}
export function updateDriftMiniTurbo(kart, ctrl, dt, onSparkTier, onBoostRelease) {
const pressed = ctrl.drift && !kart.driftWasDown;
kart.driftWasDown = ctrl.drift;
if (kart.hitSpinTimer > 0) {
kart.drifting = false;
kart.driftTime = 0;
kart.driftTier = 0;
return;
}
if (pressed && kart.hopY <= 0.01 && kart.speed > 18) {
kart.hopVy = 11.5;
if (Math.abs(ctrl.steer) > 0.12) {
kart.drifting = true;
kart.driftDir = Math.sign(ctrl.steer);
kart.driftTime = 0;
kart.driftTier = 0;
}
}
if (ctrl.drift && kart.drifting && kart.speed > 20) {
const turnBonus = Math.sign(ctrl.steer) === kart.driftDir ? 1.28 : 0.78;
kart.driftTime += dt * turnBonus;
let newTier = 0;
for (let i = 1; i < DRIFT_TIERS.length; i++) {
if (kart.driftTime >= DRIFT_TIERS[i].time) newTier = i;
}
if (newTier > kart.driftTier) {
kart.driftTier = newTier;
if (onSparkTier) onSparkTier(kart, newTier);
}
} else if (kart.drifting) {
if (kart.driftTier > 0) {
const info = DRIFT_TIERS[kart.driftTier];
triggerBoost(kart, info.boost, info.bonus, kart.driftTier);
if (onBoostRelease) onBoostRelease(kart, kart.driftTier);
}
kart.drifting = false;
kart.driftDir = 0;
kart.driftTime = 0;
kart.driftTier = 0;
}
}
export function stepKartPhysics(kart, ctrl, circuit, dt, callbacks = {}) {
kart.padCooldown = Math.max(0, kart.padCooldown - dt);
kart.shortcutCooldown = Math.max(0, kart.shortcutCooldown - dt);
kart.hitInvulnTimer = Math.max(0, kart.hitInvulnTimer - dt);
kart.dizzyTimer = Math.max(0, kart.dizzyTimer - dt);
kart.shockwaveTimer = Math.max(0, kart.shockwaveTimer - dt);
kart.lockOnTimer = Math.max(0, kart.lockOnTimer - dt);
kart.shieldTimer = Math.max(0, kart.shieldTimer - dt);
kart.overdriveTimer = Math.max(0, kart.overdriveTimer - dt);
kart.boostTimer = Math.max(0, kart.boostTimer - dt);
if (kart.boostTimer <= 0 && kart.overdriveTimer <= 0) {
kart.boostStrength *= Math.pow(0.08, dt);
}
kart.exhaustFlame = Math.max(kart.boostTimer > 0 || kart.overdriveTimer > 0 ? 0.92 : 0, kart.exhaustFlame - dt * 2.8);
kart.steerInput = ctrl.steer;
kart.wheelAngle += (ctrl.steer * 0.45 - kart.wheelAngle) * Math.min(1, dt * 12);
if (kart.hitSpinTimer > 0) {
kart.hitSpinTimer = Math.max(0, kart.hitSpinTimer - dt);
const u = 1 - kart.hitSpinTimer / 0.85;
kart.hitSpinAngle = Math.min(Math.PI * 2, (1 - Math.pow(1 - u, 2.2)) * Math.PI * 2);
} else {
kart.hitSpinAngle = 0;
}
if (kart.hopY > 0 || kart.hopVy > 0) {
kart.hopY += kart.hopVy * dt;
kart.hopVy -= 42 * dt;
if (kart.hopY <= 0) {
kart.hopY = 0;
kart.hopVy = 0;
}
}
updateDriftMiniTurbo(kart, ctrl, dt, callbacks.onSparkTier, callbacks.onBoostRelease);
const surf = queryTrackSurface(circuit, kart.x, kart.z, kart.trackT);
const wasOnShortcut = kart.onShortcut;
kart.onShortcut = surf.onShortcut;
if (surf.onShortcut) {
kart.shortcutU = surf.u;
if (!wasOnShortcut && kart.shortcutCooldown <= 0) {
kart.shortcutsTaken++;
kart.shortcutCooldown = 4.0;
}
}
const overdriveBonus = kart.overdriveTimer > 0 ? 18 : 0;
const activeBoost = kart.boostTimer > 0 ? kart.boostStrength : overdriveBonus;
const offRoadMult = surf.offRoad && kart.overdriveTimer <= 0 && activeBoost < 10 ? 0.64 : 1.0;
const targetTop = (BASE_TOP_SPEED * (kart.speedScale || 1) + activeBoost) * offRoadMult;
const accel = ctrl.throttle > 0 ? (activeBoost > 5 ? 62 : 38) : 0;
const braking = ctrl.brake > 0 ? 44 : 0;
if (kart.hitSpinTimer <= 0) {
if (ctrl.throttle > 0) {
kart.speed += accel * ctrl.throttle * dt;
} else if (ctrl.brake > 0) {
kart.speed -= braking * ctrl.brake * dt;
} else {
kart.speed *= Math.pow(0.42, dt);
}
if (kart.speed > targetTop) kart.speed += (targetTop - kart.speed) * Math.min(1, dt * 4.5);
if (kart.speed < -12) kart.speed = -12;
}
const turnSpeed = kart.drifting
? (kart.driftDir * 1.42 + ctrl.steer * 0.78)
: ctrl.steer * 1.95 * (0.45 + 0.55 * Math.min(1, Math.abs(kart.speed) / 36));
const reverseFlip = kart.speed < -0.5 ? -1 : 1;
if (kart.hitSpinTimer <= 0) {
kart.heading += turnSpeed * dt * reverseFlip;
}
const fx = Math.sin(kart.heading);
const fz = -Math.cos(kart.heading);
const driftSlip = kart.drifting ? kart.driftDir * 0.19 : 0;
const moveYaw = kart.heading - driftSlip;
const mvx = Math.sin(moveYaw) * kart.speed;
const mvz = -Math.cos(moveYaw) * kart.speed;
const grip = kart.drifting ? 6.5 : 10.5;
kart.vx += (mvx - kart.vx) * Math.min(1, dt * grip);
kart.vz += (mvz - kart.vz) * Math.min(1, dt * grip);
kart.x += kart.vx * dt;
kart.z += kart.vz * dt;
const post = queryTrackSurface(circuit, kart.x, kart.z, surf.t);
if (Math.abs(post.lat) > post.wallLimit) {
const clampedLat = Math.sign(post.lat) * post.wallLimit;
kart.x = post.x + post.rx * clampedLat;
kart.z = post.z + post.rz * clampedLat;
kart.speed *= 0.90;
const bounce = -Math.sign(post.lat) * 2.2;
kart.vx += post.rx * bounce;
kart.vz += post.rz * bounce;
}
kart.groundY += (post.y - kart.groundY) * Math.min(1, dt * 16);
kart.y = kart.groundY + kart.hopY;
kart.nx += (post.ux - kart.nx) * Math.min(1, dt * 12);
kart.ny += (post.uy - kart.ny) * Math.min(1, dt * 12);
kart.nz += (post.uz - kart.nz) * Math.min(1, dt * 12);
const targetRoll = (kart.drifting ? kart.driftDir * 0.22 : ctrl.steer * 0.10) * Math.min(1, kart.speed / 30);
kart.visualRoll += (targetRoll - kart.visualRoll) * Math.min(1, dt * 10);
const targetPitch = (activeBoost > 10 ? -0.055 : 0) + Math.max(-0.08, Math.min(0.08, -post.fy * 0.45));
kart.visualPitch += (targetPitch - kart.visualPitch) * Math.min(1, dt * 10);
kart.wheelSpin += (kart.speed / 0.52) * dt;
kart.scarfPhase += (6 + kart.speed * 0.22) * dt;
kart.skidActive = (kart.drifting && kart.hopY <= 0.05 && kart.speed > 26);
if (kart.padCooldown <= 0) {
for (const pad of circuit.boostPads) {
const dx = kart.x - pad.x;
const dz = kart.z - pad.z;
const df = Math.abs(dx * pad.fx + dz * pad.fz);
const dr = Math.abs(dx * pad.rx + dz * pad.rz);
if (df < pad.length * 0.55 && dr < pad.width * 0.58) {
triggerBoost(kart, pad.isShortcut ? 1.15 : 0.95, pad.isShortcut ? 32 : 26, pad.isShortcut ? 3 : 2);
kart.padCooldown = 0.55;
if (callbacks.onBoostPad) callbacks.onBoostPad(kart, pad);
break;
}
}
}
kart.lastTrackT = kart.trackT;
kart.trackT = post.t;
if (post.t > 0.22 && post.t < 0.45 && kart.maxCheckpoint === 0) kart.maxCheckpoint = 1;
if (post.t > 0.48 && post.t < 0.72 && kart.maxCheckpoint === 1) kart.maxCheckpoint = 2;
if (post.t > 0.74 && post.t < 0.94 && kart.maxCheckpoint === 2) kart.maxCheckpoint = 3;
if (kart.lastTrackT > 0.85 && kart.trackT < 0.15 && kart.maxCheckpoint >= 3) {
kart.lap++;
kart.maxCheckpoint = 0;
if (callbacks.onLap) callbacks.onLap(kart);
}
const effectiveLapOffset = (kart.maxCheckpoint === 0 && kart.trackT > 0.75) ? (kart.trackT - 1) : kart.trackT;
kart.totalProgress = (kart.lap - 1) + effectiveLapOffset;
}
export function resolveKartCollisions(karts) {
const minDist = KART_RADIUS * 2.05;
for (let i = 0; i < karts.length; i++) {
for (let j = i + 1; j < karts.length; j++) {
const a = karts[i];
const b = karts[j];
const dx = b.x - a.x;
const dz = b.z - a.z;
const d = Math.hypot(dx, dz);
if (d > 0.001 && d < minDist) {
const push = (minDist - d) * 0.5;
const nx = dx / d;
const nz = dz / d;
a.x -= nx * push;
a.z -= nz * push;
b.x += nx * push;
b.z += nz * push;
a.vx -= nx * 2.2;
a.vz -= nz * 2.2;
b.vx += nx * 2.2;
b.vz += nz * 2.2;
}
}
}
}
export function getDisplaySpeedKmh(kart) {
return Math.max(0, Math.round(Math.abs(kart.speed) * DISPLAY_KMH_SCALE));
}
