// TIDE CLASH — the storm pier stage.
// One job: draw the background (sky, sea, pier, rain, lightning) behind the fighters.

import { VIEW_W, VIEW_H, GROUND_Y } from './config.js';

const RAIN = [];
for (let i = 0; i < 110; i++) {
  RAIN.push({
    x: Math.random() * (VIEW_W + 200),
    y: Math.random() * VIEW_H,
    len: 14 + Math.random() * 18,
    speed: 9 + Math.random() * 6,
  });
}

let flash = 0; // lightning flash, 0..1, decays each frame
let flashTimer = 200; // frames until the next distant flash

export function triggerFlash(strength = 1) {
  flash = Math.max(flash, strength);
}

/** Draw the whole stage. `time` is a frame counter; `storm` boosts rain + flash rate. */
export function drawStage(ctx, time, storm = 1) {
  // Storm sky.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#0b1026');
  sky.addColorStop(0.45, '#1b2340');
  sky.addColorStop(0.72, '#2c3358');
  sky.addColorStop(1, '#0e1526');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Bruised moon behind cloud.
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath();
  ctx.arc(1050, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = '#c9c39a';
  ctx.beginPath();
  ctx.arc(1036, 100, 10, 0, Math.PI * 2);
  ctx.arc(1062, 122, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Drifting storm clouds.
  ctx.fillStyle = 'rgba(12, 16, 36, 0.85)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + time * (0.25 + i * 0.06)) % (VIEW_W + 320)) - 160;
    const cy = 46 + (i % 3) * 44;
    cloud(ctx, cx, cy, 150 + (i % 3) * 40);
  }

  // Distant sea with rolling swell lines.
  const sea = ctx.createLinearGradient(0, 430, 0, GROUND_Y + 40);
  sea.addColorStop(0, '#123a52');
  sea.addColorStop(1, '#0a2233');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 440, VIEW_W, GROUND_Y - 400);
  ctx.strokeStyle = 'rgba(140, 220, 255, 0.25)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const y = 470 + r * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + time * 0.05 + r * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Far lighthouse on the rocks, left horizon.
  ctx.fillStyle = '#1a2036';
  ctx.fillRect(96, 400, 26, 60);
  ctx.fillStyle = '#ffd94d';
  ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 0.06);
  ctx.beginPath();
  ctx.arc(109, 396, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // The pier: planks, posts, rope, lanterns.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#4a3624';
  for (let x = 0; x < VIEW_W; x += 64) {
    ctx.fillRect(x, GROUND_Y, 58, 14);
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(x, GROUND_Y + 14, 58, 3);
    ctx.fillStyle = '#4a3624';
  }
  ctx.fillStyle = '#2c1f13';
  ctx.fillRect(0, GROUND_Y + 84, VIEW_W, 6);
  // Support posts under the pier edge.
  ctx.fillStyle = '#241a10';
  for (let x = 40; x < VIEW_W; x += 180) {
    ctx.fillRect(x, GROUND_Y + 18, 18, 84);
  }
  // Rope rail at the back.
  ctx.strokeStyle = '#6b543a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 46);
  for (let x = 0; x <= VIEW_W; x += 32) {
    ctx.lineTo(x, GROUND_Y - 46 + Math.sin(x * 0.02) * 5);
  }
  ctx.stroke();
  // Lantern posts.
  lantern(ctx, 150, GROUND_Y, time, 0);
  lantern(ctx, 1130, GROUND_Y, time, 2);

  // Rain, slanted by the storm wind.
  ctx.strokeStyle = 'rgba(170, 205, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const drop of RAIN) {
    const x = ((drop.x + time * 0.35) % (VIEW_W + 200)) - 100;
    const y = (drop.y + time * drop.speed * 0.12 * storm) % (VIEW_H + 40);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + drop.len);
  }
  ctx.stroke();

  // Lightning flash: distant storm, random timing.
  flashTimer -= storm;
  if (flashTimer <= 0) {
    flash = 0.35 + Math.random() * 0.3;
    flashTimer = 240 + Math.random() * 420;
  }
  if (flash > 0.02) {
    ctx.fillStyle = `rgba(190, 215, 255, ${flash * 0.35})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    flash *= 0.86;
  }
}

function cloud(ctx, x, y, w) {
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.5, 26, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.22, y + 10, w * 0.32, 20, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.24, y + 12, w * 0.3, 18, 0, 0, Math.PI * 2);
  ctx.fill();
}

function lantern(ctx, x, groundY, time, phase) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x - 4, groundY - 96, 8, 96);
  const flicker = 0.75 + 0.25 * Math.sin(time * 0.11 + phase);
  ctx.fillStyle = `rgba(255, 190, 80, ${0.25 * flicker})`;
  ctx.beginPath();
  ctx.arc(x, groundY - 104, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(x - 12, groundY - 116, 24, 24);
  ctx.fillStyle = `rgba(255, 214, 110, ${flicker})`;
  ctx.fillRect(x - 8, groundY - 112, 16, 16);
}
