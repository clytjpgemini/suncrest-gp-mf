import { createMeshBuffers, createProceduralTextures, createShaderPrograms } from './gl.js';
import {
buildBoostPadMesh,
buildGantryMesh,
buildItemBoxMesh,
buildKartMesh,
buildSceneryMeshes,
buildShortcutBridgeMesh,
buildSkySphere,
buildTrackMesh,
buildWaterPlane,
buildWheelMesh,
} from './meshes.js';
import { DRIFT_TIERS } from './physics.js';
import { RACER_ROSTER } from './ai.js';
import { sampleMainAtT } from './tracks.js';
function mat4Identity() {
const m = new Float32Array(16);
m[0] = m[5] = m[10] = m[15] = 1;
return m;
}
function mat4Compose(tx, ty, tz, rotY, rotX, rotZ, sx, sy, sz) {
const cy = Math.cos(-rotY), syR = Math.sin(-rotY);
const cx = Math.cos(rotX), sxR = Math.sin(rotX);
const cz = Math.cos(rotZ), szR = Math.sin(rotZ);
const r00 = cy * cz + syR * sxR * szR;
const r01 = cz * syR * sxR - cy * szR;
const r02 = cx * syR;
const r10 = cx * szR;
const r11 = cx * cz;
const r12 = -sxR;
const r20 = cy * sxR * szR - cz * syR;
const r21 = syR * szR + cy * cz * sxR;
const r22 = cy * cx;
const m = new Float32Array(16);
m[0] = r00 * sx; m[1] = r10 * sx; m[2] = r20 * sx;
m[4] = r01 * sy; m[5] = r11 * sy; m[6] = r21 * sy;
m[8] = r02 * sz; m[9] = r12 * sz; m[10] = r22 * sz;
m[12] = tx; m[13] = ty; m[14] = tz; m[15] = 1;
return m;
}
function mat3NormalFromMat4(m) {
const o = new Float32Array(9);
o[0] = m[0]; o[1] = m[1]; o[2] = m[2];
o[3] = m[4]; o[4] = m[5]; o[5] = m[6];
o[6] = m[8]; o[7] = m[9]; o[8] = m[10];
return o;
}
function makeQuadFx(w, h, col = [1, 1, 1, 1]) {
const hw = w * 0.5, hh = h * 0.5;
return {
positions: [-hw, 0, hh, hw, 0, hh, hw, 0, -hh, -hw, 0, -hh],
uvs: [0, 1, 1, 1, 1, 0, 0, 0],
colors: [...col, ...col, ...col, ...col],
indices: [0, 1, 2, 0, 2, 3],
};
}
function makeUprightQuadFx(w, h, col = [1, 1, 1, 1]) {
const hw = w * 0.5, hh = h * 0.5;
return {
positions: [-hw, -hh, 0, hw, -hh, 0, hw, hh, 0, -hw, hh, 0],
uvs: [0, 1, 1, 1, 1, 0, 0, 0],
colors: [...col, ...col, ...col, ...col],
indices: [0, 1, 2, 0, 2, 3],
};
}
function makeConeMesh(segs = 10) {
const p = [], n = [], u = [], c = [], idx = [];
for (let i = 0; i < segs; i++) {
const a0 = (i / segs) * Math.PI * 2;
const a1 = ((i + 1) / segs) * Math.PI * 2;
const base = p.length / 3;
p.push(0, 0, 1, Math.cos(a0) * 0.5, Math.sin(a0) * 0.5, 0, Math.cos(a1) * 0.5, Math.sin(a1) * 0.5, 0);
n.push(0, 0, 1, Math.cos(a0), Math.sin(a0), 0.3, Math.cos(a1), Math.sin(a1), 0.3);
u.push(0.5, 0, 0, 1, 1, 1);
c.push(1, 1, 1, 1, 1, 1, 1, 1, 1);
idx.push(base, base + 1, base + 2);
}
return { positions: p, normals: n, uvs: u, colors: c, indices: idx };
}
function makeSphereSolid(r = 1, rings = 8, segs = 12) {
const p = [], n = [], u = [], c = [], idx = [];
for (let ri = 0; ri < rings; ri++) {
const p0 = (ri / rings) * Math.PI - Math.PI * 0.5;
const p1 = ((ri + 1) / rings) * Math.PI - Math.PI * 0.5;
for (let s = 0; s < segs; s++) {
const t0 = (s / segs) * Math.PI * 2;
const t1 = ((s + 1) / segs) * Math.PI * 2;
const v = (ph, th) => [Math.cos(ph) * Math.cos(th) * r, Math.sin(ph) * r, Math.cos(ph) * Math.sin(th) * r];
const base = p.length / 3;
const pts = [v(p0, t0), v(p0, t1), v(p1, t1), v(p1, t0)];
for (const q of pts) {
p.push(q[0], q[1], q[2]);
n.push(q[0] / r, q[1] / r, q[2] / r);
u.push(0.5, 0.5);
c.push(1, 1, 1);
}
idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
}
return { positions: p, normals: n, uvs: u, colors: c, indices: idx };
}
export class SceneRenderer {
constructor(gl) {
this.gl = gl;
this.programs = createShaderPrograms(gl);
this.skyMesh = createMeshBuffers(gl, buildSkySphere());
this.padMesh = createMeshBuffers(gl, buildBoostPadMesh(), true);
this.itemMesh = createMeshBuffers(gl, buildItemBoxMesh());
this.wheelMesh = createMeshBuffers(gl, buildWheelMesh(0.46, 0.36));
this.shadowQuad = createMeshBuffers(gl, makeQuadFx(3.1, 4.1), true);
this.ringQuad = createMeshBuffers(gl, makeQuadFx(1, 1), true);
this.tarQuad = createMeshBuffers(gl, makeQuadFx(5.9, 5.9), true);
this.sparkQuad = createMeshBuffers(gl, makeUprightQuadFx(0.65, 0.65), true);
this.confettiQuad = createMeshBuffers(gl, makeUprightQuadFx(0.48, 0.28), true);
this.flameCone = createMeshBuffers(gl, makeConeMesh(10));
this.sphereMesh = createMeshBuffers(gl, makeSphereSolid(1, 9, 14));
this.kartMeshes = RACER_ROSTER.map((r) => {
const m = buildKartMesh(r);
return {
body: createMeshBuffers(gl, m.body),
trim: createMeshBuffers(gl, m.trim),
dark: createMeshBuffers(gl, m.dark),
chrome: createMeshBuffers(gl, m.chrome),
helmet: createMeshBuffers(gl, m.helmet),
};
});
this.textures = null;
this.track = null;
this.bridge = null;
this.gantry = null;
this.scenery = null;
this.waterMesh = null;
this.identity = mat4Identity();
this.identityNorm = mat3NormalFromMat4(this.identity);
}
loadCircuit(circuit) {
const gl = this.gl;
this.circuit = circuit;
this.textures = createProceduralTextures(gl, circuit.def);
const t = buildTrackMesh(circuit);
this.track = {
road: createMeshBuffers(gl, t.road),
curbs: createMeshBuffers(gl, t.curbs),
walls: createMeshBuffers(gl, t.walls),
checker: createMeshBuffers(gl, t.checker),
};
const br = buildShortcutBridgeMesh(circuit);
this.bridge = {
deck: createMeshBuffers(gl, br.deck),
structure: createMeshBuffers(gl, br.structure),
};
const g = buildGantryMesh(circuit.def.roadWidth);
this.gantry = {
frame: createMeshBuffers(gl, g.frame),
banner: createMeshBuffers(gl, g.banner),
};
const sc = buildSceneryMeshes(circuit);
this.scenery = {
solid: createMeshBuffers(gl, sc.solid),
facade: createMeshBuffers(gl, sc.facadeMesh),
lighthouse: createMeshBuffers(gl, sc.lighthouseMesh),
strata: createMeshBuffers(gl, sc.strataMesh),
lights: sc.lights,
};
this.waterMesh = createMeshBuffers(gl, buildWaterPlane(circuit.def.sky.waterLevel));
}
drawWorldMesh(mesh, model, opts = {}) {
const gl = this.gl;
const u = this.programs.world.uniforms;
gl.uniformMatrix4fv(u.uModel, false, model);
gl.uniformMatrix3fv(u.uNormMat, false, mat3NormalFromMat4(model));
gl.uniform1f(u.uUseTex, opts.tex ? 1 : 0);
if (opts.tex) {
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, opts.tex);
gl.uniform1i(u.uTex, 0);
}
const tint = opts.tint || [1, 1, 1];
gl.uniform3f(u.uTint, tint[0], tint[1], tint[2]);
gl.uniform1f(u.uAlpha, opts.alpha ?? 1);
gl.uniform1f(u.uSpecStr, opts.spec ?? 0.22);
gl.uniform1f(u.uShininess, opts.shine ?? 24);
gl.uniform1f(u.uRimStr, opts.rim ?? 0.08);
const em = opts.emissive || [0, 0, 0];
gl.uniform3f(u.uEmissive, em[0], em[1], em[2]);
gl.bindVertexArray(mesh.vao);
if (mesh.indexed) gl.drawElements(gl.TRIANGLES, mesh.count, mesh.idxType, 0);
else gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
}
drawFxMesh(mesh, model, tex, tint, uvShift = 0) {
const gl = this.gl;
const u = this.programs.fx.uniforms;
gl.uniformMatrix4fv(u.uModel, false, model);
gl.uniform1f(u.uUseTex, tex ? 1 : 0);
if (tex) {
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, tex);
gl.uniform1i(u.uTex, 0);
}
gl.uniform4f(u.uTint, tint[0], tint[1], tint[2], tint[3]);
gl.uniform1f(u.uUvShift, uvShift);
gl.bindVertexArray(mesh.vao);
if (mesh.indexed) gl.drawElements(gl.TRIANGLES, mesh.count, mesh.idxType, 0);
else gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
}
}
export function renderWorld3D(renderer, vp, cam, time, mode, countdownVal) {
const gl = renderer.gl;
const sky = renderer.circuit.def.sky;
gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
gl.depthMask(false);
gl.disable(gl.CULL_FACE);
gl.useProgram(renderer.programs.sky.program);
const su = renderer.programs.sky.uniforms;
gl.uniformMatrix4fv(su.uVP, false, vp);
gl.uniform3f(su.uEye, cam.x, cam.y, cam.z);
gl.uniform3fv(su.uTop, sky.top);
gl.uniform3fv(su.uMid, sky.mid);
gl.uniform3fv(su.uHorizon, sky.horizon);
gl.uniform3fv(su.uSunCol, sky.sunColor);
gl.uniform3fv(su.uSunDir, sky.sunDir);
gl.uniform3fv(su.uCloudTint, sky.cloudTint);
gl.uniform1f(su.uTime, time);
gl.uniform1f(su.uNight, sky.isNight ? 1 : 0);
gl.bindVertexArray(renderer.skyMesh.vao);
gl.drawElements(gl.TRIANGLES, renderer.skyMesh.count, renderer.skyMesh.idxType, 0);
gl.enable(gl.CULL_FACE);
gl.depthMask(true);
if (renderer.circuit.def.theme !== 'canyon') {
gl.useProgram(renderer.programs.water.program);
const wu = renderer.programs.water.uniforms;
gl.uniformMatrix4fv(wu.uVP, false, vp);
gl.uniform3fv(wu.uDeep, sky.waterDeep);
gl.uniform3fv(wu.uShallow, sky.waterShallow);
gl.uniform3fv(wu.uSunDir, sky.sunDir);
gl.uniform3fv(wu.uSunCol, sky.sunColor);
gl.uniform3fv(wu.uFogCol, sky.fogColor);
gl.uniform1f(wu.uFogDensity, sky.fogDensity);
gl.uniform3f(wu.uEye, cam.x, cam.y, cam.z);
gl.uniform1f(wu.uTime, time);
gl.uniform1f(wu.uNight, sky.isNight ? 1 : 0);
gl.bindVertexArray(renderer.waterMesh.vao);
gl.drawElements(gl.TRIANGLES, renderer.waterMesh.count, renderer.waterMesh.idxType, 0);
}
gl.useProgram(renderer.programs.world.program);
const u = renderer.programs.world.uniforms;
gl.uniformMatrix4fv(u.uVP, false, vp);
gl.uniform3fv(u.uSunDir, sky.sunDir);
gl.uniform3fv(u.uLightCol, sky.lightColor);
gl.uniform3fv(u.uAmbSky, sky.ambientSky);
gl.uniform3fv(u.uAmbGnd, sky.ambientGround);
gl.uniform3fv(u.uFogCol, sky.fogColor);
gl.uniform1f(u.uFogDensity, sky.fogDensity);
gl.uniform3f(u.uEye, cam.x, cam.y, cam.z);
renderer.drawWorldMesh(renderer.track.road, renderer.identity, { tex: renderer.textures.asphalt, spec: 0.14, shine: 16 });
renderer.drawWorldMesh(renderer.track.curbs, renderer.identity, { spec: 0.08, shine: 10 });
renderer.drawWorldMesh(renderer.track.walls, renderer.identity, { spec: 0.06, shine: 8 });
renderer.drawWorldMesh(renderer.track.checker, renderer.identity, { tex: renderer.textures.checker, spec: 0.12 });
renderer.drawWorldMesh(renderer.bridge.deck, renderer.identity, { tex: renderer.textures.wood, spec: 0.12 });
renderer.drawWorldMesh(renderer.bridge.structure, renderer.identity, { spec: 0.14 });
renderer.drawWorldMesh(renderer.scenery.solid, renderer.identity, { spec: 0.08, shine: 12 });
if (renderer.scenery.facade.count > 0) {
renderer.drawWorldMesh(renderer.scenery.facade, renderer.identity, {
tex: renderer.textures.facade,
emissive: sky.isNight ? [0.16, 0.10, 0.02] : [0, 0, 0],
spec: 0.10,
});
}
if (renderer.scenery.lighthouse.count > 0) {
renderer.drawWorldMesh(renderer.scenery.lighthouse, renderer.identity, { tex: renderer.textures.lighthouse, spec: 0.12 });
}
if (renderer.scenery.strata.count > 0) {
renderer.drawWorldMesh(renderer.scenery.strata, renderer.identity, { tex: renderer.textures.strata, spec: 0.06, shine: 8 });
}
const s0 = sampleMainAtT(renderer.circuit.samples, 0);
const gRot = Math.atan2(s0.fx, -s0.fz);
const gMat = mat4Compose(s0.x, s0.y, s0.z, gRot, 0, 0, 1, 1, 1);
renderer.drawWorldMesh(renderer.gantry.frame, gMat, { spec: 0.25, shine: 26 });
renderer.drawWorldMesh(renderer.gantry.banner, gMat, { tex: renderer.textures.banner, spec: 0.12, emissive: [0.06, 0.06, 0.08] });
const lightsGreen = mode === 'finished' || (mode === 'racing');
const litCount = mode === 'countdown' ? Math.max(1, 4 - Math.floor(countdownVal)) : 4;
for (let i = 0; i < 4; i++) {
const lx = s0.x + s0.rx * ((i - 1.5) * 4.0) - s0.fx * 1.15;
const ly = s0.y + 6.95;
const lz = s0.z + s0.rz * ((i - 1.5) * 4.0) - s0.fz * 1.15;
const on = lightsGreen || i < litCount;
const col = lightsGreen ? [0.16, 1.0, 0.42] : (on ? [1.0, 0.18, 0.12] : [0.22, 0.10, 0.10]);
const lm = mat4Compose(lx, ly, lz, gRot, 0, 0, 0.52, 0.52, 0.36);
renderer.drawWorldMesh(renderer.sphereMesh, lm, { tint: col, emissive: on ? col.map((c) => c * 0.96) : [0, 0, 0], spec: 0.85, shine: 64 });
}
for (const [lx, ly, lz] of renderer.scenery.lights) {
const m = mat4Compose(lx, ly, lz, 0, 0, 0, 0.82, 0.96, 0.82);
renderer.drawWorldMesh(renderer.sphereMesh, m, { tint: [1, 0.84, 0.35], emissive: [0.95, 0.64, 0.18] });
}
gl.useProgram(renderer.programs.fx.program);
gl.uniformMatrix4fv(renderer.programs.fx.uniforms.uVP, false, vp);
gl.disable(gl.CULL_FACE);
for (const pad of renderer.circuit.boostPads) {
const yaw = Math.atan2(pad.fx, -pad.fz);
const pm = mat4Compose(pad.x, pad.y + 0.06, pad.z, yaw, 0, 0, pad.width, 1, pad.length);
renderer.drawFxMesh(renderer.padMesh, pm, renderer.textures.chevron, [1, 1, 1, 0.98], -time * 1.9);
}
gl.enable(gl.CULL_FACE);
}
export function renderKartsAndShadows(renderer, vp, karts, skids, time) {
const gl = renderer.gl;
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
gl.depthMask(false);
gl.disable(gl.CULL_FACE);
gl.useProgram(renderer.programs.fx.program);
gl.uniformMatrix4fv(renderer.programs.fx.uniforms.uVP, false, vp);
for (const sk of skids) {
const sm = mat4Compose(sk.x, sk.y + 0.055, sk.z, sk.yaw, 0, 0, 0.42, 1, sk.len);
renderer.drawFxMesh(renderer.ringQuad, sm, null, [0.05, 0.05, 0.07, Math.min(0.68, sk.alpha)]);
}
for (const k of karts) {
const shScale = 1 + k.hopY * 0.14;
const sm = mat4Compose(k.x, k.groundY + 0.07, k.z, k.heading, 0, 0, shScale, 1, shScale);
renderer.drawFxMesh(renderer.shadowQuad, sm, renderer.textures.shadow, [1, 1, 1, Math.max(0.28, 0.85 - k.hopY * 0.25)]);
}
gl.depthMask(true);
gl.enable(gl.CULL_FACE);
gl.disable(gl.BLEND);
const sky = renderer.circuit.def.sky;
gl.useProgram(renderer.programs.world.program);
const u = renderer.programs.world.uniforms;
gl.uniformMatrix4fv(u.uVP, false, vp);
gl.uniform3fv(u.uSunDir, sky.sunDir);
gl.uniform3fv(u.uLightCol, sky.lightColor);
gl.uniform3fv(u.uAmbSky, sky.ambientSky);
gl.uniform3fv(u.uAmbGnd, sky.ambientGround);
gl.uniform3fv(u.uFogCol, sky.fogColor);
gl.uniform1f(u.uFogDensity, sky.fogDensity);
for (const k of karts) {
const driftVisualYaw = k.drifting ? k.driftDir * 0.28 : 0;
const yaw = k.heading + driftVisualYaw + k.hitSpinAngle;
const km = renderer.kartMeshes[k.index % renderer.kartMeshes.length];
const bodyMat = mat4Compose(k.x, k.y, k.z, yaw, k.visualPitch, -k.visualRoll, 1.05, 1.05, 1.05);
const overdriveGlow = k.overdriveTimer > 0 ? [0.42, 0.30, 0.04] : [0, 0, 0];
renderer.drawWorldMesh(km.body, bodyMat, { spec: 0.72, shine: 52, rim: 0.26, emissive: overdriveGlow });
renderer.drawWorldMesh(km.trim, bodyMat, { spec: 0.52, shine: 38, rim: 0.14 });
renderer.drawWorldMesh(km.dark, bodyMat, { spec: 0.18, shine: 16 });
renderer.drawWorldMesh(km.chrome, bodyMat, { spec: 0.96, shine: 72, rim: 0.35 });
renderer.drawWorldMesh(km.helmet, bodyMat, { spec: 0.90, shine: 68, rim: 0.32 });
const fx = Math.sin(yaw), fz = -Math.cos(yaw);
const rx = Math.cos(yaw), rz = Math.sin(yaw);
const scarfWave = Math.sin(k.scarfPhase) * 0.18;
const scMat = mat4Compose(k.x - fx * 0.48 + rx * scarfWave, k.y + 1.48, k.z - fz * 0.48 + rz * scarfWave, yaw + scarfWave * 0.8, 0.22, 0, 0.22, 0.10, 0.95);
renderer.drawWorldMesh(renderer.itemMesh, scMat, { tint: k.racer.rgb, spec: 0.15 });
const wheelOffsets = [
[-1.08, 0.46, -1.06, true, 0.88],
[1.08, 0.46, -1.06, true, 0.88],
[-1.16, 0.52, 0.98, false, 1.08],
[1.16, 0.52, 0.98, false, 1.08],
];
for (const [wx, wy, wz, front, sc] of wheelOffsets) {
const px = k.x + (rx * wx - fx * wz) * 1.05;
const pz = k.z + (rz * wx - fz * wz) * 1.05;
const wm = mat4Compose(px, k.y + wy, pz, yaw + (front ? k.wheelAngle : 0), k.wheelSpin, 0, sc, sc, sc);
renderer.drawWorldMesh(renderer.wheelMesh, wm, { spec: 0.24, shine: 24 });
}
if (k.exhaustFlame > 0.08 || k.boostTimer > 0 || k.overdriveTimer > 0) {
const fStr = Math.max(k.exhaustFlame, k.boostTimer > 0 ? 1 : 0.75);
const flick = 0.88 + Math.sin(time * 48 + k.index) * 0.16;
const outerCol = k.boostColorTier >= 3 ? [0.14, 0.80, 1.0] : [1.0, 0.56, 0.10];
for (const sx of [-0.36, 0.36]) {
const ex = k.x + (rx * sx - fx * 1.98) * 1.05;
const ey = k.y + 0.88;
const ez = k.z + (rz * sx - fz * 1.98) * 1.05;
const fmOut = mat4Compose(ex, ey, ez, yaw, 0, 0, 0.56 * flick, 0.56 * flick, 2.75 * fStr * flick);
renderer.drawWorldMesh(renderer.flameCone, fmOut, { tint: outerCol, emissive: outerCol.map((c) => c * 1.1) });
const fmMid = mat4Compose(ex, ey, ez, yaw, 0, 0, 0.38 * flick, 0.38 * flick, 2.05 * fStr * flick);
renderer.drawWorldMesh(renderer.flameCone, fmMid, { tint: [1.0, 0.82, 0.25], emissive: [1.0, 0.74, 0.18] });
const fmIn = mat4Compose(ex, ey, ez, yaw, 0, 0, 0.22 * flick, 0.22 * flick, 1.35 * fStr * flick);
renderer.drawWorldMesh(renderer.flameCone, fmIn, { tint: [0.95, 0.99, 1.0], emissive: [0.95, 0.99, 1.0] });
}
}
if (k.dizzyTimer > 0) {
for (let st = 0; st < 5; st++) {
const a = time * 6.5 + (st / 5) * Math.PI * 2;
const sm = mat4Compose(k.x + Math.cos(a) * 1.45, k.y + 2.45 + Math.sin(time * 10 + st) * 0.14, k.z + Math.sin(a) * 1.45, a * 2, 0.4, 0, 0.24, 0.24, 0.24);
renderer.drawWorldMesh(renderer.itemMesh, sm, { tint: [1.0, 0.92, 0.18], emissive: [1.0, 0.82, 0.10] });
}
}
}
}
export function renderItemsAndTelegraphs(renderer, vp, circuit, state, karts, time) {
const gl = renderer.gl;
const sky = circuit.def.sky;
gl.useProgram(renderer.programs.world.program);
const u = renderer.programs.world.uniforms;
gl.uniformMatrix4fv(u.uVP, false, vp);
gl.uniform3fv(u.uSunDir, sky.sunDir);
gl.uniform3fv(u.uLightCol, sky.lightColor);
gl.uniform3fv(u.uAmbSky, sky.ambientSky);
gl.uniform3fv(u.uAmbGnd, sky.ambientGround);
gl.uniform3fv(u.uFogCol, sky.fogColor);
gl.uniform1f(u.uFogDensity, sky.fogDensity);
for (const box of circuit.itemSpawns) {
if (!box.active) continue;
const bob = Math.sin(time * 3.2 + box.id) * 0.24;
const bm = mat4Compose(box.x, box.y + bob, box.z, time * 1.9 + box.id, 0.55, 0.45, 0.96, 0.96, 0.96);
const hue = 0.5 + 0.5 * Math.sin(time * 2.8 + box.id);
renderer.drawWorldMesh(renderer.itemMesh, bm, {
tint: [1.0, 0.82 + hue * 0.18, 0.35 + (1 - hue) * 0.6],
emissive: [0.35, 0.28 + hue * 0.14, 0.18 + (1 - hue) * 0.32],
spec: 0.9,
shine: 64,
});
}
for (const p of state.projectiles) {
const pm = mat4Compose(p.x, p.y, p.z, p.spin, 0, 0, 2.05, 0.56, 2.05);
renderer.drawWorldMesh(renderer.sphereMesh, pm, { tint: [0.14, 0.94, 1.0], emissive: [0.18, 0.90, 1.0] });
const core = mat4Compose(p.x, p.y, p.z, -p.spin, 0, 0, 0.98, 0.88, 0.98);
renderer.drawWorldMesh(renderer.sphereMesh, core, { tint: [1.0, 0.94, 0.30], emissive: [1.0, 0.80, 0.14] });
for (let i = 0; i < p.trail.length; i++) {
const pt = p.trail[i];
const f = i / p.trail.length;
const tm = mat4Compose(pt.x, pt.y, pt.z, p.spin, 0, 0, 0.25 + f * 0.48, 0.18 + f * 0.22, 0.25 + f * 0.48);
renderer.drawWorldMesh(renderer.sphereMesh, tm, { tint: [1.0, 0.56 + f * 0.36, 0.18 + f * 0.7], emissive: [0.95, 0.52, 0.18] });
}
}
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
gl.depthMask(false);
gl.disable(gl.CULL_FACE);
gl.useProgram(renderer.programs.fx.program);
gl.uniformMatrix4fv(renderer.programs.fx.uniforms.uVP, false, vp);
for (const box of circuit.itemSpawns) {
if (!box.active) continue;
const rm = mat4Compose(box.x, box.gy + 0.08, box.z, -time * 1.4, 0, 0, 2.55, 1, 2.55);
renderer.drawFxMesh(renderer.ringQuad, rm, renderer.textures.ring, [1.0, 0.88, 0.32, 0.72]);
}
for (const h of state.hazards) {
const sc = 1.06 + Math.sin(h.pulse) * 0.05;
const hm = mat4Compose(h.x, h.y + 0.06, h.z, 0, 0, 0, sc, 1, sc);
renderer.drawFxMesh(renderer.tarQuad, hm, renderer.textures.tar, [1, 1, 1, 0.98]);
}
for (const k of karts) {
if (k.lockOnTimer > 0) {
const pulse = 3.8 + Math.sin(time * 22) * 0.55;
const lm = mat4Compose(k.x, k.groundY + 0.16, k.z, time * 3.8, 0, 0, pulse, 1, pulse);
renderer.drawFxMesh(renderer.ringQuad, lm, renderer.textures.ring, [1.0, 0.22, 0.16, 0.94]);
const lm2 = mat4Compose(k.x, k.y + 1.3, k.z, -time * 5.2, 0, 0, pulse * 0.72, 1, pulse * 0.72);
renderer.drawFxMesh(renderer.ringQuad, lm2, renderer.textures.ring, [1.0, 0.84, 0.16, 0.88]);
}
if (k.shockwaveTimer > 0) {
const uS = 1 - k.shockwaveTimer / 0.72;
const r = 1.6 + uS * 6.8;
const sm = mat4Compose(k.x, k.groundY + 0.22, k.z, time * 2, 0, 0, r, 1, r);
renderer.drawFxMesh(renderer.ringQuad, sm, renderer.textures.ring, [0.22, 0.92, 1.0, (1 - uS) * 0.95]);
}
if (k.shieldTimer > 0) {
const dm = mat4Compose(k.x, k.y + 1.15, k.z, time * 2.2, 0, 0, 2.35, 1.95, 2.35);
gl.useProgram(renderer.programs.world.program);
gl.uniformMatrix4fv(renderer.programs.world.uniforms.uVP, false, vp);
renderer.drawWorldMesh(renderer.sphereMesh, dm, { tint: [0.28, 0.86, 1.0], emissive: [0.18, 0.72, 1.0], alpha: 0.34, rim: 0.95, spec: 0.9 });
gl.useProgram(renderer.programs.fx.program);
gl.uniformMatrix4fv(renderer.programs.fx.uniforms.uVP, false, vp);
}
}
gl.depthMask(true);
gl.enable(gl.CULL_FACE);
gl.disable(gl.BLEND);
}
export function renderParticlesAndConfetti(renderer, vp, cam, particles, confetti) {
const gl = renderer.gl;
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
gl.depthMask(false);
gl.disable(gl.CULL_FACE);
gl.useProgram(renderer.programs.fx.program);
gl.uniformMatrix4fv(renderer.programs.fx.uniforms.uVP, false, vp);
const camYaw = Math.atan2(cam.x - cam.tx, cam.z - cam.tz);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
for (const p of particles) {
const s = p.size * (0.45 + 0.55 * (p.life / p.maxLife));
const m = mat4Compose(p.x, p.y, p.z, -camYaw, 0, p.rot, s, s, s);
renderer.drawFxMesh(renderer.sparkQuad, m, renderer.textures.spark, [p.r, p.g, p.b, Math.min(1, p.life / p.maxLife * 1.4)]);
}
if (confetti.length > 0) {
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
for (const c of confetti) {
const m = mat4Compose(c.x, c.y, c.z, c.ry, c.rx, c.rz, c.scale, c.scale, c.scale);
renderer.drawFxMesh(renderer.confettiQuad, m, null, [c.r, c.g, c.b, 0.96]);
}
}
gl.depthMask(true);
gl.enable(gl.CULL_FACE);
gl.disable(gl.BLEND);
}
export function spawnDriftSparks(particles, kart, count, tier, rng) {
const info = DRIFT_TIERS[Math.max(1, tier)];
const fx = Math.sin(kart.heading), fz = -Math.cos(kart.heading);
const rx = Math.cos(kart.heading), rz = Math.sin(kart.heading);
for (let i = 0; i < count; i++) {
const side = i % 2 === 0 ? -1.1 : 1.1;
particles.push({
x: kart.x + rx * side - fx * 1.25,
y: kart.y + 0.36 + rng() * 0.25,
z: kart.z + rz * side - fz * 1.25,
vx: -fx * (12 + rng() * 14) + rx * (side * (4 + rng() * 10)),
vy: 3.5 + rng() * 8.5,
vz: -fz * (12 + rng() * 14) + rz * (side * (4 + rng() * 10)),
r: info.rgb[0] + (rng() * 0.14),
g: info.rgb[1] + (rng() * 0.14),
b: info.rgb[2] + (rng() * 0.14),
size: 0.68 + rng() * 0.78 + tier * 0.20,
life: 0.32 + rng() * 0.26,
maxLife: 0.58,
rot: rng() * Math.PI,
});
}
}
