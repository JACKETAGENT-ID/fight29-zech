// TIDE CLASH — shared tuning and fighter definitions.
// One job: every number the combat, stage and render code agrees on.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 618;
export const GRAVITY = 0.85;
export const WALK_SPEED = 3.4;
export const DASH_SPEED = 11;
export const JUMP_VELOCITY = -15.5;
export const ROUND_TIME = 60; // seconds
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const MAX_METER = 100;

// Frame data: startup / active / recovery in frames at 60 fps.
export const MOVES = {
  jab: { range: 78, damage: 5, startup: 4, active: 3, recovery: 9, knockback: 2.5, hitstop: 4, meterGain: 7 },
  heavy: { range: 102, damage: 11, startup: 11, active: 4, recovery: 17, knockback: 7, hitstop: 7, meterGain: 12 },
  projectile: { damage: 8, startup: 13, active: 2, recovery: 20, knockback: 4, hitstop: 5, meterGain: 9, cooldown: 55 },
  super: { damage: 22, startup: 16, active: 3, recovery: 26, knockback: 11, hitstop: 10, meterGain: 0, cost: 100 },
};

export const FIGHTERS = {
  stormcaller: {
    id: 'stormcaller',
    name: 'STORMCALLER',
    title: 'Caller of the Sky',
    cloak: '#5b4bc4',
    cloakDark: '#372a7d',
    trim: '#8ef1ff',
    skin: '#f2c79b',
    accent: '#ffd94d',
    // Fast, long-reaching lightning: quick jab, far heavy, quick bolt.
    jabRange: 84,
    walk: 3.7,
    projectile: { speed: 9.5, size: 14, color: '#ffe45e', kind: 'bolt', damage: 8 },
    superName: 'TEMPEST STRIKE',
  },
  tidewarden: {
    id: 'tidewarden',
    name: 'TIDEWARDEN',
    title: 'Keeper of the Deep',
    cloak: '#0f766e',
    cloakDark: '#0a4a44',
    trim: '#5eead4',
    skin: '#e8b98a',
    accent: '#ff8a3d',
    // Slower but heavier: big wave projectile, harder heavy hit.
    jabRange: 72,
    walk: 3.1,
    projectile: { speed: 6.5, size: 22, color: '#38bdf8', kind: 'wave', damage: 10 },
    superName: 'TIDAL SURGE',
  },
};

export const CONTROLS = {
  p1: {
    label: 'P1 — STORMCALLER',
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    jab: 'KeyF', heavy: 'KeyG', projectile: 'KeyH', dash: 'KeyQ', super: 'KeyR',
  },
  p2: {
    label: 'P2 — TIDEWARDEN',
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    jab: 'Comma', heavy: 'Period', projectile: 'Slash', dash: 'ShiftRight', super: 'Enter',
  },
};
