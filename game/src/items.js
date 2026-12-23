import { applySingleSpinHit, triggerBoost } from './physics.js';
export const COMEBACK_ITEMS = {
turbo_surge: { id: 'turbo_surge', name: 'TURBO SURGE', color: '#22d3ee', badge: 'BOOST' },
pulse_disc: { id: 'pulse_disc', name: 'PULSE DISC', color: '#f97316', badge: 'HOMING' },
tar_slick: { id: 'tar_slick', name: 'TAR SLICK', color: '#eab308', badge: 'HAZARD' },
aegis_dome: { id: 'aegis_dome', name: 'AEGIS DOME', color: '#38bdf8', badge: 'SHIELD' },
overdrive_bolt: { id: 'overdrive_bolt', name: 'OVERDRIVE BOLT', color: '#facc15', badge: 'MEGA' },
};
export function rollComebackItem(rank, rng) {
const r = rng();
if (rank === 1) {
if (r < 0.44) return 'tar_slick';
if (r < 0.78) return 'aegis_dome';
return 'turbo_surge';
}
if (rank <= 3) {
if (r < 0.34) return 'pulse_disc';
if (r < 0.62) return 'turbo_surge';
if (r < 0.82) return 'tar_slick';
return 'aegis_dome';
}
if (r < 0.36) return 'overdrive_bolt';
if (r < 0.68) return 'pulse_disc';
if (r < 0.90) return 'turbo_surge';
return 'aegis_dome';
}
export function triggerShieldBlock(kart) {
if (kart.shieldTimer <= 0) return false;
kart.shieldTimer = 0;
kart.shockwaveTimer = 0.65;
kart.hitInvulnTimer = 0.75;
return true;
}
export function spawnItemProjectile(kart, itemId, allKarts, state, callbacks = {}) {
const fx = Math.sin(kart.heading);
const fz = -Math.cos(kart.heading);
if (itemId === 'turbo_surge') {
triggerBoost(kart, 1.85, 34, 2);
if (callbacks.onBoost) callbacks.onBoost(kart, 2);
return;
}
if (itemId === 'overdrive_bolt') {
kart.overdriveTimer = 4.2;
triggerBoost(kart, 2.5, 42, 3);
if (callbacks.onBoost) callbacks.onBoost(kart, 3);
return;
}
if (itemId === 'aegis_dome') {
kart.shieldTimer = 8.0;
if (callbacks.onShield) callbacks.onShield(kart);
return;
}
if (itemId === 'tar_slick') {
state.hazards.push({
id: state.nextId++,
type: 'tar_slick',
ownerId: kart.id,
x: kart.x - fx * 4.4,
y: kart.groundY + 0.08,
z: kart.z - fz * 4.4,
radius: 2.9,
life: 24,
grace: 0.9,
pulse: 0,
});
return;
}
if (itemId === 'pulse_disc') {
let target = null;
let bestScore = Infinity;
for (const o of allKarts) {
if (o === kart) continue;
const dist = Math.hypot(o.x - kart.x, o.z - kart.z);
const aheadBonus = o.rank < kart.rank ? -35 : 25;
const score = dist + aheadBonus;
if (score < bestScore && dist < 170) {
bestScore = score;
target = o;
}
}
state.projectiles.push({
id: state.nextId++,
type: 'pulse_disc',
ownerId: kart.id,
targetId: target ? target.id : null,
x: kart.x + fx * 3.2,
y: kart.groundY + 1.15,
z: kart.z + fz * 3.2,
vx: fx * 86,
vz: fz * 86,
speed: 88,
life: 5.5,
spin: 0,
trail: [{ x: kart.x + fx * 2.2, y: kart.groundY + 1.05, z: kart.z + fz * 2.2 }],
});
if (target) target.lockOnTimer = 2.0;
if (callbacks.onLockOn) callbacks.onLockOn(target);
}
}
export function updateProjectilesAndHazards(state, circuit, allKarts, dt, callbacks = {}) {
for (const box of circuit.itemSpawns) {
if (!box.active) {
box.respawnTimer -= dt;
if (box.respawnTimer <= 0) box.active = true;
continue;
}
for (const kart of allKarts) {
const dx = kart.x - box.x;
const dz = kart.z - box.z;
if (dx * dx + dz * dz < 6.8 && Math.abs(kart.y - box.gy) < 3.6) {
box.active = false;
box.respawnTimer = 3.5;
if (!kart.item) {
kart.item = rollComebackItem(kart.rank, state.rng);
kart.itemCooldown = 0.7;
if (callbacks.onPickup) callbacks.onPickup(kart, kart.item);
}
break;
}
}
}
for (let i = state.projectiles.length - 1; i >= 0; i--) {
const p = state.projectiles[i];
p.life -= dt;
p.spin += dt * 14;
if (p.life <= 0) {
state.projectiles.splice(i, 1);
continue;
}
const target = p.targetId ? allKarts.find((k) => k.id === p.targetId) : null;
if (target) {
target.lockOnTimer = Math.max(target.lockOnTimer, 0.35);
const dx = target.x - p.x;
const dz = target.z - p.z;
const dist = Math.hypot(dx, dz) || 1;
const desiredVx = (dx / dist) * p.speed;
const desiredVz = (dz / dist) * p.speed;
p.vx += (desiredVx - p.vx) * Math.min(1, dt * 6.5);
p.vz += (desiredVz - p.vz) * Math.min(1, dt * 6.5);
p.y += ((target.groundY + 1.15) - p.y) * Math.min(1, dt * 10);
}
p.x += p.vx * dt;
p.z += p.vz * dt;
p.trail.push({ x: p.x, y: p.y, z: p.z });
if (p.trail.length > 22) p.trail.shift();
let hit = false;
for (const k of allKarts) {
if (k.id === p.ownerId && p.life > 4.9) continue;
const dist = Math.hypot(k.x - p.x, k.z - p.z);
if (dist < 2.85) {
if (!triggerShieldBlock(k)) {
if (applySingleSpinHit(k) && callbacks.onHit) callbacks.onHit(k, 'pulse_disc');
} else if (callbacks.onShieldBlock) {
callbacks.onShieldBlock(k);
}
k.lockOnTimer = 0;
hit = true;
break;
}
}
if (hit) state.projectiles.splice(i, 1);
}
for (let i = state.hazards.length - 1; i >= 0; i--) {
const h = state.hazards[i];
h.life -= dt;
h.grace = Math.max(0, h.grace - dt);
h.pulse += dt * 4.5;
if (h.life <= 0) {
state.hazards.splice(i, 1);
continue;
}
for (const k of allKarts) {
if (k.id === h.ownerId && h.grace > 0) continue;
const dist = Math.hypot(k.x - h.x, k.z - h.z);
if (dist < h.radius && k.hopY < 0.7) {
if (!triggerShieldBlock(k)) {
if (applySingleSpinHit(k) && callbacks.onHit) callbacks.onHit(k, 'tar_slick');
} else if (callbacks.onShieldBlock) {
callbacks.onShieldBlock(k);
}
state.hazards.splice(i, 1);
break;
}
}
}
}
