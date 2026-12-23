import { sampleMainAtT } from './tracks.js';
function createBuilder() {
return { positions: [], normals: [], uvs: [], colors: [], indices: [] };
}
function addQuad(b, p0, p1, p2, p3, n, u0, v0, u1, v1, col) {
const base = b.positions.length / 3;
const pts = [p0, p1, p2, p3];
const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
for (let i = 0; i < 4; i++) {
b.positions.push(pts[i][0], pts[i][1], pts[i][2]);
b.normals.push(n[0], n[1], n[2]);
b.uvs.push(uv[i][0], uv[i][1]);
b.colors.push(col[0], col[1], col[2]);
}
b.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
function norm3(x, y, z) {
const l = Math.hypot(x, y, z) || 1;
return [x / l, y / l, z / l];
}
function addBox(b, cx, cy, cz, sx, sy, sz, col, rotY = 0, rotX = 0) {
const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
const cyR = Math.cos(rotY), syR = Math.sin(rotY);
const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
const xf = (x, y, z) => {
const y1 = y * cxR - z * sxR;
const z1 = y * sxR + z * cxR;
return [cx + x * cyR - z1 * syR, cy + y1, cz + x * syR + z1 * cyR];
};
const xfn = (x, y, z) => {
const y1 = y * cxR - z * sxR;
const z1 = y * sxR + z * cxR;
return [x * cyR - z1 * syR, y1, x * syR + z1 * cyR];
};
const faces = [
[[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz], [0, 0, 1]],
[[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz], [0, 0, -1]],
[[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz], [0, 1, 0]],
[[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz], [0, -1, 0]],
[[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], [1, 0, 0]],
[[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], [-1, 0, 0]],
];
for (const f of faces) {
addQuad(b, xf(...f[0]), xf(...f[1]), xf(...f[2]), xf(...f[3]), xfn(...f[4]), 0, 0, 1, 1, col);
}
}
function addCyl(b, cx, cy, cz, rTop, rBot, h, segs, col, axis = 'y') {
const half = h * 0.5;
const pt = (ang, r, y) => {
const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
if (axis === 'x') return [cx + y, cy + x, cz + z];
if (axis === 'z') return [cx + x, cy + z, cz + y];
return [cx + x, cy + y, cz + z];
};
const nm = (ang, ny) => {
const x = Math.cos(ang), z = Math.sin(ang);
if (axis === 'x') return norm3(ny, x, z);
if (axis === 'z') return norm3(x, z, ny);
return norm3(x, ny, z);
};
const slope = (rBot - rTop) / Math.max(0.01, h);
for (let i = 0; i < segs; i++) {
const a0 = (i / segs) * Math.PI * 2;
const a1 = ((i + 1) / segs) * Math.PI * 2;
const p0 = pt(a0, rBot, -half), p1 = pt(a1, rBot, -half);
const p2 = pt(a1, rTop, half), p3 = pt(a0, rTop, half);
const mid = (a0 + a1) * 0.5;
addQuad(b, p0, p1, p2, p3, nm(mid, slope), i / segs, 0, (i + 1) / segs, 1, col);
const baseT = b.positions.length / 3;
const tc = pt(0, 0, half), t1 = pt(a0, rTop, half), t2 = pt(a1, rTop, half);
const tn = axis === 'x' ? [1, 0, 0] : (axis === 'z' ? [0, 0, 1] : [0, 1, 0]);
for (const q of [tc, t2, t1]) {
b.positions.push(q[0], q[1], q[2]); b.normals.push(...tn); b.uvs.push(0.5, 0.5); b.colors.push(...col);
}
b.indices.push(baseT, baseT + 1, baseT + 2);
const baseB = b.positions.length / 3;
const bc = pt(0, 0, -half), b1 = pt(a0, rBot, -half), b2 = pt(a1, rBot, -half);
const bn = [-tn[0], -tn[1], -tn[2]];
for (const q of [bc, b1, b2]) {
b.positions.push(q[0], q[1], q[2]); b.normals.push(...bn); b.uvs.push(0.5, 0.5); b.colors.push(...col);
}
b.indices.push(baseB, baseB + 1, baseB + 2);
}
}
function addSphere(b, cx, cy, cz, rx, ry, rz, rings, segs, col) {
for (let r = 0; r < rings; r++) {
const phi0 = (r / rings) * Math.PI - Math.PI * 0.5;
const phi1 = ((r + 1) / rings) * Math.PI - Math.PI * 0.5;
for (let s = 0; s < segs; s++) {
const th0 = (s / segs) * Math.PI * 2;
const th1 = ((s + 1) / segs) * Math.PI * 2;
const v = (p, t) => [
cx + Math.cos(p) * Math.cos(t) * rx,
cy + Math.sin(p) * ry,
cz + Math.cos(p) * Math.sin(t) * rz,
];
const n = norm3(Math.cos((phi0 + phi1) * 0.5) * Math.cos((th0 + th1) * 0.5), Math.sin((phi0 + phi1) * 0.5), Math.cos((phi0 + phi1) * 0.5) * Math.sin((th0 + th1) * 0.5));
addQuad(b, v(phi0, th0), v(phi0, th1), v(phi1, th1), v(phi1, th0), n, 0, 0, 1, 1, col);
}
}
}
export function buildSkySphere() {
const b = createBuilder();
const rings = 18, segs = 28;
for (let r = 0; r < rings; r++) {
const p0 = (r / rings) * Math.PI - Math.PI * 0.5;
const p1 = ((r + 1) / rings) * Math.PI - Math.PI * 0.5;
for (let s = 0; s < segs; s++) {
const t0 = (s / segs) * Math.PI * 2;
const t1 = ((s + 1) / segs) * Math.PI * 2;
const v = (p, t) => [Math.cos(p) * Math.cos(t), Math.sin(p), Math.cos(p) * Math.sin(t)];
addQuad(b, v(p0, t0), v(p1, t0), v(p1, t1), v(p0, t1), [0, -1, 0], 0, 0, 1, 1, [1, 1, 1]);
}
}
return b;
}
export function buildWaterPlane(levelY) {
const b = createBuilder();
const half = 680, step = 28, cols = Math.floor((half * 2) / step);
for (let iz = 0; iz < cols; iz++) {
for (let ix = 0; ix < cols; ix++) {
const x0 = -half + ix * step;
const z0 = -half + iz * step;
addQuad(b, [x0, levelY, z0 + step], [x0 + step, levelY, z0 + step], [x0 + step, levelY, z0], [x0, levelY, z0], [0, 1, 0], 0, 0, 1, 1, [1, 1, 1]);
}
}
return b;
}
export function buildTrackMesh(circuit) {
const road = createBuilder();
const curbs = createBuilder();
const walls = createBuilder();
const checker = createBuilder();
const samples = circuit.samples;
const n = samples.length;
const hw = circuit.halfWidth;
const sw = circuit.shoulderWidth;
const [cA, cB] = circuit.def.curbColors;
const isCanyon = circuit.def.theme === 'canyon';
const isNight = circuit.def.sky.isNight;
const scStart = circuit.shortcut.entryT;
const scEnd = circuit.shortcut.exitT;
const scLeft = isCanyon;
const groundCol = circuit.def.sky.groundColor;
const wallCol = isCanyon ? [0.64, 0.34, 0.20] : (isNight ? [0.24, 0.26, 0.34] : [0.88, 0.85, 0.78]);
const skirtY = isCanyon ? -18 : -8;
for (let i = 0; i < n; i++) {
const a = samples[i];
const b = samples[(i + 1) % n];
const v0 = a.s * 0.042;
const v1 = (i === n - 1 ? circuit.length : b.s) * 0.042;
const al = [a.x - a.rx * hw, a.y, a.z - a.rz * hw];
const ar = [a.x + a.rx * hw, a.y, a.z + a.rz * hw];
const bl = [b.x - b.rx * hw, b.y, b.z - b.rz * hw];
const br = [b.x + b.rx * hw, b.y, b.z + b.rz * hw];
addQuad(road, al, ar, br, bl, [a.ux, a.uy, a.uz], 0, v0, 1, v1, [1, 1, 1]);
const atScGap = a.t > scStart - 0.022 && a.t < scStart + 0.032 || a.t > scEnd - 0.032 && a.t < scEnd + 0.022;
const curbCol = Math.floor(i / 2) % 2 === 0 ? cA : cB;
const cw = 1.6;
for (const side of [-1, 1]) {
const skipSide = atScGap && ((scLeft && side === -1) || (!scLeft && side === 1));
if (!skipSide) {
const s0i = [a.x + a.rx * side * hw, a.y + 0.02, a.z + a.rz * side * hw];
const s0o = [a.x + a.rx * side * (hw + cw), a.y + 0.34, a.z + a.rz * side * (hw + cw)];
const s1i = [b.x + b.rx * side * hw, b.y + 0.02, b.z + b.rz * side * hw];
const s1o = [b.x + b.rx * side * (hw + cw), b.y + 0.34, b.z + b.rz * side * (hw + cw)];
if (side === 1) addQuad(curbs, s0i, s0o, s1o, s1i, [0, 1, 0], 0, 0, 1, 1, curbCol);
else addQuad(curbs, s0o, s0i, s1i, s1o, [0, 1, 0], 0, 0, 1, 1, curbCol);
const sh0 = [a.x + a.rx * side * (hw + sw), a.y + 0.14, a.z + a.rz * side * (hw + sw)];
const sh1 = [b.x + b.rx * side * (hw + sw), b.y + 0.14, b.z + b.rz * side * (hw + sw)];
if (side === 1) addQuad(curbs, s0o, sh0, sh1, s1o, [0, 1, 0], 0, 0, 1, 1, groundCol);
else addQuad(curbs, sh0, s0o, s1o, sh1, [0, 1, 0], 0, 0, 1, 1, groundCol);
const wt = 0.85, wh = 1.25;
const wl0b = [sh0[0], sh0[1], sh0[2]];
const wl1b = [sh1[0], sh1[1], sh1[2]];
const wl0t = [sh0[0], sh0[1] + wh, sh0[2]];
const wl1t = [sh1[0], sh1[1] + wh, sh1[2]];
const wInN = [-a.rx * side, 0.15, -a.rz * side];
if (side === 1) addQuad(walls, wl1b, wl0b, wl0t, wl1t, wInN, 0, 0, 1, 1, wallCol);
else addQuad(walls, wl0b, wl1b, wl1t, wl0t, wInN, 0, 0, 1, 1, wallCol);
const cap0 = [sh0[0] + a.rx * side * wt, sh0[1] + wh, sh0[2] + a.rz * side * wt];
const cap1 = [sh1[0] + b.rx * side * wt, sh1[1] + wh, sh1[2] + b.rz * side * wt];
if (side === 1) addQuad(walls, wl0t, cap0, cap1, wl1t, [0, 1, 0], 0, 0, 1, 1, Math.floor(i / 4) % 2 === 0 ? curbCol : wallCol);
else addQuad(walls, cap0, wl0t, wl1t, cap1, [0, 1, 0], 0, 0, 1, 1, Math.floor(i / 4) % 2 === 0 ? curbCol : wallCol);
const sk0 = [cap0[0] + a.rx * side * 3.5, skirtY, cap0[2] + a.rz * side * 3.5];
const sk1 = [cap1[0] + b.rx * side * 3.5, skirtY, cap1[2] + b.rz * side * 3.5];
const outN = [a.rx * side, 0.25, a.rz * side];
if (side === 1) addQuad(walls, cap0, sk0, sk1, cap1, outN, 0, 0, 1, 1, wallCol.map((c) => c * 0.82));
else addQuad(walls, sk0, cap0, cap1, sk1, outN, 0, 0, 1, 1, wallCol.map((c) => c * 0.82));
}
}
}
const s0 = sampleMainAtT(samples, 0);
const fl = 2.6;
const p0 = [s0.x - s0.rx * hw - s0.fx * fl, s0.y + 0.05, s0.z - s0.rz * hw - s0.fz * fl];
const p1 = [s0.x + s0.rx * hw - s0.fx * fl, s0.y + 0.05, s0.z + s0.rz * hw - s0.fz * fl];
const p2 = [s0.x + s0.rx * hw + s0.fx * fl, s0.y + 0.05, s0.z + s0.rz * hw + s0.fz * fl];
const p3 = [s0.x - s0.rx * hw + s0.fx * fl, s0.y + 0.05, s0.z - s0.rz * hw + s0.fz * fl];
addQuad(checker, p0, p1, p2, p3, [0, 1, 0], 0, 0, 4, 1, [1, 1, 1]);
for (let idx = 0; idx < 8; idx++) {
const row = Math.floor(idx / 2);
const col = idx % 2;
const dist = 10 + row * 7.6 + col * 1.4;
const gt = ((1 - dist / circuit.length) % 1 + 1) % 1;
const gs = sampleMainAtT(samples, gt);
const lat = (col === 0 ? -1 : 1) * 4.4;
const cx = gs.x + gs.rx * lat;
const cz = gs.z + gs.rz * lat;
const y = gs.y + 0.055;
const bw = 2.15, bl = 3.2, lw = 0.24;
const ang = Math.atan2(gs.fx, -gs.fz);
addBox(curbs, cx + gs.fx * bl * 0.5, y, cz + gs.fz * bl * 0.5, bw * 2, 0.04, lw, [0.97, 0.98, 1.0], ang);
addBox(curbs, cx - gs.rx * bw, y, cz - gs.rz * bw, lw, 0.04, bl, [0.97, 0.98, 1.0], ang);
addBox(curbs, cx + gs.rx * bw, y, cz + gs.rz * bw, lw, 0.04, bl, [0.97, 0.98, 1.0], ang);
}
return { road, curbs, walls, checker };
}
export function buildShortcutBridgeMesh(circuit) {
const deck = createBuilder();
const structure = createBuilder();
const samples = circuit.shortcut.samples;
const hw = circuit.shortcut.halfWidth;
const isCanyon = circuit.def.theme === 'canyon';
const railCol = isCanyon ? [0.58, 0.34, 0.16] : [0.96, 0.88, 0.72];
const pileCol = isCanyon ? [0.46, 0.27, 0.14] : [0.45, 0.34, 0.25];
const glowCol = [0.22, 0.88, 1.0];
const baseDrop = isCanyon ? -12 : -5;
for (let i = 0; i < samples.length - 1; i++) {
const a = samples[i];
const b = samples[i + 1];
const v0 = a.s * 0.08;
const v1 = b.s * 0.08;
const al = [a.x - a.rx * hw, a.y + 0.05, a.z - a.rz * hw];
const ar = [a.x + a.rx * hw, a.y + 0.05, a.z + a.rz * hw];
const bl = [b.x - b.rx * hw, b.y + 0.05, b.z - b.rz * hw];
const br = [b.x + b.rx * hw, b.y + 0.05, b.z + b.rz * hw];
addQuad(deck, al, ar, br, bl, [0, 1, 0], 0, v0, 1, v1, [1, 1, 1]);
const thick = 0.85;
for (const side of [-1, 1]) {
const a0 = [a.x + a.rx * side * hw, a.y + 0.05, a.z + a.rz * side * hw];
const b0 = [b.x + b.rx * side * hw, b.y + 0.05, b.z + b.rz * side * hw];
const aD = [a0[0], a0[1] - thick, a0[2]];
const bD = [b0[0], b0[1] - thick, b0[2]];
if (side === 1) addQuad(structure, a0, aD, bD, b0, [a.rx, 0, a.rz], 0, 0, 1, 1, railCol);
else addQuad(structure, aD, a0, b0, bD, [-a.rx, 0, -a.rz], 0, 0, 1, 1, railCol);
if (i % 4 === 0 && i > 0 && i < samples.length - 2) {
const px = a.x + a.rx * side * (hw - 0.15);
const pz = a.z + a.rz * side * (hw - 0.15);
addBox(structure, px, a.y + 0.72, pz, 0.42, 1.35, 0.42, railCol);
addBox(structure, px, a.y + 1.44, pz, 0.48, 0.24, 0.48, glowCol);
const pH = a.y - baseDrop;
addCyl(structure, px, baseDrop + pH * 0.5, pz, 0.46, 0.56, pH, 8, pileCol);
}
}
if (i > 3 && i < samples.length - 5) {
for (const side of [-1, 1]) {
const ex = side * (hw - 0.16);
const a0x = a.x + a.rx * ex, a0z = a.z + a.rz * ex;
const b0x = b.x + b.rx * ex, b0z = b.z + b.rz * ex;
const rx = a.rx * side * 0.16, rz = a.rz * side * 0.16;
const inN = [-a.rx * side, 0.1, -a.rz * side];
const outN = [a.rx * side, 0.1, a.rz * side];
for (const [ry, rh] of [[1.05, 0.22], [0.56, 0.16]]) {
const ay0 = a.y + ry, ay1 = ay0 + rh;
const by0 = b.y + ry, by1 = by0 + rh;
addQuad(structure, [a0x - rx, ay1, a0z - rz], [a0x + rx, ay1, a0z + rz], [b0x + rx, by1, b0z + rz], [b0x - rx, by1, b0z - rz], [0, 1, 0], 0, 0, 1, 1, railCol);
addQuad(structure, [a0x - rx, ay0, a0z - rz], [b0x - rx, by0, b0z - rz], [b0x - rx, by1, b0z - rz], [a0x - rx, ay1, a0z - rz], inN, 0, 0, 1, 1, railCol);
addQuad(structure, [b0x + rx, by0, b0z + rz], [a0x + rx, ay0, a0z + rz], [a0x + rx, ay1, a0z + rz], [b0x + rx, by1, b0z + rz], outN, 0, 0, 1, 1, railCol);
}
}
}
}
return { deck, structure };
}
export function buildBoostPadMesh() {
return {
positions: [-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, -0.5],
uvs: [0, 1, 1, 1, 1, 0, 0, 0],
colors: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
indices: [0, 1, 2, 0, 2, 3],
};
}
export function buildKartMesh(racer) {
const body = createBuilder();
const trim = createBuilder();
const dark = createBuilder();
const chrome = createBuilder();
const helmet = createBuilder();
const pc = racer.rgb;
const tc = racer.trim;
const tire = [0.11, 0.12, 0.15];
const alloy = [0.85, 0.89, 0.94];
const steel = [0.72, 0.76, 0.82];
addBox(dark, 0, 0.34, 0.0, 1.56, 0.22, 2.75, tire);
addBox(body, 0, 0.52, -1.16, 1.06, 0.34, 0.95, pc, 0, -0.18);
addBox(body, 0, 0.44, -1.58, 0.84, 0.22, 0.34, pc);
addBox(trim, 0, 0.65, -1.06, 0.36, 0.11, 1.15, tc, 0, -0.16); // Center livery stripe
addBox(dark, 0, 0.34, -1.55, 1.58, 0.16, 0.28, tire); // Front bumper bar
for (const s of [-1, 1]) {
addBox(body, s * 0.82, 0.54, 0.02, 0.50, 0.42, 1.52, pc);
addBox(trim, s * 1.06, 0.56, 0.02, 0.08, 0.16, 1.38, tc);
addBox(body, s * 0.68, 0.66, 0.88, 0.58, 0.44, 0.84, pc); // Rear engine shoulders
}
addBox(body, 0, 0.72, 0.92, 0.92, 0.48, 0.90, pc);
addBox(dark, 0, 0.86, 1.06, 0.68, 0.24, 0.56, [0.2, 0.23, 0.28]);
addBox(chrome, -0.46, 1.18, 1.24, 0.09, 0.58, 0.16, steel);
addBox(chrome, 0.46, 1.18, 1.24, 0.09, 0.58, 0.16, steel);
addBox(body, 0, 1.44, 1.28, 1.84, 0.11, 0.48, pc, 0, 0.16);
addBox(trim, 0, 1.46, 1.28, 0.44, 0.12, 0.49, tc, 0, 0.16);
addBox(trim, -0.94, 1.46, 1.28, 0.08, 0.34, 0.58, tc);
addBox(trim, 0.94, 1.46, 1.28, 0.08, 0.34, 0.58, tc);
addCyl(chrome, -0.34, 0.84, 1.56, 0.13, 0.10, 0.68, 10, alloy, 'z');
addCyl(chrome, 0.34, 0.84, 1.56, 0.13, 0.10, 0.68, 10, alloy, 'z');
addCyl(dark, -0.34, 0.84, 1.91, 0.09, 0.09, 0.04, 8, [0.05, 0.05, 0.07], 'z');
addCyl(dark, 0.34, 0.84, 1.91, 0.09, 0.09, 0.04, 8, [0.05, 0.05, 0.07], 'z');
addBox(dark, 0, 0.82, -0.42, 0.46, 0.10, 0.10, tire);
addBox(body, 0, 0.88, 0.42, 0.78, 0.62, 0.18, pc);
addBox(trim, 0, 1.04, 0.12, 0.68, 0.56, 0.46, pc);
addBox(body, 0, 1.04, 0.12, 0.24, 0.58, 0.48, tc);
addSphere(helmet, 0, 1.62, 0.08, 0.39, 0.37, 0.42, 10, 14, racer.helmet);
addBox(dark, 0, 1.64, -0.22, 0.56, 0.18, 0.24, [0.08, 0.14, 0.26]); // Glossy visor
return { body, trim, dark, chrome, helmet };
}
export function buildWheelMesh(radius = 0.46, width = 0.34) {
const b = createBuilder();
addCyl(b, 0, 0, 0, radius, radius, width, 14, [0.10, 0.11, 0.14], 'x');
addCyl(b, 0, 0, 0, radius * 0.56, radius * 0.56, width + 0.04, 10, [0.88, 0.91, 0.96], 'x');
addBox(b, 0, 0, 0, width + 0.06, radius * 0.86, 0.10, [0.35, 0.40, 0.48]);
addBox(b, 0, 0, 0, width + 0.06, 0.10, radius * 0.86, [0.35, 0.40, 0.48]);
return b;
}
export function buildGantryMesh(roadWidth) {
const frame = createBuilder();
const banner = createBuilder();
const hw = roadWidth * 0.5 + 1.8;
const h = 9.2;
const pCol = [0.95, 0.96, 0.98];
const dark = [0.14, 0.18, 0.26];
const red = [0.90, 0.22, 0.24];
for (const s of [-1, 1]) {
addBox(frame, s * hw, h * 0.5, 0, 1.8, h, 2.2, pCol);
addBox(frame, s * hw, 0.9, 0, 2.5, 1.8, 2.8, dark);
addBox(frame, s * hw, h - 0.6, 0, 2.4, 1.0, 2.6, red);
addBox(frame, s * (hw - 0.5), h + 1.4, 0, 0.16, 2.4, 0.16, dark);
addBox(frame, s * (hw - 0.5) + s * 0.65, h + 2.1, 0, 1.4, 0.65, 0.08, [0.98, 0.78, 0.16]);
}
addBox(frame, 0, h - 0.4, 0, hw * 2, 2.8, 1.4, dark);
addBox(frame, 0, h - 2.25, 0, 16.5, 1.05, 1.2, [0.09, 0.11, 0.16]);
for (let i = 0; i < 4; i++) {
addBox(frame, (i - 1.5) * 4.0, h - 2.25, 0.62, 1.55, 0.96, 0.28, [0.16, 0.18, 0.24]);
}
const bw = hw - 0.6, y0 = h - 1.75, y1 = h + 0.95;
addQuad(banner, [-bw, y0, 0.74], [bw, y0, 0.74], [bw, y1, 0.74], [-bw, y1, 0.74], [0, 0, 1], 0, 1, 1, 0, [1, 1, 1]);
addQuad(banner, [bw, y0, -0.74], [-bw, y0, -0.74], [-bw, y1, -0.74], [bw, y1, -0.74], [0, 0, -1], 0, 1, 1, 0, [1, 1, 1]);
return { frame, banner };
}
export function buildItemBoxMesh() {
const b = createBuilder();
addBox(b, 0, 0, 0, 1.45, 1.45, 1.45, [1.0, 0.92, 0.45]);
addBox(b, 0, 0, 0, 1.62, 0.18, 1.62, [1.0, 1.0, 1.0]);
addBox(b, 0, 0, 0, 1.62, 1.62, 0.18, [0.35, 0.94, 1.0]);
addBox(b, 0, 0, 0, 0.18, 1.62, 1.62, [1.0, 0.45, 0.85]);
return b;
}
export function buildSceneryMeshes(circuit) {
const theme = circuit.def.theme;
const solid = createBuilder();
const facadeMesh = createBuilder();
const lighthouseMesh = createBuilder();
const strataMesh = createBuilder();
const lights = [];
const rngState = { s: 421 + circuit.index * 997 };
const rnd = () => { rngState.s = (rngState.s * 16807) % 2147483647; return rngState.s / 2147483647; };
const addPalm = (x, y, z, scale = 1) => {
const segs = 6;
let cx = x, cy = y, cz = z;
const leanX = (rnd() - 0.5) * 0.48;
const leanZ = (rnd() - 0.5) * 0.48;
for (let i = 0; i < segs; i++) {
const h = 1.65 * scale;
addCyl(solid, cx, cy + h * 0.5, cz, (0.34 - i * 0.03) * scale, (0.44 - i * 0.03) * scale, h, 8, i % 2 === 0 ? [0.56, 0.40, 0.26] : [0.49, 0.34, 0.21]);
cx += leanX * scale;
cz += leanZ * scale;
cy += h * 0.94;
}
for (let f = 0; f < 8; f++) {
const a = (f / 8) * Math.PI * 2 + rnd() * 0.25;
const dx = Math.cos(a), dz = Math.sin(a);
const col1 = f % 2 === 0 ? [0.16, 0.66, 0.24] : [0.22, 0.72, 0.28];
addBox(solid, cx + dx * 1.45 * scale, cy + 0.55 * scale, cz + dz * 1.45 * scale, 2.8 * scale, 0.14 * scale, 1.05 * scale, col1, -a, -0.35);
addBox(solid, cx + dx * 3.35 * scale, cy - 0.05 * scale, cz + dz * 3.35 * scale, 2.4 * scale, 0.12 * scale, 0.78 * scale, [0.12, 0.52, 0.20], -a, 0.52);
}
};
const addVilla = (x, y, z, w, h, d, rotY = 0) => {
addBox(facadeMesh, x, y + h * 0.5, z, w, h, d, [1, 1, 1], rotY);
addBox(solid, x, y + h + 1.1, z, w + 1.4, 2.2, d + 1.4, theme === 'harbor' ? [0.22, 0.28, 0.44] : [0.78, 0.32, 0.18], rotY);
addBox(solid, x, y + h + 2.5, z, w * 0.65, 1.2, d * 0.65, theme === 'harbor' ? [0.18, 0.23, 0.36] : [0.70, 0.26, 0.14], rotY);
};
const addGrandstand = (x, y, z, rotY, len = 28) => {
const cr = Math.cos(rotY), sr = Math.sin(rotY);
const xf = (lx, ly, lz) => [x + lx * cr + lz * sr, y + ly, z - lx * sr + lz * cr];
addBox(solid, ...xf(0, 1.2, 0), 8, 2.4, len, [0.88, 0.86, 0.82], rotY);
addBox(solid, ...xf(2.0, 3.2, 0), 4.6, 2.2, len, [0.80, 0.78, 0.74], rotY);
addBox(solid, ...xf(3.6, 5.2, 0), 2.4, 2.0, len, [0.74, 0.72, 0.68], rotY);
const crowdCols = [[0.92, 0.22, 0.25], [0.16, 0.45, 0.92], [0.98, 0.78, 0.14], [0.10, 0.74, 0.52], [0.96, 0.42, 0.70], [0.98, 0.98, 1.0]];
for (let t = -len * 0.44; t <= len * 0.44; t += 2.1) {
addBox(solid, ...xf(-0.8, 2.85, t), 0.75, 0.95, 0.75, crowdCols[Math.floor(rnd() * crowdCols.length)], rotY);
addBox(solid, ...xf(1.6, 4.75, t + 0.6), 0.75, 0.95, 0.75, crowdCols[Math.floor(rnd() * crowdCols.length)], rotY);
addBox(solid, ...xf(3.5, 6.65, t), 0.75, 0.95, 0.75, crowdCols[Math.floor(rnd() * crowdCols.length)], rotY);
}
addBox(solid, ...xf(1.4, 9.4, 0), 9.6, 0.55, len + 2.0, theme === 'canyon' ? [0.76, 0.38, 0.18] : [0.14, 0.34, 0.72], rotY);
addBox(solid, ...xf(-3.0, 8.95, 0), 0.35, 0.55, len + 1.8, [0.98, 0.78, 0.18], rotY);
for (const s of [-1, 1]) {
addCyl(solid, ...xf(-2.6, 5.2, s * len * 0.46), 0.25, 0.25, 8.2, 6, [0.9, 0.92, 0.95]);
addCyl(solid, ...xf(4.6, 5.2, s * len * 0.46), 0.25, 0.25, 8.2, 6, [0.9, 0.92, 0.95]);
}
for (let t = -len * 0.42; t <= len * 0.42; t += 3.2) {
addBox(solid, ...xf(-3.1, 8.25, t), 0.15, 0.9, 1.4, crowdCols[Math.floor(rnd() * crowdCols.length)], rotY);
}
};
addGrandstand(-23, 0, -24, 0, 34);
addGrandstand(23, 0, -28, Math.PI, 30);
if (theme === 'coastal') {
addBox(solid, -74, -2.5, -14, 92, 8.5, 195, [0.32, 0.56, 0.26]);
addBox(solid, -96, 5.2, -30, 56, 12, 140, [0.38, 0.60, 0.28]);
addVilla(-52, 1.5, -12, 16, 11, 14, 0.15);
addVilla(-58, 1.5, -42, 18, 13, 15, -0.1);
addVilla(-55, 1.5, -74, 15, 10, 14, 0.2);
addVilla(-76, 10.5, -24, 20, 14, 18, 0.1);
addVilla(-74, 10.5, -62, 18, 12, 16, -0.15);
addVilla(84, -2.0, -252, 18, 11, 16, 0.4);
addVilla(144, -2.0, -258, 22, 14, 18, -0.2);
const vCol = [0.86, 0.79, 0.67];
const vDark = [0.70, 0.63, 0.52];
const vX = -28, vZ = -196;
addBox(solid, vX, 22.0, vZ, 118, 3.0, 7.6, vCol, 0.22);
addBox(solid, vX, 23.9, vZ, 120, 1.0, 8.4, [0.94, 0.88, 0.76], 0.22);
for (let k = -4; k <= 4; k++) {
const px = vX + k * 14 * Math.cos(0.22);
const pz = vZ - k * 14 * Math.sin(0.22);
addBox(solid, px, 10.0, pz, 4.6, 25, 6.8, vCol, 0.22);
if (k < 4) {
addBox(solid, px + 7 * Math.cos(0.22), 18.8, pz - 7 * Math.sin(0.22), 10.6, 2.8, 6.0, vDark, 0.22);
}
}
addCyl(solid, 54, -1.0, -112, 7.5, 11.5, 5.5, 12, [0.54, 0.50, 0.44]);
addCyl(lighthouseMesh, 54, 13.5, -112, 2.4, 3.8, 25, 14, [1, 1, 1]);
addCyl(solid, 54, 26.6, -112, 3.5, 3.5, 1.4, 14, [0.16, 0.20, 0.28]);
addCyl(solid, 54, 29.2, -112, 2.1, 2.1, 3.8, 12, [1.0, 0.94, 0.62]);
addCyl(solid, 54, 32.0, -112, 0.2, 2.8, 2.4, 12, [0.85, 0.18, 0.20]);
lights.push([54, 29.2, -112]);
const boats = [[88, -68, 0.4], [148, -108, -0.35], [116, -24, 0.7], [58, 52, 0.25], [278, -92, 0.55]];
for (const [bx, bz, rot] of boats) {
addBox(solid, bx, -1.9, bz, 2.7, 1.3, 8.2, [0.97, 0.98, 1.0], rot);
addBox(solid, bx, -1.25, bz, 2.2, 0.35, 6.4, [0.14, 0.36, 0.64], rot);
addBox(solid, bx, 4.0, bz - 0.5, 0.22, 11.2, 0.22, [0.35, 0.28, 0.22], rot);
addBox(solid, bx, 2.0, bz + 1.2, 0.14, 2.4, 3.6, [1.0, 0.99, 0.96], rot);
addBox(solid, bx, 4.2, bz + 0.85, 0.14, 2.4, 2.5, [0.98, 0.97, 0.94], rot);
addBox(solid, bx, 6.4, bz + 0.4, 0.14, 2.4, 1.4, [0.96, 0.95, 0.92], rot);
addBox(solid, bx, 8.1, bz + 0.05, 0.14, 1.4, 0.7, [0.94, 0.93, 0.90], rot);
}
for (let i = 0; i < circuit.samples.length; i += 14) {
const s = circuit.samples[i];
if (s.t < 0.05 || s.t > 0.95) continue;
const side = (i % 28 === 0) ? -1 : 1;
const dist = circuit.halfWidth + 8.5 + rnd() * 4.5;
if (s.t > 0.13 && s.t < 0.38 && side === 1) continue;
addPalm(s.x + s.rx * side * dist, s.y - 0.4, s.z + s.rz * side * dist, 0.92 + rnd() * 0.42);
}
} else if (theme === 'canyon') {
const mesas = [
[-155, -278, 128, 46, 56], [-285, -155, 68, 50, 96], [-282, 48, 62, 42, 82],
[68, -165, 58, 38, 68], [76, 62, 54, 34, 72], [-44, 275, 92, 40, 46],
[-236, 178, 62, 36, 66], [34, -272, 68, 36, 52],
];
for (const [mx, mz, w, h, d] of mesas) {
addBox(strataMesh, mx, -10 + h * 0.32, mz, w, h * 0.64, d, [0.92, 0.88, 0.84]);
addBox(strataMesh, mx, -10 + h * 0.72, mz, w * 0.84, h * 0.34, d * 0.84, [1.0, 0.96, 0.92]);
addBox(strataMesh, mx, -10 + h * 0.94, mz, w * 0.68, h * 0.22, d * 0.68, [1.05, 0.98, 0.92]);
}
const ax = -156, az = -194;
addBox(strataMesh, ax, 28, az, 72, 9.0, 14, [1.0, 0.96, 0.92], 0);
addBox(strataMesh, ax - 31, 9, az, 14, 42, 14, [0.92, 0.84, 0.80], 0);
addBox(strataMesh, ax + 31, 9, az, 14, 42, 14, [0.92, 0.84, 0.80], 0);
addBox(solid, -100, -10.5, 0, 620, 2, 620, [0.76, 0.44, 0.24]);
for (let i = 0; i < circuit.samples.length; i += 14) {
const s = circuit.samples[i];
if (s.t < 0.06 || s.t > 0.94) continue;
const side = (i % 28 === 0) ? -1 : 1;
if (s.t > 0.14 && s.t < 0.40 && side === -1) continue;
const cx = s.x + s.rx * side * (circuit.halfWidth + 8 + rnd() * 6);
const cz = s.z + s.rz * side * (circuit.halfWidth + 8 + rnd() * 6);
const cy = s.y;
addCyl(solid, cx, cy + 3.2, cz, 0.62, 0.72, 6.4, 8, [0.22, 0.56, 0.24]);
addCyl(solid, cx + 1.3, cy + 4.0, cz, 0.42, 0.45, 2.6, 7, [0.20, 0.52, 0.22]);
addBox(solid, cx + 0.65, cy + 2.8, cz, 1.4, 0.65, 0.65, [0.20, 0.52, 0.22]);
}
} else {
const archPts = [0.06, 0.16, 0.48, 0.62, 0.78, 0.92];
for (const at of archPts) {
const s = sampleMainAtT(circuit.samples, at);
const hw = circuit.halfWidth + 3.0;
const rot = Math.atan2(s.fx, -s.fz);
for (const side of [-1, 1]) {
const px = s.x + s.rx * side * hw;
const pz = s.z + s.rz * side * hw;
addBox(solid, px, s.y + 5.5, pz, 2.2, 11.2, 2.4, [0.36, 0.34, 0.40], rot);
}
addBox(solid, s.x, s.y + 10.6, s.z, hw * 2 + 1.5, 1.4, 1.8, [0.28, 0.26, 0.34], rot);
for (let k = -4; k <= 4; k++) {
const lx = s.x + s.rx * k * 2.5;
const ly = s.y + 9.2 - (1 - Math.abs(k) / 4) * 1.1;
const lz = s.z + s.rz * k * 2.5;
addSphere(solid, lx, ly, lz, 0.58, 0.72, 0.58, 6, 8, [1.0, 0.76, 0.26]);
lights.push([lx, ly, lz]);
}
}
addVilla(-44, 0, -24, 16, 11, 20, 0.05);
addVilla(-44, 0, -68, 18, 12, 22, -0.04);
addVilla(-42, 0, 26, 16, 10, 18, 0.08);
for (let i = 0; i < circuit.samples.length; i += 16) {
const s = circuit.samples[i];
if (s.t < 0.05 || s.t > 0.95) continue;
for (const side of [-1, 1]) {
if (s.t > 0.15 && s.t < 0.39 && side === 1) continue;
const px = s.x + s.rx * side * (circuit.halfWidth + 5.8);
const pz = s.z + s.rz * side * (circuit.halfWidth + 5.8);
addCyl(solid, px, s.y + 3.8, pz, 0.18, 0.24, 7.6, 6, [0.16, 0.19, 0.26]);
addSphere(solid, px, s.y + 7.8, pz, 0.62, 0.78, 0.62, 6, 8, [1.0, 0.80, 0.32]);
lights.push([px, s.y + 7.8, pz]);
}
}
}
return { solid, facadeMesh, lighthouseMesh, strataMesh, lights };
}
