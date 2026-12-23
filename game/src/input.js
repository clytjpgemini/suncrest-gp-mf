export class InputController {
constructor() {
this.keys = new Set();
this.mouseActive = false;
this.mouseSteer = 0;
this.pendingItem = false;
this.onAction = null;
}
}
export function bindKeyboardAndMouse(ctrl, canvas, onAction) {
ctrl.onAction = onAction;
const down = (e) => {
const code = e.code;
if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
e.preventDefault();
}
ctrl.keys.add(code);
if (code === 'KeyE' || code === 'Enter') ctrl.pendingItem = true;
if (code === 'KeyP') onAction?.('pause');
if (code === 'KeyR') onAction?.('restart');
if (code === 'KeyM') onAction?.('mute');
if (code === 'Digit1') onAction?.('circuit', 0);
if (code === 'Digit2') onAction?.('circuit', 1);
if (code === 'Digit3') onAction?.('circuit', 2);
};
const up = (e) => {
ctrl.keys.delete(e.code);
};
const move = (e) => {
if (!canvas) return;
const rect = canvas.getBoundingClientRect();
const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
ctrl.mouseSteer = Math.abs(nx) < 0.14 ? 0 : Math.max(-1, Math.min(1, nx * 1.15));
};
const click = (e) => {
if (e.target === canvas) {
ctrl.pendingItem = true;
onAction?.('canvasClick', e);
}
};
const rightHold = (e) => {
if (e.button === 2) ctrl.mouseActive = true;
};
const rightUp = (e) => {
if (e.button === 2) ctrl.mouseActive = false;
};
window.addEventListener('keydown', down);
window.addEventListener('keyup', up);
window.addEventListener('mousemove', move);
window.addEventListener('mousedown', rightHold);
window.addEventListener('mouseup', rightUp);
canvas?.addEventListener('click', click);
canvas?.addEventListener('contextmenu', (e) => e.preventDefault());
return () => {
window.removeEventListener('keydown', down);
window.removeEventListener('keyup', up);
window.removeEventListener('mousemove', move);
window.removeEventListener('mousedown', rightHold);
window.removeEventListener('mouseup', rightUp);
};
}
export function readPlayerControls(ctrl) {
const k = ctrl.keys;
const fwd = k.has('KeyW') || k.has('ArrowUp');
const back = k.has('KeyS') || k.has('ArrowDown');
const left = k.has('KeyA') || k.has('ArrowLeft');
const right = k.has('KeyD') || k.has('ArrowRight');
const drift = k.has('Space') || k.has('ShiftLeft') || k.has('ShiftRight');
let steer = 0;
if (left) steer -= 1;
if (right) steer += 1;
if (steer === 0 && ctrl.mouseActive) steer = ctrl.mouseSteer;
const useItem = ctrl.pendingItem;
ctrl.pendingItem = false;
return {
throttle: fwd ? 1 : (ctrl.mouseActive ? 1 : 0),
brake: back ? 1 : 0,
steer,
drift,
useItem,
};
}
