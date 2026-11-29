// TIDE CLASH — hit resolution, projectiles and hit-stop.
// One job: decide what a strike or projectile does to the other fighter.

import { MOVES, VIEW_W, GROUND_Y } from './config.js';

export class Combat {
  constructor(effects) {
    this.effects = effects;
    this.projectiles = [];
    this.hitstop = 0;
  }

  reset() {
    this.projectiles = [];
    this.hitstop = 0;
  }

  /** True while a hit freeze is active; the match loop skips fighter updates then. */
  get frozen() {
    return this.hitstop > 0;
  }

  tickFreeze() {
    if (this.hitstop > 0) this.hitstop--;
  }

  spawnProjectile(owner, kind) {
    const p = owner.def.projectile;
    this.projectiles.push({
      owner,
      kind: p.kind,
      x: owner.x + owner.facing * 55,
      y: kind === 'super' ? owner.y - 95 : owner.y - 78,
      vx: p.speed * owner.facing * (kind === 'super' ? 1.5 : 1),
      size: kind === 'super' ? p.size * 1.9 : p.size,
      color: p.color,
      damage: kind === 'super' ? MOVES.super.damage : p.damage,
      knockback: kind === 'super' ? MOVES.super.knockback : 4,
      hitstop: kind === 'super' ? MOVES.super.hitstop : 5,
      meterGain: kind === 'super' ? 0 : 9,
      life: 240,
      super: kind === 'super',
    });
  }

  /** Resolve one fighter's strike event against the other fighter. */
  resolveStrike(attacker, defender) {
    const box = attacker.strikeBox();
    if (!box || attacker.hasHit) return;
    const dLeft = defender.x - defender.bodyW;
    const dRight = defender.x + defender.bodyW;
    const bLeft = box.x;
    const bRight = box.x + box.w;
    const overlap = bRight > dLeft && bLeft < dRight;
    if (!overlap) return;
    attacker.hasHit = true;
    this.applyHit(attacker, defender, box.move, (defender.x + attacker.x) / 2, defender.y - 80);
  }

  applyHit(attacker, defender, move, hx, hy) {
    const blocked = defender.blocking && defender.facing !== attacker.facing;
    const dmg = defender.takeHit(move, attacker);
    this.hitstop = blocked ? 2 : move.hitstop;
    const fx = this.effects;
    if (blocked) {
      fx.sparks(hx, hy, '#9be7ff', 8, 3);
      fx.ring(hx, hy, '#9be7ff');
    } else {
      fx.sparks(hx, hy, '#ffd94d', 16, 6);
      fx.sparks(hx, hy, '#ff5a3d', 8, 4);
      fx.shake(move.hitstop * 0.9);
      if (dmg >= 10) fx.ring(hx, hy, '#ffd94d');
      fx.text(hx, hy - 30, `-${dmg}`, '#ffe45e');
    }
  }

  updateProjectiles(a, b) {
    for (const p of this.projectiles) {
      p.x += p.vx;
      p.life--;
      if (p.super) {
        this.effects.trail(p.x, p.y, p.color, 3);
      } else if (p.kind === 'wave') {
        this.effects.trail(p.x, p.y + p.size * 0.6, p.color, 2);
      }
      const target = p.owner === a ? b : a;
      const inX = Math.abs(p.x - target.x) < target.bodyW + p.size * 0.5;
      const inY = p.y > target.y - target.bodyH - 10 && p.y < target.y + 6;
      if (inX && inY && target.state !== 'ko') {
        const move = { damage: p.damage, knockback: p.knockback, hitstop: p.hitstop, meterGain: p.meterGain };
        this.applyHit(p.owner, target, move, p.x, p.y);
        p.life = 0;
      }
    }
    this.projectiles = this.projectiles.filter(
      (p) => p.life > 0 && p.x > -80 && p.x < VIEW_W + 80,
    );
  }

  /** Keep the fighters from standing inside each other. */
  separate(a, b) {
    const minDist = a.bodyW + b.bodyW - 6;
    const dx = b.x - a.x;
    if (Math.abs(dx) >= minDist) return;
    if (Math.abs(a.y - b.y) > 60) return;
    const push = (minDist - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x = Math.max(60, a.x - push * dir);
    b.x = Math.min(VIEW_W - 60, b.x + push * dir);
  }
}
