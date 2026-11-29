// TIDE CLASH — keyboard and mouse input.
// One job: turn raw DOM events into a per-frame, per-player intent object.

import { CONTROLS } from './config.js';

const held = new Set();
const pressed = new Set();
const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

const GAME_KEYS = new Set([
  ...Object.values(CONTROLS.p1),
  ...Object.values(CONTROLS.p2),
  'Space', 'Enter',
]);

export function installInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (GAME_KEYS.has(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.clicked = true;
  });
}

function readPlayer(map) {
  const left = held.has(map.left) ? -1 : 0;
  const right = held.has(map.right) ? 1 : 0;
  return {
    move: left + right,
    jump: pressed.has(map.jump),
    block: held.has(map.block),
    jab: pressed.has(map.jab),
    heavy: pressed.has(map.heavy),
    projectile: pressed.has(map.projectile),
    dash: pressed.has(map.dash),
    super: pressed.has(map.super),
  };
}

/** Snapshot both players' intents for this frame. */
export function pollInput() {
  const out = { p1: readPlayer(CONTROLS.p1), p2: readPlayer(CONTROLS.p2) };
  pressed.clear();
  return out;
}

/** True once when the canvas was clicked since the last call. */
export function consumeClick() {
  if (!mouse.clicked) return null;
  mouse.clicked = false;
  return { x: mouse.clickX, y: mouse.clickY };
}

export function mousePos() {
  return { x: mouse.x, y: mouse.y };
}

export function anyKeyPressed() {
  return pressed.size > 0;
}
