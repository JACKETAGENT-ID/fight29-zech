// TIDE CLASH — particles, hit sparks, floating text and screen shake.
// One job: short-lived visual feedback. Nothing here touches game state.

import { VIEW_W, VIEW_H } from './config.js';

export class Effects {
  constructor() {
    this.particles = [];
    this.texts = [];
    this.rings = [];
    this.shakeMag = 0;
  }

  reset() {
    this.particles = [];
    this.texts = [];
    this.rings = [];
    this.shakeMag = 0;
  }

  shake(mag) {
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  sparks(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = (0.4 + Math.random() * 0.6) * speed;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 1.5,
        life: 14 + Math.random() * 12,
        maxLife: 26,
        size: 2 + Math.random() * 3.5,
        color,
        gravity: 0.22,
      });
    }
  }

  trail(x, y, color, size) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5,
      life: 12,
      maxLife: 12,
      size,
      color,
      gravity: 0,
    });
  }

  ring(x, y, color) {
    this.rings.push({ x, y, r: 8, life: 16, maxLife: 16, color });
  }

  text(x, y, str, color) {
    this.texts.push({ x, y, str, color, life: 40 });
  }

  burst(x, y, color, count = 30) {
    this.sparks(x, y, color, count, 8);
    this.ring(x, y, color);
  }

  update() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0 && p.y < VIEW_H + 20);
    for (const t of this.texts) {
      t.y -= 1.1;
      t.life--;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
    for (const r of this.rings) {
      r.r += 4;
      r.life--;
    }
    this.rings = this.rings.filter((r) => r.life > 0);
    this.shakeMag *= 0.82;
    if (this.shakeMag < 0.2) this.shakeMag = 0;
  }

  /** Offset to apply to the whole scene this frame. */
  shakeOffset() {
    if (this.shakeMag <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shakeMag * 2,
      y: (Math.random() - 0.5) * this.shakeMag * 2,
    };
  }

  draw(ctx) {
    for (const r of this.rings) {
      ctx.globalAlpha = r.life / r.maxLife;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 20);
      ctx.fillStyle = t.color;
      ctx.fillText(t.str, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }
}
