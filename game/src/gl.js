export function createWebGL2Context(canvas) {
const gl = canvas.getContext('webgl2', {
antialias: true,
alpha: false,
depth: true,
preserveDrawingBuffer: true,
});
if (!gl) throw new Error('WebGL2 is required to run Suncrest Grand Prix.');
gl.enable(gl.DEPTH_TEST);
gl.depthFunc(gl.LEQUAL);
gl.enable(gl.CULL_FACE);
gl.cullFace(gl.BACK);
gl.clearColor(0.32, 0.67, 0.94, 1);
return gl;
}
function compile(gl, type, src) {
const s = gl.createShader(type);
gl.shaderSource(s, src);
gl.compileShader(s);
if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
throw new Error('Shader compile error: ' + gl.getShaderInfoLog(s));
}
return s;
}
export function compileShaderProgram(gl, vsSrc, fsSrc) {
const p = gl.createProgram();
gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vsSrc));
gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fsSrc));
gl.linkProgram(p);
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
throw new Error('Program link error: ' + gl.getProgramInfoLog(p));
}
const uniforms = {};
const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
for (let i = 0; i < count; i++) {
const info = gl.getActiveUniform(p, i);
uniforms[info.name] = gl.getUniformLocation(p, info.name);
}
return { program: p, uniforms };
}
export function createShaderPrograms(gl) {
const worldVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNorm;
layout(location=2) in vec2 aUv;
layout(location=3) in vec3 aCol;
uniform mat4 uVP;
uniform mat4 uModel;
uniform mat3 uNormMat;
out vec3 vWorld;
out vec3 vNorm;
out vec2 vUv;
out vec3 vCol;
void main() {
vec4 wp = uModel * vec4(aPos, 1.0);
vWorld = wp.xyz;
vNorm = normalize(uNormMat * aNorm);
vUv = aUv;
vCol = aCol;
gl_Position = uVP * wp;
}`;
const worldFS = `#version 300 es
precision highp float;
in vec3 vWorld;
in vec3 vNorm;
in vec2 vUv;
in vec3 vCol;
uniform sampler2D uTex;
uniform float uUseTex;
uniform vec3 uTint;
uniform float uAlpha;
uniform vec3 uSunDir;
uniform vec3 uLightCol;
uniform vec3 uAmbSky;
uniform vec3 uAmbGnd;
uniform vec3 uFogCol;
uniform float uFogDensity;
uniform vec3 uEye;
uniform float uSpecStr;
uniform float uShininess;
uniform float uRimStr;
uniform vec3 uEmissive;
out vec4 outCol;
void main() {
vec3 tex = uUseTex > 0.5 ? texture(uTex, vUv).rgb : vec3(1.0);
vec3 base = vCol * uTint * tex;
vec3 N = normalize(vNorm);
vec3 L = normalize(uSunDir);
vec3 V = normalize(uEye - vWorld);
float ndl = max(dot(N, L), 0.0);
float hemi = N.y * 0.5 + 0.5;
vec3 amb = mix(uAmbGnd, uAmbSky, hemi);
vec3 diff = base * (amb * 0.72 + uLightCol * (ndl * 0.88 + 0.06));
vec3 H = normalize(L + V);
float spec = pow(max(dot(N, H), 0.0), uShininess) * uSpecStr * ndl;
float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0) * uRimStr;
vec3 col = diff + uLightCol * spec + uAmbSky * fres * 0.45 + uEmissive;
float dist = length(vWorld - uEye);
float fog = 1.0 - exp(-pow(dist * uFogDensity, 1.45));
col = mix(col, uFogCol, clamp(fog, 0.0, 0.92));
outCol = vec4(col, uAlpha);
}`;
const skyVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
uniform mat4 uVP;
uniform vec3 uEye;
out vec3 vDir;
void main() {
vDir = normalize(aPos);
vec4 p = uVP * vec4(uEye + aPos * 820.0, 1.0);
gl_Position = p.xyww;
}`;
const skyFS = `#version 300 es
precision highp float;
in vec3 vDir;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uSunCol;
uniform vec3 uSunDir;
uniform vec3 uCloudTint;
uniform float uTime;
uniform float uNight;
out vec4 outCol;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
vec2 i = floor(p);
vec2 f = fract(p);
f = f * f * (3.0 - 2.0 * f);
return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
float v = 0.0;
float a = 0.5;
for (int i = 0; i < 4; i++) {
v += a * noise(p);
p *= 2.07;
a *= 0.5;
}
return v;
}
void main() {
vec3 d = normalize(vDir);
float h = clamp(d.y, 0.0, 1.0);
vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
col = mix(col, uTop, smoothstep(0.24, 0.85, h));
float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
col += uSunCol * pow(sunDot, 16.0) * 0.34;
col += uSunCol * pow(sunDot, 220.0) * 1.1;
if (d.y > 0.025) {
vec2 cuv = d.xz / (d.y + 0.16) * 1.35 + vec2(uTime * 0.006, 0.0);
float c = fbm(cuv);
float mask = smoothstep(0.50, 0.78, c) * smoothstep(0.025, 0.20, d.y) * smoothstep(0.95, 0.45, d.y);
vec3 cCol = mix(uCloudTint * 0.82, uCloudTint * 1.06, sunDot * 0.5 + 0.5);
col = mix(col, cCol, mask * (uNight > 0.5 ? 0.36 : 0.72));
}
if (uNight > 0.5 && d.y > 0.14) {
float s = hash(floor(d.xz / (d.y + 0.1) * 140.0));
if (s > 0.9965) col += vec3(0.95, 0.92, 0.82) * smoothstep(0.14, 0.45, d.y) * 0.85;
}
outCol = vec4(col, 1.0);
}`;
const waterVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
uniform mat4 uVP;
uniform float uTime;
out vec3 vWorld;
void main() {
vec3 p = aPos;
p.y += sin(p.x * 0.07 + uTime * 1.6) * 0.22 + cos(p.z * 0.09 + uTime * 1.3) * 0.18;
vWorld = p;
gl_Position = uVP * vec4(p, 1.0);
}`;
const waterFS = `#version 300 es
precision highp float;
in vec3 vWorld;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform vec3 uFogCol;
uniform float uFogDensity;
uniform vec3 uEye;
uniform float uTime;
uniform float uNight;
out vec4 outCol;
void main() {
vec2 p = vWorld.xz;
float w1 = sin(p.x * 0.18 + uTime * 1.7 + sin(p.y * 0.08) * 1.5);
float w2 = cos(p.y * 0.24 - uTime * 1.4 + sin(p.x * 0.11));
float w3 = sin((p.x + p.y) * 0.35 + uTime * 2.2);
vec3 N = normalize(vec3((w1 + w3 * 0.5) * 0.09, 1.0, (w2 + w3 * 0.5) * 0.09));
vec3 V = normalize(uEye - vWorld);
vec3 L = normalize(uSunDir);
float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);
vec3 col = mix(uDeep, uShallow, clamp(0.28 + fres * 0.65 + (w1 + w2) * 0.07, 0.0, 1.0));
vec3 H = normalize(L + V);
float glint = pow(max(dot(N, H), 0.0), 96.0) * 1.35 + pow(max(dot(N, H), 0.0), 18.0) * 0.28;
col += uSunCol * glint;
if (uNight > 0.5) {
float l1 = smoothstep(0.92, 1.0, sin(p.x * 0.12 + w2 * 0.4)) * smoothstep(260.0, 30.0, length(p - vec2(110.0, -40.0)));
col += vec3(1.0, 0.68, 0.24) * (l1 * 0.38);
}
float foam = smoothstep(0.86, 0.99, w1 * w2);
col += vec3(0.88, 0.96, 1.0) * foam * (uNight > 0.5 ? 0.07 : 0.24);
float dist = length(vWorld - uEye);
float fog = 1.0 - exp(-pow(dist * uFogDensity, 1.45));
col = mix(col, uFogCol, clamp(fog, 0.0, 0.94));
outCol = vec4(col, 1.0);
}`;
const fxVS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUv;
layout(location=2) in vec4 aCol;
uniform mat4 uVP;
uniform mat4 uModel;
out vec2 vUv;
out vec4 vCol;
void main() {
vUv = aUv;
vCol = aCol;
gl_Position = uVP * uModel * vec4(aPos, 1.0);
}`;
const fxFS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec4 vCol;
uniform sampler2D uTex;
uniform float uUseTex;
uniform vec4 uTint;
uniform float uUvShift;
out vec4 outCol;
void main() {
vec2 uv = vec2(vUv.x, vUv.y + uUvShift);
vec4 t = uUseTex > 0.5 ? texture(uTex, uv) : vec4(1.0);
vec4 c = t * vCol * uTint;
if (c.a < 0.03) discard;
outCol = c;
}`;
return {
world: compileShaderProgram(gl, worldVS, worldFS),
sky: compileShaderProgram(gl, skyVS, skyFS),
water: compileShaderProgram(gl, waterVS, waterFS),
fx: compileShaderProgram(gl, fxVS, fxFS),
};
}
export function createMeshBuffers(gl, data, isFx = false) {
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);
const posBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.positions), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
if (isFx) {
const uvBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.uvs), gl.STATIC_DRAW);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
const colBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.colors), gl.STATIC_DRAW);
gl.enableVertexAttribArray(2);
gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
} else {
const normBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.normals), gl.STATIC_DRAW);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
const uvBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.uvs), gl.STATIC_DRAW);
gl.enableVertexAttribArray(2);
gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
const colBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data.colors), gl.STATIC_DRAW);
gl.enableVertexAttribArray(3);
gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 0, 0);
}
let idxBuf = null;
let count = data.positions.length / 3;
if (data.indices) {
idxBuf = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
const use32 = data.positions.length / 3 > 65530;
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, use32 ? new Uint32Array(data.indices) : new Uint16Array(data.indices), gl.STATIC_DRAW);
count = data.indices.length;
gl.bindVertexArray(null);
return { vao, count, indexed: true, idxType: use32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
}
gl.bindVertexArray(null);
return { vao, count, indexed: false, idxType: 0 };
}
function makeCanvasTex(gl, sizeW, sizeH, drawFn, repeatX = true, repeatY = true) {
const c = document.createElement('canvas');
c.width = sizeW;
c.height = sizeH;
const ctx = c.getContext('2d');
drawFn(ctx, sizeW, sizeH);
const tex = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeatX ? gl.REPEAT : gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeatY ? gl.REPEAT : gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.generateMipmap(gl.TEXTURE_2D);
return tex;
}
export function createProceduralTextures(gl, circuitDef) {
const isCanyon = circuitDef.theme === 'canyon';
const isNight = circuitDef.sky.isNight;
const asphalt = makeCanvasTex(gl, 512, 512, (ctx, w, h) => {
ctx.fillStyle = isCanyon ? '#4a3f3c' : (isNight ? '#282d3a' : '#3a414d');
ctx.fillRect(0, 0, w, h);
const gL = ctx.createLinearGradient(0, 0, w, 0);
gL.addColorStop(0.0, 'rgba(0,0,0,0.06)');
gL.addColorStop(0.28, 'rgba(0,0,0,0.22)');
gL.addColorStop(0.50, 'rgba(255,255,255,0.02)');
gL.addColorStop(0.72, 'rgba(0,0,0,0.22)');
gL.addColorStop(1.0, 'rgba(0,0,0,0.06)');
ctx.fillStyle = gL;
ctx.fillRect(0, 0, w, h);
let seed = 1337;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
for (let i = 0; i < 6500; i++) {
const shade = rnd() > 0.5 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.09)';
ctx.fillStyle = shade;
ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
}
ctx.fillStyle = isCanyon ? '#fde68a' : '#f8fafc';
ctx.fillRect(14, 0, 14, h);
ctx.fillRect(w - 28, 0, 14, h);
ctx.fillStyle = 'rgba(255,255,255,0.16)';
ctx.fillRect(w * 0.25, 0, 4, h);
ctx.fillRect(w * 0.75, 0, 4, h);
ctx.fillStyle = isCanyon ? '#fcd34d' : '#f1f5f9';
ctx.fillRect(w * 0.5 - 5, 34, 10, 165);
ctx.fillRect(w * 0.5 - 5, 290, 10, 165);
});
const wood = makeCanvasTex(gl, 256, 256, (ctx, w, h) => {
ctx.fillStyle = isCanyon ? '#8f5934' : (isNight ? '#5c4028' : '#b88958');
ctx.fillRect(0, 0, w, h);
for (let y = 0; y < h; y += 32) {
ctx.fillStyle = (y / 32) % 2 === 0 ? 'rgba(255,235,205,0.09)' : 'rgba(0,0,0,0.10)';
ctx.fillRect(0, y, w, 30);
ctx.fillStyle = 'rgba(40,22,8,0.45)';
ctx.fillRect(0, y + 30, w, 2);
ctx.fillStyle = 'rgba(30,18,8,0.5)';
ctx.fillRect(28, y + 12, 4, 4);
ctx.fillRect(w - 32, y + 12, 4, 4);
}
ctx.fillStyle = isNight ? '#fbbf24' : '#38bdf8';
ctx.fillRect(0, 0, 12, h);
ctx.fillRect(w - 12, 0, 12, h);
});
const checker = makeCanvasTex(gl, 256, 64, (ctx, w, h) => {
const s = 16;
for (let y = 0; y < h; y += s) {
for (let x = 0; x < w; x += s) {
ctx.fillStyle = ((x / s + y / s) % 2 === 0) ? '#ffffff' : '#111827';
ctx.fillRect(x, y, s, s);
}
}
});
const banner = makeCanvasTex(gl, 1024, 192, (ctx, w, h) => {
const g = ctx.createLinearGradient(0, 0, w, 0);
g.addColorStop(0, '#0f172a');
g.addColorStop(0.5, isCanyon ? '#7c2d12' : (isNight ? '#1e1b4b' : '#1e3a8a'));
g.addColorStop(1, '#0f172a');
ctx.fillStyle = g;
ctx.fillRect(0, 0, w, h);
const cs = 22;
for (let x = 0; x < w; x += cs) {
ctx.fillStyle = (x / cs) % 2 === 0 ? '#ffffff' : '#0f172a';
ctx.fillRect(x, 0, cs, 22);
ctx.fillRect(x, h - 22, cs, 22);
}
ctx.fillStyle = '#fbbf24';
ctx.fillRect(0, 22, w, 5);
ctx.fillRect(0, h - 27, w, 5);
ctx.font = 'italic 900 72px "Trebuchet MS", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillStyle = 'rgba(0,0,0,0.45)';
ctx.fillText(circuitDef.banner, w / 2 + 4, h / 2 + 4);
ctx.fillStyle = '#ffffff';
ctx.fillText(circuitDef.banner, w / 2, h / 2 - 2);
}, false, false);
const chevron = makeCanvasTex(gl, 256, 256, (ctx, w, h) => {
ctx.fillStyle = '#082f49';
ctx.fillRect(0, 0, w, h);
for (let row = 0; row < 2; row++) {
const y0 = row * 128;
const g = ctx.createLinearGradient(0, y0, 0, y0 + 128);
g.addColorStop(0, '#fde047');
g.addColorStop(0.5, '#22d3ee');
g.addColorStop(1, '#0284c7');
ctx.fillStyle = g;
ctx.beginPath();
ctx.moveTo(22, y0 + 112);
ctx.lineTo(w * 0.5, y0 + 16);
ctx.lineTo(w - 22, y0 + 112);
ctx.lineTo(w - 64, y0 + 112);
ctx.lineTo(w * 0.5, y0 + 54);
ctx.lineTo(64, y0 + 112);
ctx.closePath();
ctx.fill();
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 4;
ctx.stroke();
}
});
const tar = makeCanvasTex(gl, 256, 256, (ctx, w, h) => {
ctx.clearRect(0, 0, w, h);
const cx = w / 2, cy = h / 2;
const segs = 12;
for (let i = 0; i < segs; i++) {
const a0 = (i / segs) * Math.PI * 2;
const a1 = ((i + 1) / segs) * Math.PI * 2;
ctx.beginPath();
ctx.arc(cx, cy, 114, a0, a1);
ctx.arc(cx, cy, 94, a1, a0, true);
ctx.closePath();
ctx.fillStyle = i % 2 === 0 ? '#facc15' : '#111827';
ctx.fill();
}
const grad = ctx.createRadialGradient(cx - 12, cy - 16, 12, cx, cy, 86);
grad.addColorStop(0, '#334155');
grad.addColorStop(0.45, '#0f172a');
grad.addColorStop(1, '#020617');
ctx.fillStyle = grad;
ctx.beginPath();
for (let i = 0; i <= 24; i++) {
const a = (i / 24) * Math.PI * 2;
const r = 68 + Math.sin(a * 3) * 10 + Math.cos(a * 5) * 6;
const px = cx + Math.cos(a) * r;
const py = cy + Math.sin(a) * r;
if (i === 0) ctx.moveTo(px, py);
else ctx.lineTo(px, py);
}
ctx.closePath();
ctx.fill();
ctx.fillStyle = 'rgba(148,163,184,0.45)';
ctx.beginPath();
ctx.ellipse(cx - 22, cy - 22, 22, 9, -0.5, 0, Math.PI * 2);
ctx.fill();
}, false, false);
const shadow = makeCanvasTex(gl, 128, 128, (ctx, w, h) => {
const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
g.addColorStop(0, 'rgba(0,0,0,0.68)');
g.addColorStop(0.55, 'rgba(0,0,0,0.34)');
g.addColorStop(1, 'rgba(0,0,0,0.0)');
ctx.fillStyle = g;
ctx.fillRect(0, 0, w, h);
}, false, false);
const facade = makeCanvasTex(gl, 256, 256, (ctx, w, h) => {
ctx.fillStyle = isNight ? '#333b56' : '#f7ecd6';
ctx.fillRect(0, 0, w, h);
ctx.fillStyle = isNight ? '#242b40' : '#e6d4b3';
ctx.fillRect(0, h - 38, w, 38);
const cols = 3, rows = 2;
for (let r = 0; r < rows; r++) {
for (let c = 0; c < cols; c++) {
const wx = 26 + c * 76;
const wy = 32 + r * 92;
ctx.fillStyle = isNight ? '#fbbf24' : '#1e3a5f';
ctx.beginPath();
ctx.arc(wx + 24, wy + 22, 22, Math.PI, 0);
ctx.lineTo(wx + 46, wy + 60);
ctx.lineTo(wx + 2, wy + 60);
ctx.closePath();
ctx.fill();
ctx.strokeStyle = isNight ? '#fde68a' : '#b45309';
ctx.lineWidth = 4;
ctx.stroke();
}
}
});
const lighthouse = makeCanvasTex(gl, 128, 256, (ctx, w, h) => {
for (let y = 0; y < h; y += 64) {
ctx.fillStyle = (y / 64) % 2 === 0 ? '#dc2626' : '#f8fafc';
ctx.fillRect(0, y, w, 64);
}
});
const ring = makeCanvasTex(gl, 128, 128, (ctx, w, h) => {
ctx.clearRect(0, 0, w, h);
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 12;
ctx.beginPath();
ctx.arc(w / 2, h / 2, 48, 0, Math.PI * 2);
ctx.stroke();
ctx.strokeStyle = 'rgba(255,255,255,0.5)';
ctx.lineWidth = 5;
ctx.beginPath();
ctx.arc(w / 2, h / 2, 33, 0, Math.PI * 2);
ctx.stroke();
}, false, false);
const spark = makeCanvasTex(gl, 128, 128, (ctx, w, h) => {
ctx.clearRect(0, 0, w, h);
const cx = w / 2, cy = h / 2;
const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56);
g.addColorStop(0, 'rgba(255,255,255,1)');
g.addColorStop(0.28, 'rgba(255,255,255,0.85)');
g.addColorStop(0.65, 'rgba(255,255,255,0.22)');
g.addColorStop(1, 'rgba(255,255,255,0)');
ctx.fillStyle = g;
ctx.fillRect(0, 0, w, h);
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.moveTo(cx, 6); ctx.lineTo(cx + 12, cy - 12); ctx.lineTo(w - 6, cy);
ctx.lineTo(cx + 12, cy + 12); ctx.lineTo(cx, h - 6); ctx.lineTo(cx - 12, cy + 12);
ctx.lineTo(6, cy); ctx.lineTo(cx - 12, cy - 12); ctx.closePath();
ctx.fill();
}, false, false);
const strata = makeCanvasTex(gl, 256, 256, (ctx, w, h) => {
const bands = ['#8c3c1e', '#b85426', '#d67335', '#9e4320', '#c7642e', '#783219', '#df8542', '#a84a22'];
for (let i = 0; i < 16; i++) {
ctx.fillStyle = bands[i % bands.length];
ctx.fillRect(0, i * 16, w, 16);
ctx.fillStyle = 'rgba(0,0,0,0.08)';
ctx.fillRect(0, i * 16 + 13, w, 3);
}
});
return { asphalt, wood, checker, banner, chevron, tar, shadow, facade, lighthouse, ring, spark, strata };
}
