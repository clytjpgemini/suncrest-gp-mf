export class ChaseCamera {
constructor() {
this.x = 0;
this.y = 8;
this.z = 22;
this.tx = 0;
this.ty = 2;
this.tz = -10;
this.fov = 58;
this.yaw = 0;
this.shake = 0;
this.mode = 'chase';
}
snapBehind(kart, dist = 11.8, height = 5.4, lookAhead = 14) {
const fx = Math.sin(kart.heading);
const fz = -Math.cos(kart.heading);
this.x = kart.x - fx * dist;
this.y = kart.y + height;
this.z = kart.z - fz * dist;
this.tx = kart.x + fx * lookAhead;
this.ty = kart.y + 1.5;
this.tz = kart.z + fz * lookAhead;
this.yaw = kart.heading;
this.fov = 58;
}
}
export function updateChaseCamera(cam, kart, mode, time, dt) {
if (mode === 'title') {
const ang = time * 0.24;
const rad = 26;
cam.x = Math.sin(ang) * rad + 4;
cam.y = 9.5 + Math.sin(time * 0.5) * 1.4;
cam.z = Math.cos(ang) * rad + 18;
cam.tx = 0;
cam.ty = 2.6;
cam.tz = -16;
cam.fov = 54;
return;
}
if (mode === 'countdown') {
const wantX = 0.0;
const wantY = 8.4;
const wantZ = 42.5;
const k = Math.min(1, dt * 4);
cam.x += (wantX - cam.x) * k;
cam.y += (wantY - cam.y) * k;
cam.z += (wantZ - cam.z) * k;
cam.tx = 0;
cam.ty = 3.2;
cam.tz = -24;
cam.fov = 58;
return;
}
if (mode === 'finished') {
const fx = Math.sin(kart.heading);
const fz = -Math.cos(kart.heading);
const rx = Math.cos(kart.heading);
const rz = Math.sin(kart.heading);
cam.x = kart.x - fx * 15.5 + rx * 5.2;
cam.y = kart.groundY + 6.2;
cam.z = kart.z - fz * 15.5 + rz * 5.2;
cam.tx = kart.x + fx * 14 - rx * 1.5;
cam.ty = kart.groundY + 3.8;
cam.tz = kart.z + fz * 14 - rz * 1.5;
cam.fov = 57;
return;
}
let diff = kart.heading - cam.yaw;
while (diff > Math.PI) diff -= Math.PI * 2;
while (diff < -Math.PI) diff += Math.PI * 2;
const driftLead = kart.drifting ? kart.driftDir * 0.11 : 0;
cam.yaw += (diff + driftLead * 0.25) * Math.min(1, dt * 6.8);
const fx = Math.sin(cam.yaw);
const fz = -Math.cos(cam.yaw);
const boosting = kart.boostTimer > 0 || kart.overdriveTimer > 0;
const dist = boosting ? 12.8 : 11.4;
const height = boosting ? 4.9 : 5.2;
const targetFov = boosting ? 69 : (kart.drifting ? 62 : 57);
cam.fov += (targetFov - cam.fov) * Math.min(1, dt * 6.2);
const shakeAmt = kart.shockwaveTimer > 0 ? 0.35 : (boosting ? 0.10 : 0);
const sx = Math.sin(time * 57) * shakeAmt;
const sy = Math.cos(time * 63) * shakeAmt * 0.7;
const wx = kart.x - fx * dist + sx;
const wy = kart.groundY + height + sy;
const wz = kart.z - fz * dist;
const smooth = Math.min(1, dt * 11);
cam.x += (wx - cam.x) * smooth;
cam.y += (wy - cam.y) * smooth;
cam.z += (wz - cam.z) * smooth;
cam.tx = kart.x + fx * 15;
cam.ty = kart.groundY + 1.85;
cam.tz = kart.z + fz * 15;
}
export function computeViewProjection(cam, aspect) {
const view = mat4LookAt(cam.x, cam.y, cam.z, cam.tx, cam.ty, cam.tz, 0, 1, 0);
const proj = mat4Perspective((cam.fov * Math.PI) / 180, aspect, 0.5, 1100);
return { view, proj, vp: mat4Mul(proj, view) };
}
export function mat4Perspective(fovy, aspect, near, far) {
const f = 1 / Math.tan(fovy * 0.5);
const nf = 1 / (near - far);
const o = new Float32Array(16);
o[0] = f / aspect;
o[5] = f;
o[10] = (far + near) * nf;
o[11] = -1;
o[14] = (2 * far * near) * nf;
return o;
}
export function mat4LookAt(ex, ey, ez, cx, cy, cz, ux, uy, uz) {
let zx = ex - cx, zy = ey - cy, zz = ez - cz;
let len = Math.hypot(zx, zy, zz) || 1;
zx /= len; zy /= len; zz /= len;
let xx = uy * zz - uz * zy;
let xy = uz * zx - ux * zz;
let xz = ux * zy - uy * zx;
len = Math.hypot(xx, xy, xz) || 1;
xx /= len; xy /= len; xz /= len;
const yx = zy * xz - zz * xy;
const yy = zz * xx - zx * xz;
const yz = zx * xy - zy * xx;
const o = new Float32Array(16);
o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0;
o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0;
o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
o[12] = -(xx * ex + xy * ey + xz * ez);
o[13] = -(yx * ex + yy * ey + yz * ez);
o[14] = -(zx * ex + zy * ey + zz * ez);
o[15] = 1;
return o;
}
export function mat4Mul(a, b) {
const o = new Float32Array(16);
for (let i = 0; i < 4; i++) {
const b0 = b[i * 4], b1 = b[i * 4 + 1], b2 = b[i * 4 + 2], b3 = b[i * 4 + 3];
o[i * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
o[i * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
o[i * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
o[i * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
}
return o;
}
