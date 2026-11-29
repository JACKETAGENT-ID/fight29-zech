// TIDE CLASH — the fighter state machine.
// One job: one fighter's body, physics and move timing. No hit math here.

import {
  GRAVITY, GROUND_Y, WALK_SPEED, DASH_SPEED, JUMP_VELOCITY,
  MAX_HP, MAX_METER, MOVES, FIGHTERS, VIEW_W,
} from './config.js';

const BODY_W = 46; // half-width used for body push-apart and hitboxes
const BODY_H = 132;

export class Fighter {
  constructor(kind, x, facing) {
    this.def = FIGHTERS[kind];
    this.kind = kind;
    this.x = x;
    this.y = GROUND_Y; // feet position
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 = faces right, -1 = faces left
    this.hp = MAX_HP;
    this.meter = 0;
    this.wins = 0;
    this.state = 'idle'; // idle | walk | jump | dash | attack | block | hitstun | ko | win
    this.stateT = 0;
    this.move = null; // active move key from MOVES
    this.moveT = 0;
    this.hasHit = false;
    this.projCooldown = 0;
    this.walkCycle = 0;
    this.onGround = true;
  }

  get bodyW() { return BODY_W; }
  get bodyH() { return BODY_H; }

  resetRound(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = MAX_HP;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.move = null;
    this.hasHit = false;
    this.projCooldown = 0;
    this.onGround = true;
  }

  get blocking() {
    return this.state === 'block';
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hitstun' || this.state === 'ko' || this.state === 'dash';
  }

  startMove(key) {
    this.move = key;
    this.moveT = 0;
    this.hasHit = false;
    this.state = 'attack';
    this.stateT = 0;
    this.vx = 0;
  }

  takeHit(move, attacker) {
    if (this.state === 'ko') return 0;
    const blocked = this.blocking && this.facing !== attacker.facing;
    const dmg = blocked ? 1 : move.damage;
    this.hp = Math.max(0, this.hp - dmg);
    this.meter = Math.min(MAX_METER, this.meter + move.meterGain * 0.5);
    attacker.meter = Math.min(MAX_METER, attacker.meter + move.meterGain);
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateT = 0;
      this.vy = -9;
      this.onGround = false;
    } else if (!blocked) {
      this.state = 'hitstun';
      this.stateT = 0;
      this.vx = move.knockback * attacker.facing;
    }
    return dmg;
  }

  /** Advance one frame from this fighter's intent. Returns events for combat. */
  update(intent, opponent) {
    this.stateT++;
    if (this.projCooldown > 0) this.projCooldown--;
    if (this.state === 'ko') {
      this.applyPhysics();
      return { kind: 'none' };
    }
    if (this.state === 'hitstun') {
      this.applyPhysics();
      const stunFrames = 16;
      if (this.stateT >= stunFrames && this.onGround) {
        this.state = 'idle';
        this.stateT = 0;
        this.vx = 0;
      }
      return { kind: 'none' };
    }

    // Face the opponent while free to act.
    if (!this.busy) this.facing = opponent.x >= this.x ? 1 : -1;

    if (this.state === 'attack') {
      this.moveT++;
      const spec = MOVES[this.move];
      const total = spec.startup + spec.active + spec.recovery;
      const events = { kind: 'none' };
      if (this.moveT === spec.startup + 1) events.kind = 'strike';
      if (this.moveT === spec.startup + 1 && this.move === 'projectile') events.kind = 'cast';
      if (this.moveT === spec.startup + 1 && this.move === 'super') events.kind = 'castSuper';
      this.applyPhysics();
      if (this.moveT >= total) {
        this.state = 'idle';
        this.stateT = 0;
        this.move = null;
      }
      return events;
    }

    if (this.state === 'dash') {
      this.applyPhysics();
      if (this.stateT >= 12) {
        this.state = 'idle';
        this.stateT = 0;
        this.vx = 0;
      }
      return { kind: 'none' };
    }

    // Free states: idle / walk / jump / block.
    if (intent.block && this.onGround) {
      this.state = 'block';
      this.vx = 0;
    } else if (intent.jump && this.onGround) {
      this.state = 'jump';
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
    } else if (intent.dash && this.onGround) {
      this.state = 'dash';
      this.stateT = 0;
      this.vx = DASH_SPEED * this.facing;
    } else if (intent.jab) {
      this.startMove('jab');
    } else if (intent.heavy) {
      this.startMove('heavy');
    } else if (intent.projectile && this.projCooldown <= 0) {
      this.startMove('projectile');
      this.projCooldown = MOVES.projectile.cooldown;
    } else if (intent.super && this.meter >= MOVES.super.cost) {
      this.meter -= MOVES.super.cost;
      this.startMove('super');
    } else if (intent.move !== 0 && this.onGround) {
      this.state = 'walk';
      this.vx = intent.move * this.def.walk;
      this.walkCycle += Math.abs(intent.move);
    } else {
      this.state = this.onGround ? 'idle' : 'jump';
      this.vx = 0;
    }

    this.applyPhysics();
    return { kind: 'none' };
  }

  applyPhysics() {
    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
    // Friction on the ground for knockback slides.
    if (this.onGround && this.state === 'hitstun') this.vx *= 0.86;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }
    this.x = Math.max(60, Math.min(VIEW_W - 60, this.x));
  }

  /** Hitbox of the active strike, in world coords, or null outside active frames. */
  strikeBox() {
    if (this.state !== 'attack' || !this.move) return null;
    const spec = MOVES[this.move];
    if (this.move === 'projectile' || this.move === 'super') return null;
    if (this.moveT < spec.startup || this.moveT >= spec.startup + spec.active) return null;
    const reach = this.move === 'jab' ? this.def.jabRange : spec.range;
    const front = this.x + this.facing * BODY_W * 0.5;
    const x0 = this.facing === 1 ? front : front - reach;
    return {
      x: x0,
      y: this.y - BODY_H + 18,
      w: reach,
      h: 74,
      move: spec,
    };
  }
}
