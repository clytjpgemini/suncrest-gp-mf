export const CIRCUITS = [
{
id: 'suncrest-viaduct',
name: 'Suncrest Viaduct',
banner: 'SUNCREST GRAND PRIX',
theme: 'coastal',
accent: '#06b6d4',
summary: 'Sunlit coastal bay, Roman viaduct & Cove Pier Shortcut.',
laps: 3,
roadWidth: 22,
shoulderWidth: 4.5,
curbColors: [[0.91, 0.22, 0.24], [0.98, 0.98, 0.98]],
sky: {
top: [0.09, 0.38, 0.80],
mid: [0.30, 0.67, 0.95],
horizon: [0.80, 0.93, 0.99],
sunColor: [1.0, 0.95, 0.78],
sunDir: [-0.45, 0.42, -0.78],
fogColor: [0.76, 0.90, 0.98],
fogDensity: 0.00145,
ambientSky: [0.58, 0.78, 1.0],
ambientGround: [0.46, 0.40, 0.34],
lightColor: [1.0, 0.95, 0.84],
cloudTint: [1.0, 0.99, 0.97],
waterDeep: [0.02, 0.28, 0.56],
waterShallow: [0.10, 0.68, 0.82],
waterLevel: -2.6,
groundColor: [0.36, 0.62, 0.30],
sandColor: [0.92, 0.84, 0.64],
isNight: false,
},
points: [
[0, 0.0, 0, 0.0],
[0, 0.0, -78, 0.0],
[12, 1.0, -155, -0.04],
[62, 3.0, -212, -0.09],
[136, 4.2, -230, -0.07],
[208, 3.2, -196, -0.06],
[246, 2.0, -126, -0.04],
[230, 1.6, -42, 0.0],
[194, 4.8, 34, 0.05],
[198, 7.6, 114, 0.04],
[158, 6.2, 186, -0.06],
[86, 3.0, 206, -0.05],
[22, 0.9, 162, -0.04],
[-2, 0.0, 88, 0.0],
],
shortcut: {
name: 'Cove Pier',
entryT: 0.145,
exitT: 0.355,
width: 10.6,
style: 'pier',
boostTs: [0.09, 0.24, 0.54, 0.82],
points: [
[20, 1.6, -156],
[72, 2.2, -162],
[126, 2.5, -148],
[176, 2.2, -112],
[222, 2.0, -68],
],
},
itemRings: [0.095, 0.255, 0.51, 0.72, 0.885],
boostPads: [
{ t: 0.44, offset: -4.2 },
{ t: 0.64, offset: 3.8 },
{ t: 0.81, offset: 0.0 },
],
},
{
id: 'saffron-gorge',
name: 'Saffron Gorge',
banner: 'SAFFRON GORGE GP',
theme: 'canyon',
accent: '#f59e0b',
summary: 'Golden-hour sandstone mesas, natural stone arch & Trestle Shortcut.',
laps: 3,
roadWidth: 21,
shoulderWidth: 4.5,
curbColors: [[0.96, 0.62, 0.08], [0.25, 0.16, 0.12]],
sky: {
top: [0.24, 0.20, 0.48],
mid: [0.79, 0.38, 0.24],
horizon: [1.0, 0.76, 0.42],
sunColor: [1.0, 0.86, 0.52],
sunDir: [0.58, 0.24, -0.78],
fogColor: [0.95, 0.67, 0.42],
fogDensity: 0.00155,
ambientSky: [0.96, 0.70, 0.48],
ambientGround: [0.46, 0.25, 0.18],
lightColor: [1.0, 0.84, 0.58],
cloudTint: [1.0, 0.79, 0.56],
waterDeep: [0.16, 0.24, 0.36],
waterShallow: [0.44, 0.39, 0.36],
waterLevel: -9.5,
groundColor: [0.72, 0.36, 0.19],
sandColor: [0.85, 0.54, 0.30],
isNight: false,
},
points: [
[0, 0.0, 0, 0.0],
[0, 0.0, -86, 0.0],
[-28, 3.6, -168, 0.06],
[-104, 7.0, -214, 0.08],
[-190, 8.2, -196, 0.05],
[-236, 4.4, -124, 0.06],
[-192, 1.8, -54, -0.05],
[-118, 2.6, -10, -0.06],
[-110, 5.4, 78, 0.06],
[-168, 6.8, 154, 0.07],
[-122, 4.0, 218, -0.05],
[-36, 1.4, 212, -0.06],
[14, 0.4, 140, -0.04],
[2, 0.0, 68, 0.0],
],
shortcut: {
name: 'Canyon Trestle',
entryT: 0.15,
exitT: 0.39,
width: 10.2,
style: 'trestle',
boostTs: [0.22, 0.52, 0.80],
points: [
[-30, 4.4, -158],
[-78, 6.8, -144],
[-126, 7.2, -118],
[-174, 4.6, -84],
[-194, 2.2, -52],
],
},
itemRings: [0.09, 0.27, 0.50, 0.71, 0.89],
boostPads: [
{ t: 0.45, offset: 3.5 },
{ t: 0.67, offset: -3.2 },
{ t: 0.84, offset: 0.0 },
],
},
{
id: 'lantern-quay',
name: 'Lantern Quay',
banner: 'LANTERN QUAY GP',
theme: 'harbor',
accent: '#fbbf24',
summary: 'Twilight harbor arches, amber lantern garlands & Boardwalk Shortcut.',
laps: 3,
roadWidth: 21.5,
shoulderWidth: 4.5,
curbColors: [[0.98, 0.78, 0.20], [0.10, 0.16, 0.32]],
sky: {
top: [0.04, 0.07, 0.22],
mid: [0.16, 0.18, 0.42],
horizon: [0.85, 0.49, 0.29],
sunColor: [1.0, 0.72, 0.38],
sunDir: [-0.30, 0.12, -0.94],
fogColor: [0.22, 0.20, 0.36],
fogDensity: 0.00145,
ambientSky: [0.46, 0.52, 0.82],
ambientGround: [0.40, 0.28, 0.22],
lightColor: [1.0, 0.82, 0.56],
cloudTint: [0.88, 0.56, 0.46],
waterDeep: [0.02, 0.06, 0.16],
waterShallow: [0.10, 0.22, 0.38],
waterLevel: -2.2,
groundColor: [0.18, 0.20, 0.28],
sandColor: [0.36, 0.32, 0.30],
isNight: true,
},
points: [
[0, 0.0, 0, 0.0],
[0, 0.0, -82, 0.0],
[26, 0.6, -158, -0.05],
[92, 1.8, -206, -0.07],
[172, 2.2, -188, -0.06],
[218, 1.8, -118, -0.04],
[196, 1.2, -38, 0.04],
[148, 2.8, 32, 0.04],
[172, 4.6, 114, -0.05],
[130, 3.2, 188, -0.06],
[56, 1.2, 198, -0.05],
[8, 0.2, 146, -0.03],
[-2, 0.0, 76, 0.0],
],
shortcut: {
name: 'Lantern Boardwalk',
entryT: 0.16,
exitT: 0.38,
width: 10.4,
style: 'boardwalk',
boostTs: [0.22, 0.52, 0.82],
points: [
[34, 1.1, -150],
[84, 1.6, -138],
[136, 1.8, -116],
[176, 1.5, -80],
[192, 1.3, -44],
],
},
itemRings: [0.095, 0.28, 0.52, 0.72, 0.89],
boostPads: [
{ t: 0.45, offset: -3.2 },
{ t: 0.68, offset: 3.4 },
{ t: 0.84, offset: 0.0 },
],
},
];
function catmullRom(p0, p1, p2, p3, t) {
const t2 = t * t;
const t3 = t2 * t;
return 0.5 * (
(2 * p1) +
(-p0 + p2) * t +
(2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
(-p0 + 3 * p1 - 3 * p2 + p3) * t3
);
}
function norm3(x, y, z) {
const len = Math.hypot(x, y, z) || 1;
return [x / len, y / len, z / len];
}
function cross3(a, b) {
return [
a[1] * b[2] - a[2] * b[1],
a[2] * b[0] - a[0] * b[2],
a[0] * b[1] - a[1] * b[0],
];
}
function sampleClosedSpline(pts, count) {
const n = pts.length;
const out = [];
for (let i = 0; i < count; i++) {
const u = (i / count) * n;
const seg = Math.floor(u) % n;
const lt = u - Math.floor(u);
const p0 = pts[(seg - 1 + n) % n];
const p1 = pts[seg];
const p2 = pts[(seg + 1) % n];
const p3 = pts[(seg + 2) % n];
out.push({
x: catmullRom(p0[0], p1[0], p2[0], p3[0], lt),
y: catmullRom(p0[1], p1[1], p2[1], p3[1], lt),
z: catmullRom(p0[2], p1[2], p2[2], p3[2], lt),
bank: catmullRom(p0[3] || 0, p1[3] || 0, p2[3] || 0, p3[3] || 0, lt),
});
}
let dist = 0;
for (let i = 0; i < count; i++) {
const a = out[i];
const b = out[(i + 1) % count];
const prev = out[(i - 1 + count) % count];
const f = norm3(b.x - prev.x, b.y - prev.y, b.z - prev.z);
const flatRight = norm3(-f[2], 0, f[0]);
const cb = Math.cos(a.bank);
const sb = Math.sin(a.bank);
const right = norm3(flatRight[0] * cb, sb, flatRight[2] * cb);
const up = cross3(right, f);
a.fx = f[0]; a.fy = f[1]; a.fz = f[2];
a.rx = right[0]; a.ry = right[1]; a.rz = right[2];
a.ux = up[0]; a.uy = up[1]; a.uz = up[2];
a.t = i / count;
a.s = dist;
dist += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
}
return { samples: out, length: dist };
}
function sampleOpenSpline(pts, count) {
const n = pts.length;
const out = [];
for (let i = 0; i < count; i++) {
const t = i / (count - 1);
const u = t * (n - 1);
const seg = Math.min(n - 2, Math.floor(u));
const lt = u - seg;
const p0 = pts[Math.max(0, seg - 1)];
const p1 = pts[seg];
const p2 = pts[seg + 1];
const p3 = pts[Math.min(n - 1, seg + 2)];
out.push({
x: catmullRom(p0[0], p1[0], p2[0], p3[0], lt),
y: catmullRom(p0[1], p1[1], p2[1], p3[1], lt),
z: catmullRom(p0[2], p1[2], p2[2], p3[2], lt),
t,
});
}
let dist = 0;
for (let i = 0; i < count; i++) {
const a = out[i];
const b = out[Math.min(count - 1, i + 1)];
const prev = out[Math.max(0, i - 1)];
const f = norm3(b.x - prev.x, b.y - prev.y, b.z - prev.z);
const right = norm3(-f[2], 0, f[0]);
const up = cross3(right, f);
a.fx = f[0]; a.fy = f[1]; a.fz = f[2];
a.rx = right[0]; a.ry = right[1]; a.rz = right[2];
a.ux = up[0]; a.uy = up[1]; a.uz = up[2];
a.s = dist;
if (i < count - 1) dist += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
}
return { samples: out, length: dist };
}
export function buildCircuit(circuitIndex = 0) {
const def = CIRCUITS[circuitIndex % CIRCUITS.length];
const main = sampleClosedSpline(def.points, 360);
const scStart = sampleMainAtT(main.samples, def.shortcut.entryT);
const scEnd = sampleMainAtT(main.samples, def.shortcut.exitT);
const edgePts = [
[scStart.x + scStart.rx * (def.roadWidth * 0.48), scStart.y + 0.08, scStart.z + scStart.rz * (def.roadWidth * 0.48)],
...def.shortcut.points,
[scEnd.x + scEnd.rx * (def.roadWidth * 0.48), scEnd.y + 0.08, scEnd.z + scEnd.rz * (def.roadWidth * 0.48)],
];
if (def.theme === 'canyon') {
edgePts[0] = [scStart.x - scStart.rx * (def.roadWidth * 0.48), scStart.y + 0.08, scStart.z - scStart.rz * (def.roadWidth * 0.48)];
edgePts[edgePts.length - 1] = [scEnd.x - scEnd.rx * (def.roadWidth * 0.48), scEnd.y + 0.08, scEnd.z - scEnd.rz * (def.roadWidth * 0.48)];
}
const shortcut = sampleOpenSpline(edgePts, 48);
const itemSpawns = [];
for (const t of def.itemRings) {
const s = sampleMainAtT(main.samples, t);
for (let k = -2; k <= 2; k++) {
const lat = k * 3.4;
itemSpawns.push({
id: itemSpawns.length,
t,
x: s.x + s.rx * lat,
y: s.y + 1.35,
z: s.z + s.rz * lat,
gy: s.y,
respawnTimer: 0,
active: true,
});
}
}
const boostPads = def.boostPads.map((bp) => {
const s = sampleMainAtT(main.samples, bp.t);
return {
x: s.x + s.rx * bp.offset,
y: s.y + 0.07,
z: s.z + s.rz * bp.offset,
fx: s.fx, fy: s.fy, fz: s.fz,
rx: s.rx, ry: s.ry, rz: s.rz,
ux: s.ux, uy: s.uy, uz: s.uz,
width: 4.8,
length: 9.0,
isShortcut: false,
t: bp.t,
};
});
for (const bt of def.shortcut.boostTs) {
const idx = Math.floor(bt * (shortcut.samples.length - 1));
const s = shortcut.samples[idx];
boostPads.push({
x: s.x,
y: s.y + 0.09,
z: s.z,
fx: s.fx, fy: s.fy, fz: s.fz,
rx: s.rx, ry: s.ry, rz: s.rz,
ux: s.ux, uy: s.uy, uz: s.uz,
width: def.shortcut.width * 0.72,
length: 11.5,
isShortcut: true,
t: def.shortcut.entryT + (def.shortcut.exitT - def.shortcut.entryT) * bt,
});
}
return {
index: circuitIndex % CIRCUITS.length,
def,
samples: main.samples,
length: main.length,
halfWidth: def.roadWidth * 0.5,
shoulderWidth: def.shoulderWidth,
shortcut: {
...def.shortcut,
samples: shortcut.samples,
length: shortcut.length,
halfWidth: def.shortcut.width * 0.5,
},
itemSpawns,
boostPads,
};
}
export function sampleMainAtT(samples, t) {
const n = samples.length;
const wrapped = ((t % 1) + 1) % 1;
const u = wrapped * n;
const i0 = Math.floor(u) % n;
const i1 = (i0 + 1) % n;
const f = u - Math.floor(u);
const a = samples[i0];
const b = samples[i1];
const up = norm3(a.ux + (b.ux - a.ux) * f, a.uy + (b.uy - a.uy) * f, a.uz + (b.uz - a.uz) * f);
const fwd = norm3(a.fx + (b.fx - a.fx) * f, a.fy + (b.fy - a.fy) * f, a.fz + (b.fz - a.fz) * f);
const right = norm3(a.rx + (b.rx - a.rx) * f, a.ry + (b.ry - a.ry) * f, a.rz + (b.rz - a.rz) * f);
return {
x: a.x + (b.x - a.x) * f,
y: a.y + (b.y - a.y) * f,
z: a.z + (b.z - a.z) * f,
fx: fwd[0], fy: fwd[1], fz: fwd[2],
rx: right[0], ry: right[1], rz: right[2],
ux: up[0], uy: up[1], uz: up[2],
t: wrapped,
bank: a.bank + (b.bank - a.bank) * f,
};
}
export function sampleShortcutAtU(shortcutSamples, u) {
const n = shortcutSamples.length;
const clamped = Math.max(0, Math.min(1, u));
const scaled = clamped * (n - 1);
const i0 = Math.min(n - 2, Math.floor(scaled));
const i1 = i0 + 1;
const f = scaled - i0;
const a = shortcutSamples[i0];
const b = shortcutSamples[i1];
return {
x: a.x + (b.x - a.x) * f,
y: a.y + (b.y - a.y) * f,
z: a.z + (b.z - a.z) * f,
fx: a.fx + (b.fx - a.fx) * f,
fy: a.fy + (b.fy - a.fy) * f,
fz: a.fz + (b.fz - a.fz) * f,
rx: a.rx + (b.rx - a.rx) * f,
ry: a.ry + (b.ry - a.ry) * f,
rz: a.rz + (b.rz - a.rz) * f,
ux: a.ux + (b.ux - a.ux) * f,
uy: a.uy + (b.uy - a.uy) * f,
uz: a.uz + (b.uz - a.uz) * f,
u: clamped,
};
}
export function queryTrackSurface(circuit, x, z, hintT = -1) {
const samples = circuit.samples;
const n = samples.length;
let bestIdx = 0;
let bestD2 = Infinity;
if (hintT >= 0) {
const center = Math.floor((((hintT % 1) + 1) % 1) * n);
for (let k = -26; k <= 26; k++) {
const idx = (center + k + n) % n;
const s = samples[idx];
const dx = x - s.x;
const dz = z - s.z;
const d2 = dx * dx + dz * dz;
if (d2 < bestD2) { bestD2 = d2; bestIdx = idx; }
}
}
if (hintT < 0 || bestD2 > 1600) {
for (let i = 0; i < n; i++) {
const s = samples[i];
const dx = x - s.x;
const dz = z - s.z;
const d2 = dx * dx + dz * dz;
if (d2 < bestD2) { bestD2 = d2; bestIdx = i; }
}
}
const s = samples[bestIdx];
const lat = (x - s.x) * s.rx + (z - s.z) * s.rz;
let best = {
onShortcut: false,
t: s.t,
u: 0,
x: s.x,
y: s.y,
z: s.z,
fx: s.fx, fy: s.fy, fz: s.fz,
rx: s.rx, ry: s.ry, rz: s.rz,
ux: s.ux, uy: s.uy, uz: s.uz,
lat,
absLat: Math.abs(lat),
halfWidth: circuit.halfWidth,
offRoad: Math.abs(lat) > circuit.halfWidth + 0.8,
wallLimit: circuit.halfWidth + circuit.shoulderWidth,
};
const scSamples = circuit.shortcut.samples;
let scBest = 0;
let scD2 = Infinity;
for (let i = 0; i < scSamples.length; i++) {
const p = scSamples[i];
const dx = x - p.x;
const dz = z - p.z;
const d2 = dx * dx + dz * dz;
if (d2 < scD2) { scD2 = d2; scBest = i; }
}
const sp = scSamples[scBest];
const scLat = (x - sp.x) * sp.rx + (z - sp.z) * sp.rz;
if (Math.abs(scLat) <= circuit.shortcut.halfWidth + 1.2 && scD2 < 420) {
const mappedT = circuit.shortcut.entryT + (circuit.shortcut.exitT - circuit.shortcut.entryT) * sp.t;
if (best.absLat > circuit.halfWidth - 1.2 || (sp.t > 0.08 && sp.t < 0.92)) {
best = {
onShortcut: true,
t: mappedT,
u: sp.t,
x: sp.x,
y: sp.y,
z: sp.z,
fx: sp.fx, fy: sp.fy, fz: sp.fz,
rx: sp.rx, ry: sp.ry, rz: sp.rz,
ux: sp.ux, uy: sp.uy, uz: sp.uz,
lat: scLat,
absLat: Math.abs(scLat),
halfWidth: circuit.shortcut.halfWidth,
offRoad: false,
wallLimit: circuit.shortcut.halfWidth - 0.35,
};
}
}
return best;
}
