import { COMEBACK_ITEMS } from './items.js';
import { DRIFT_TIERS, getDisplaySpeedKmh } from './physics.js';
export class HudRenderer {
constructor(canvas) {
this.canvas = canvas;
this.ctx = canvas.getContext('2d');
this.buttons = [];
}
}
function roundRect(ctx, x, y, w, h, r) {
ctx.beginPath();
ctx.roundRect(x, y, w, h, r);
}
function ordinal(n) {
if (n === 1) return '1ST';
if (n === 2) return '2ND';
if (n === 3) return '3RD';
return `${n}TH`;
}
function formatTime(sec) {
const s = Math.max(0, sec);
const mins = Math.floor(s / 60);
const rem = s % 60;
return `${String(mins).padStart(2, '0')}:${rem.toFixed(2).padStart(5, '0')}`;
}
function drawItemVectorIcon(ctx, itemId, cx, cy, s) {
ctx.save();
ctx.translate(cx, cy);
if (itemId === 'pulse_disc') {
ctx.strokeStyle = '#38bdf8';
ctx.lineWidth = s * 0.18;
ctx.beginPath();
ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
ctx.stroke();
ctx.fillStyle = '#fb923c';
ctx.beginPath();
ctx.arc(0, 0, s * 0.22, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = '#fef08a';
ctx.lineWidth = s * 0.08;
ctx.beginPath();
ctx.moveTo(-s * 0.56, 0); ctx.lineTo(-s * 0.26, 0);
ctx.moveTo(s * 0.26, 0); ctx.lineTo(s * 0.56, 0);
ctx.stroke();
} else if (itemId === 'turbo_surge') {
ctx.fillStyle = '#22d3ee';
ctx.beginPath();
ctx.moveTo(-s * 0.45, -s * 0.28);
ctx.lineTo(s * 0.1, -s * 0.28);
ctx.lineTo(s * 0.48, 0);
ctx.lineTo(s * 0.1, s * 0.28);
ctx.lineTo(-s * 0.45, s * 0.28);
ctx.lineTo(-s * 0.18, 0);
ctx.closePath();
ctx.fill();
ctx.fillStyle = '#fde047';
ctx.beginPath();
ctx.moveTo(-s * 0.1, -s * 0.16); ctx.lineTo(s * 0.26, 0); ctx.lineTo(-s * 0.1, s * 0.16);
ctx.closePath();
ctx.fill();
} else if (itemId === 'overdrive_bolt') {
ctx.fillStyle = '#fde047';
ctx.strokeStyle = '#f97316';
ctx.lineWidth = s * 0.08;
ctx.beginPath();
ctx.moveTo(s * 0.1, -s * 0.48);
ctx.lineTo(-s * 0.3, s * 0.05);
ctx.lineTo(s * 0.04, s * 0.05);
ctx.lineTo(-s * 0.12, s * 0.48);
ctx.lineTo(s * 0.34, -s * 0.08);
ctx.lineTo(0, -s * 0.08);
ctx.closePath();
ctx.fill();
ctx.stroke();
} else if (itemId === 'aegis_dome') {
ctx.fillStyle = 'rgba(56,189,248,0.38)';
ctx.strokeStyle = '#7dd3fc';
ctx.lineWidth = s * 0.12;
ctx.beginPath();
ctx.moveTo(0, -s * 0.46);
ctx.lineTo(s * 0.38, -s * 0.2);
ctx.lineTo(s * 0.32, s * 0.22);
ctx.lineTo(0, s * 0.46);
ctx.lineTo(-s * 0.32, s * 0.22);
ctx.lineTo(-s * 0.38, -s * 0.2);
ctx.closePath();
ctx.fill();
ctx.stroke();
} else if (itemId === 'tar_slick') {
ctx.fillStyle = '#facc15';
ctx.beginPath();
ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#0f172a';
ctx.beginPath();
ctx.arc(0, 0, s * 0.30, 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}
export function drawSpeedLines(ctx, w, h, intensity, time) {
if (intensity <= 0.05) return;
ctx.save();
ctx.translate(w * 0.5, h * 0.5);
const count = 28;
for (let i = 0; i < count; i++) {
const a = (i / count) * Math.PI * 2 + Math.sin(time * 9 + i) * 0.03;
const r0 = w * (0.31 + (i % 3) * 0.05);
const r1 = w * 0.62;
ctx.strokeStyle = `rgba(255, 255, 255, ${0.14 * intensity * ((i % 2 === 0) ? 1.15 : 0.65)})`;
ctx.lineWidth = (i % 3 === 0 ? 3.2 : 1.6);
ctx.beginPath();
ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.72);
ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.72);
ctx.stroke();
}
ctx.restore();
}
export function drawThreatTelegraph(ctx, w, active, label, time) {
if (!active) return;
const pulse = 0.72 + Math.sin(time * 18) * 0.28;
ctx.save();
const bw = 270, bh = 44;
const bx = w * 0.5 - bw * 0.5, by = 112;
ctx.fillStyle = `rgba(185, 28, 28, ${0.86 * pulse})`;
ctx.strokeStyle = '#fde047';
ctx.lineWidth = 3;
roundRect(ctx, bx, by, bw, bh, 12);
ctx.fill();
ctx.stroke();
ctx.font = '900 22px "Trebuchet MS", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = '#fef08a';
ctx.fillText(label, w * 0.5, by + bh * 0.5 + 1);
ctx.restore();
}
export function drawMinimapWithShortcut(ctx, circuit, karts, x, y, size) {
ctx.save();
ctx.fillStyle = 'rgba(10, 18, 34, 0.72)';
ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
ctx.lineWidth = 2;
roundRect(ctx, x, y, size, size, 16);
ctx.fill();
ctx.stroke();
let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
for (const s of circuit.samples) {
if (s.x < minX) minX = s.x;
if (s.x > maxX) maxX = s.x;
if (s.z < minZ) minZ = s.z;
if (s.z > maxZ) maxZ = s.z;
}
const pad = 20;
const span = Math.max(maxX - minX, maxZ - minZ) || 1;
const scale = (size - pad * 2) / span;
const ox = x + size * 0.5 - ((minX + maxX) * 0.5) * scale;
const oz = y + size * 0.5 - ((minZ + maxZ) * 0.5) * scale;
const mapX = (wx) => ox + wx * scale;
const mapY = (wz) => oz + wz * scale;
ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
ctx.lineWidth = 7;
ctx.lineJoin = 'round';
ctx.beginPath();
circuit.samples.forEach((s, i) => {
if (i === 0) ctx.moveTo(mapX(s.x), mapY(s.z));
else ctx.lineTo(mapX(s.x), mapY(s.z));
});
ctx.closePath();
ctx.stroke();
ctx.strokeStyle = '#22d3ee';
ctx.lineWidth = 4;
ctx.setLineDash([5, 4]);
ctx.beginPath();
circuit.shortcut.samples.forEach((s, i) => {
if (i === 0) ctx.moveTo(mapX(s.x), mapY(s.z));
else ctx.lineTo(mapX(s.x), mapY(s.z));
});
ctx.stroke();
ctx.setLineDash([]);
const scMid = circuit.shortcut.samples[Math.floor(circuit.shortcut.samples.length * 0.5)];
ctx.font = '800 8px "Trebuchet MS", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = '#22d3ee';
ctx.fillText('SHORTCUT', mapX(scMid.x) + (circuit.def.theme === 'canyon' ? -10 : 12), mapY(scMid.z) - 10);
const s0 = circuit.samples[0];
ctx.fillStyle = '#fbbf24';
ctx.fillRect(mapX(s0.x) - 5, mapY(s0.z) - 2, 10, 4);
for (const k of karts) {
if (k.isPlayer) continue;
ctx.fillStyle = k.racer.color;
ctx.strokeStyle = '#0f172a';
ctx.lineWidth = 1.5;
ctx.beginPath();
ctx.arc(mapX(k.x), mapY(k.z), 4.6, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
}
const pk = karts.find((k) => k.isPlayer);
if (pk) {
ctx.fillStyle = pk.racer.color;
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 2.6;
ctx.beginPath();
ctx.arc(mapX(pk.x), mapY(pk.z), 6.8, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();
}
ctx.restore();
}
export function drawCountdownOverlay(ctx, w, h, countdownVal) {
const num = Math.ceil(countdownVal);
const label = num > 0 ? String(num) : 'GO!';
const col = num > 0 ? '#ef4444' : '#22c55e';
ctx.save();
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = 'italic 900 118px "Trebuchet MS", system-ui, sans-serif';
ctx.lineWidth = 12;
ctx.strokeStyle = '#0f172a';
ctx.strokeText(label, w * 0.5, h * 0.34);
ctx.fillStyle = num > 0 ? '#fde047' : '#86efac';
ctx.fillText(label, w * 0.5, h * 0.34);
const pw = 166, ph = 32;
ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
roundRect(ctx, w * 0.5 - pw * 0.5, h * 0.44, pw, ph, 16);
ctx.fill();
for (let i = 0; i < 3; i++) {
ctx.fillStyle = (num === 0) ? '#22c55e' : (i < 4 - num ? col : '#334155');
ctx.beginPath();
ctx.arc(w * 0.5 + (i - 1) * 44, h * 0.44 + ph * 0.5, 9, 0, Math.PI * 2);
ctx.fill();
}
ctx.restore();
}
export function drawVictoryStandings(hud, karts, circuit, raceTime) {
const ctx = hud.ctx;
const w = hud.canvas.width, h = hud.canvas.height;
hud.buttons = [];
const player = karts.find((k) => k.isPlayer) || karts[0];
const sorted = [...karts].sort((a, b) => a.rank - b.rank);
ctx.save();
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = 'italic 900 72px "Trebuchet MS", system-ui, sans-serif';
ctx.lineWidth = 10;
ctx.strokeStyle = '#0f172a';
const title = `${ordinal(player.rank)} PLACE!`;
ctx.strokeText(title, w * 0.5, 76);
const tg = ctx.createLinearGradient(0, 42, 0, 110);
tg.addColorStop(0, '#fef08a');
tg.addColorStop(1, '#f59e0b');
ctx.fillStyle = tg;
ctx.fillText(title, w * 0.5, 76);
ctx.font = '800 18px "Trebuchet MS", system-ui, sans-serif';
ctx.fillStyle = '#f8fafc';
ctx.strokeStyle = 'rgba(15,23,42,0.85)';
ctx.lineWidth = 4;
const sub = `${circuit.def.name.toUpperCase()}  •  ${formatTime(raceTime)}  •  ${player.boostsTriggered} BOOSTS  •  ${player.shortcutsTaken} SHORTCUTS`;
ctx.strokeText(sub, w * 0.5, 128);
ctx.fillText(sub, w * 0.5, 128);
const pw = 368, ph = 336;
const px = w - pw - 26, py = h - ph - 22;
ctx.fillStyle = 'rgba(10, 18, 34, 0.80)';
ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
ctx.lineWidth = 2;
roundRect(ctx, px, py, pw, ph, 16);
ctx.fill();
ctx.stroke();
ctx.textAlign = 'left';
ctx.font = '900 14px "Trebuchet MS", system-ui, sans-serif';
ctx.fillStyle = '#fbbf24';
ctx.fillText('FINAL STANDINGS', px + 18, py + 26);
sorted.forEach((k, idx) => {
const ry = py + 52 + idx * 29;
if (k.isPlayer) {
ctx.fillStyle = 'rgba(251, 191, 36, 0.20)';
roundRect(ctx, px + 10, ry - 12, pw - 20, 25, 6);
ctx.fill();
}
ctx.fillStyle = k.racer.color;
ctx.beginPath();
ctx.arc(px + 26, ry, 7, 0, Math.PI * 2);
ctx.fill();
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 1.4;
ctx.stroke();
ctx.font = k.isPlayer ? '900 14px "Trebuchet MS", sans-serif' : '700 13px "Trebuchet MS", sans-serif';
ctx.fillStyle = k.isPlayer ? '#fef08a' : '#f1f5f9';
ctx.fillText(`${idx + 1}. ${k.name}`, px + 42, ry + 1);
ctx.textAlign = 'right';
ctx.font = '700 12px "Trebuchet MS", sans-serif';
ctx.fillStyle = '#cbd5e1';
const estTime = k.finished ? k.finishTime : raceTime + (idx - 0) * 1.15;
ctx.fillText(`${formatTime(estTime)}  ${k.boostsTriggered}B/${k.shortcutsTaken}S`, px + pw - 16, ry + 1);
ctx.textAlign = 'left';
});
const btnY = py + ph - 48;
const b1 = { x: px + 16, y: btnY, w: 162, h: 36, action: 'restart' };
const b2 = { x: px + 190, y: btnY, w: 162, h: 36, action: 'next' };
hud.buttons.push(b1, b2);
for (const [b, text, fill, fg] of [
[b1, 'PLAY AGAIN', '#f59e0b', '#0f172a'],
[b2, 'NEXT CIRCUIT', '#06b6d4', '#0f172a'],
]) {
ctx.fillStyle = fill;
roundRect(ctx, b.x, b.y, b.w, b.h, 10);
ctx.fill();
ctx.font = '900 13px "Trebuchet MS", sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = fg;
ctx.fillText(text, b.x + b.w * 0.5, b.y + b.h * 0.5 + 1);
}
ctx.restore();
}
export function drawRaceHud(hud, state) {
const ctx = hud.ctx;
const w = hud.canvas.width, h = hud.canvas.height;
ctx.clearRect(0, 0, w, h);
hud.buttons = [];
if (state.mode === 'title') return;
const { player, karts, circuit, raceTime, mode, countdownVal, time } = state;
const speedRatio = Math.max(0, (getDisplaySpeedKmh(player) - 210) / 90);
const boostRatio = player.boostTimer > 0 || player.overdriveTimer > 0 ? 1.0 : speedRatio * 0.6;
drawSpeedLines(ctx, w, h, Math.min(1, boostRatio), time);
if (mode === 'finished') {
drawVictoryStandings(hud, karts, circuit, raceTime);
return;
}
ctx.save();
ctx.fillStyle = 'rgba(10, 18, 34, 0.74)';
ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
ctx.lineWidth = 2;
roundRect(ctx, 22, 20, 246, 86, 16);
ctx.fill();
ctx.stroke();
ctx.font = 'italic 900 42px "Trebuchet MS", system-ui, sans-serif';
ctx.fillStyle = player.rank === 1 ? '#fde047' : '#ffffff';
ctx.fillText(ordinal(player.rank), 38, 66);
ctx.font = '800 16px "Trebuchet MS", system-ui, sans-serif';
ctx.fillStyle = '#94a3b8';
ctx.fillText('/ 8', 118, 66);
ctx.font = '900 15px "Trebuchet MS", system-ui, sans-serif';
ctx.fillStyle = '#38bdf8';
ctx.fillText(`LAP ${Math.min(circuit.def.laps, player.lap)}/${circuit.def.laps}`, 160, 48);
ctx.font = '700 15px "Trebuchet MS", monospace';
ctx.fillStyle = '#f8fafc';
ctx.fillText(formatTime(raceTime), 160, 74);
ctx.font = '800 11px "Trebuchet MS", sans-serif';
ctx.fillStyle = '#cbd5e1';
ctx.fillText(circuit.def.name.toUpperCase(), 38, 92);
const ix = w * 0.5 - 46, iy = 18, iw = 92, ih = 82;
const item = player.item ? COMEBACK_ITEMS[player.item] : null;
ctx.fillStyle = item ? 'rgba(15, 23, 42, 0.86)' : 'rgba(15, 23, 42, 0.60)';
ctx.strokeStyle = item ? item.color : 'rgba(255,255,255,0.28)';
ctx.lineWidth = item ? 3.5 : 2;
roundRect(ctx, ix, iy, iw, ih, 16);
ctx.fill();
ctx.stroke();
if (item) {
drawItemVectorIcon(ctx, item.id, w * 0.5, iy + 34, 52);
ctx.font = '900 9px "Trebuchet MS", sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = item.color;
ctx.fillText(item.name, w * 0.5, iy + 68);
ctx.fillStyle = '#fde047';
roundRect(ctx, ix + iw - 12, iy - 6, 22, 20, 6);
ctx.fill();
ctx.fillStyle = '#0f172a';
ctx.font = '900 11px "Trebuchet MS", sans-serif';
ctx.fillText('E', ix + iw - 1, iy + 8);
} else {
ctx.font = '800 11px "Trebuchet MS", sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = '#64748b';
ctx.fillText('ITEM', w * 0.5, iy + 46);
}
ctx.textAlign = 'left';
const anyLock = player.lockOnTimer > 0 || state.projectiles.some((p) => p.targetId !== null && state.showLockAlert);
drawThreatTelegraph(ctx, w, anyLock, '⚠ LOCK-ON!', time);
drawMinimapWithShortcut(ctx, circuit, karts, 22, h - 186, 164);
const sx = w - 252, sy = h - 118, sw = 230, sh = 96;
ctx.fillStyle = 'rgba(10, 18, 34, 0.76)';
const boosting = player.boostTimer > 0 || player.overdriveTimer > 0;
ctx.strokeStyle = boosting ? '#fbbf24' : 'rgba(255, 255, 255, 0.25)';
ctx.lineWidth = boosting ? 3 : 2;
roundRect(ctx, sx, sy, sw, sh, 16);
ctx.fill();
ctx.stroke();
const kmh = getDisplaySpeedKmh(player);
ctx.font = 'italic 900 44px "Trebuchet MS", system-ui, sans-serif';
ctx.fillStyle = boosting ? '#fde047' : '#ffffff';
ctx.textAlign = 'right';
ctx.fillText(String(kmh), sx + 152, sy + 50);
ctx.textAlign = 'left';
ctx.font = '900 14px "Trebuchet MS", sans-serif';
ctx.fillStyle = '#38bdf8';
ctx.fillText('KM/H', sx + 158, sy + 46);
const bx = sx + 16, by = sy + 64, bw = sw - 32, bh = 16;
ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
roundRect(ctx, bx, by, bw, bh, 8);
ctx.fill();
const chargeFrac = boosting ? 1.0 : Math.min(1, player.driftTime / DRIFT_TIERS[3].time);
if (chargeFrac > 0.01) {
const tierCol = boosting
? '#f59e0b'
: (player.driftTier >= 3 ? '#f472b6' : (player.driftTier === 2 ? '#fbbf24' : '#22d3ee'));
ctx.fillStyle = tierCol;
roundRect(ctx, bx, by, bw * chargeFrac, bh, 8);
ctx.fill();
}
ctx.font = '900 10px "Trebuchet MS", sans-serif';
ctx.fillStyle = boosting ? '#fde047' : (player.driftTier > 0 ? DRIFT_TIERS[player.driftTier].color : '#94a3b8');
ctx.fillText(boosting ? 'BOOST!' : (player.driftTier > 0 ? `TIER ${player.driftTier} DRIFT` : 'DRIFT CHARGE'), bx + 2, by + 27);
if (mode === 'countdown') drawCountdownOverlay(ctx, w, h, countdownVal);
ctx.restore();
}
