import { sampleMainAtT, sampleShortcutAtU } from './tracks.js';
export const RACER_ROSTER = [
{ id: 'vega', name: 'Vega', color: '#E63946', rgb: [0.90, 0.22, 0.27], trim: [0.98, 0.98, 1.0], helmet: [0.99, 0.95, 0.88], scarf: '#FBBF24' },
{ id: 'kora', name: 'Kora', color: '#2563EB', rgb: [0.15, 0.39, 0.92], trim: [0.92, 0.97, 1.0], helmet: [0.12, 0.82, 0.96], scarf: '#38BDF8' },
{ id: 'bram', name: 'Bram', color: '#F59E0B', rgb: [0.96, 0.62, 0.04], trim: [0.15, 0.16, 0.20], helmet: [1.0, 0.97, 0.90], scarf: '#EF4444' },
{ id: 'nyx', name: 'Nyx', color: '#8B5CF6', rgb: [0.55, 0.36, 0.96], trim: [0.96, 0.90, 1.0], helmet: [0.95, 0.38, 0.72], scarf: '#E879F9' },
{ id: 'taro', name: 'Taro', color: '#10B981', rgb: [0.06, 0.73, 0.51], trim: [0.94, 1.0, 0.96], helmet: [0.99, 0.92, 0.28], scarf: '#34D399' },
{ id: 'sora', name: 'Sora', color: '#F43F5E', rgb: [0.96, 0.25, 0.37], trim: [1.0, 0.94, 0.96], helmet: [1.0, 0.98, 0.94], scarf: '#FDA4AF' },
{ id: 'lio', name: 'Lio', color: '#06B6D4', rgb: [0.02, 0.71, 0.83], trim: [0.95, 1.0, 1.0], helmet: [0.98, 0.75, 0.14], scarf: '#67E8F9' },
{ id: 'mina', name: 'Mina', color: '#F97316', rgb: [0.98, 0.45, 0.09], trim: [1.0, 0.98, 0.92], helmet: [0.16, 0.20, 0.34], scarf: '#FDBA74' },
];
export function decideShortcutEntry(kart, circuit) {
const sc = circuit.shortcut;
const distToEntry = ((sc.entryT - kart.trackT) % 1 + 1) % 1;
if (kart.onShortcut) return true;
if (distToEntry < 0.06 || distToEntry > 0.98) {
return (kart.index % 2 === 1) || kart.rank >= 4;
}
return false;
}
export function chooseRacingLineTarget(kart, circuit) {
const sc = circuit.shortcut;
const useSc = decideShortcutEntry(kart, circuit);
if (kart.onShortcut) {
const nextU = Math.min(1, kart.shortcutU + 0.11);
const p = sampleShortcutAtU(sc.samples, nextU);
const lane = Math.sin(kart.trackT * 18 + kart.index * 1.7) * 1.4;
return { x: p.x + p.rx * lane, z: p.z + p.rz * lane, onShortcut: true };
}
if (useSc) {
const p = sampleShortcutAtU(sc.samples, 0.08);
return { x: p.x, z: p.z, onShortcut: true };
}
const lookT = (kart.trackT + 0.036) % 1;
const s = sampleMainAtT(circuit.samples, lookT);
const far = sampleMainAtT(circuit.samples, (kart.trackT + 0.07) % 1);
const cross = s.fx * far.fz - s.fz * far.fx;
const apexBias = Math.max(-5.5, Math.min(5.5, cross * 16));
const packLane = ((kart.index % 4) - 1.5) * 2.4;
const lat = Math.max(-circuit.halfWidth * 0.72, Math.min(circuit.halfWidth * 0.72, apexBias + packLane));
return { x: s.x + s.rx * lat, z: s.z + s.rz * lat, onShortcut: false };
}
export function decideItemUse(kart, allKarts) {
if (!kart.item || kart.itemCooldown > 0) return false;
if (kart.item === 'turbo_surge' || kart.item === 'overdrive_bolt') return kart.boostTimer <= 0.15;
if (kart.item === 'aegis_dome') return kart.shieldTimer <= 0.2;
if (kart.item === 'tar_slick') {
return allKarts.some((o) => o !== kart && o.rank === kart.rank + 1 && Math.hypot(o.x - kart.x, o.z - kart.z) < 38);
}
if (kart.item === 'pulse_disc') {
return kart.rank > 1 && Math.abs(kart.steerInput) < 0.85;
}
return false;
}
export function computeAiControl(kart, circuit, allKarts, playerKart, dt) {
kart.itemCooldown = Math.max(0, kart.itemCooldown - dt);
const target = chooseRacingLineTarget(kart, circuit);
const dx = target.x - kart.x;
const dz = target.z - kart.z;
const desiredYaw = Math.atan2(dx, -dz);
let diff = desiredYaw - kart.heading;
while (diff > Math.PI) diff -= Math.PI * 2;
while (diff < -Math.PI) diff += Math.PI * 2;
const steer = Math.max(-1, Math.min(1, diff * 2.4));
const wantDrift = Math.abs(diff) > 0.34 && kart.speed > 36 && !kart.onShortcut;
const useItem = decideItemUse(kart, allKarts);
const gapToPlayer = (playerKart.totalProgress - kart.totalProgress) * circuit.length;
const baseSkill = 0.94 + (kart.index === 1 ? 0.05 : 0) + ((7 - kart.index) * 0.008);
const catchup = Math.max(0.84, Math.min(1.13, 1 + gapToPlayer * 0.0022));
const throttle = Math.abs(diff) > 0.9 ? 0.68 : 1.0;
return {
throttle,
brake: 0,
steer,
drift: wantDrift,
useItem,
speedScale: baseSkill * catchup,
};
}
