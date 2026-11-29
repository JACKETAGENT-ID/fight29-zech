// TIDE CLASH — everything drawn on top of the stage.
// One job: fighters, projectiles, HUD, banners and screens. No game logic.

import { VIEW_W, VIEW_H, GROUND_Y, MAX_HP, MAX_METER, MOVES, FIGHTERS, CONTROLS } from './config.js';

const FONT = 'system-ui, sans-serif';

// ---- fighters ---------------------------------------------------------------

/** Draw one fighter as a hooded storm-figure with a staff. Poses follow state. */
export function drawFighter(ctx, f, time) {
  const d = f.def;
  const dir = f.facing;
  const x = f.x;
  const feet = f.y;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (f.state === 'ko') {
    drawKo(ctx, d);
    ctx.restore();
    return;
  }

  const bob = f.state === 'idle' ? Math.sin(time * 0.06 + x * 0.01) * 2 : 0;
  const lean = f.state === 'walk' ? 6 : f.state === 'dash' ? 14 : 0;
  const crouch = f.state === 'block' ? 10 : 0;
  const recoil = f.state === 'hitstun' ? -10 : 0;

  ctx.translate(recoil, -bob - crouch);
  ctx.rotate((lean * Math.PI) / 180);

  // Cloak body.
  ctx.fillStyle = d.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-26, -70, -12, -96);
  ctx.lineTo(12, -96);
  ctx.quadraticCurveTo(26, -70, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = d.cloak;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-18, -64, -8, -92);
  ctx.lineTo(8, -92);
  ctx.quadraticCurveTo(18, -64, 14, 0);
  ctx.closePath();
  ctx.fill();

  // Trim line down the cloak.
  ctx.strokeStyle = d.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.lineTo(0, -6);
  ctx.stroke();

  // Hood + face.
  ctx.fillStyle = d.cloak;
  ctx.beginPath();
  ctx.arc(0, -104, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.cloakDark;
  ctx.beginPath();
  ctx.moveTo(-17, -104);
  ctx.quadraticCurveTo(0, -128, 17, -104);
  ctx.quadraticCurveTo(0, -96, -17, -104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(4, -102, 9, 0, Math.PI * 2);
  ctx.fill();
  // Glowing eyes.
  ctx.fillStyle = d.accent;
  ctx.fillRect(6, -106, 4, 3);
  ctx.fillRect(12, -106, 3, 3);

  // Legs while walking.
  if (f.state === 'walk') {
    const swing = Math.sin(f.walkCycle * 0.9) * 12;
    ctx.strokeStyle = d.cloakDark;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + swing, 0);
    ctx.moveTo(6, -8);
    ctx.lineTo(6 - swing, 0);
    ctx.stroke();
  }

  drawArmsAndStaff(ctx, f, d, time);
  ctx.restore();
}

function drawArmsAndStaff(ctx, f, d, time) {
  const attacking = f.state === 'attack' && f.move;
  const spec = attacking ? MOVES[f.move] : null;
  const t = attacking ? f.moveT : 0;
  // Arm reach: jab extends forward, heavy swings overhead, cast raises the staff.
  let armX = 16;
  let armY = -72;
  let staffAngle = -0.5;
  if (attacking && f.move === 'jab') {
    const ext = t < spec.startup ? 4 : t < spec.startup + spec.active ? 34 : 10;
    armX = 16 + ext;
    staffAngle = -1.2;
  } else if (attacking && f.move === 'heavy') {
    const lift = t < spec.startup ? -30 : 0;
    armX = 14;
    armY = -72 + lift;
    staffAngle = t < spec.startup ? -2.4 : 0.9;
  } else if (attacking && (f.move === 'projectile' || f.move === 'super')) {
    armX = 20;
    armY = -88;
    staffAngle = -1.9;
  } else if (f.state === 'block') {
    armX = 22;
    armY = -66;
    staffAngle = -0.2;
  } else if (f.state === 'jump') {
    armX = 12;
    armY = -84;
    staffAngle = -1.4;
  } else {
    armX = 14 + Math.sin(time * 0.05) * 2;
    armY = -70;
  }

  // Back arm.
  ctx.strokeStyle = d.cloakDark;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -78);
  ctx.lineTo(-14, -58);
  ctx.stroke();

  // Staff / trident in the front hand.
  ctx.save();
  ctx.translate(armX, armY);
  ctx.rotate(staffAngle);
  ctx.strokeStyle = d.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(0, -46);
  ctx.stroke();
  // Head: stormcaller gets a lightning fork, tidewarden a trident.
  ctx.strokeStyle = d.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (f.kind === 'stormcaller') {
    ctx.moveTo(0, -46);
    ctx.lineTo(-9, -62);
    ctx.moveTo(0, -46);
    ctx.lineTo(9, -62);
    ctx.moveTo(0, -46);
    ctx.lineTo(0, -66);
  } else {
    ctx.moveTo(-8, -62);
    ctx.lineTo(-8, -44);
    ctx.moveTo(0, -66);
    ctx.lineTo(0, -44);
    ctx.moveTo(8, -62);
    ctx.lineTo(8, -44);
    ctx.moveTo(-10, -44);
    ctx.lineTo(10, -44);
  }
  ctx.stroke();
  ctx.fillStyle = d.accent;
  ctx.beginPath();
  ctx.arc(0, -46, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front arm to the staff grip.
  ctx.strokeStyle = d.cloak;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(4, -80);
  ctx.lineTo(armX - 2, armY + 6);
  ctx.stroke();

  // Block shimmer.
  if (f.state === 'block') {
    ctx.strokeStyle = 'rgba(155, 231, 255, 0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(30, -60, 34, -1.1, 1.1);
    ctx.stroke();
  }

  // Super charge glow.
  if (attacking && f.move === 'super') {
    const pulse = 0.4 + 0.4 * Math.sin(time * 0.5);
    ctx.fillStyle = `rgba(255, 228, 94, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, -70, 52, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKo(ctx, d) {
  ctx.rotate(0.12);
  ctx.fillStyle = d.cloakDark;
  ctx.beginPath();
  ctx.ellipse(0, -8, 52, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.cloak;
  ctx.beginPath();
  ctx.ellipse(-6, -14, 40, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(-46, -12, 9, 0, Math.PI * 2);
  ctx.fill();
  // Dizzy stars.
  ctx.fillStyle = d.accent;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(-46 + Math.cos(a) * 18, -26 + Math.sin(a) * 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- projectiles ------------------------------------------------------------

export function drawProjectiles(ctx, projectiles, time) {
  for (const p of projectiles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.kind === 'bolt') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.super ? 7 : 5;
      ctx.lineJoin = 'round';
      const dir = Math.sign(p.vx) || 1;
      ctx.beginPath();
      ctx.moveTo(-26 * dir, -10);
      ctx.lineTo(-8 * dir, 6);
      ctx.lineTo(4 * dir, -8);
      ctx.lineTo(26 * dir, 10);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      // Rolling wave: layered arcs.
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(-p.size * 0.4, -p.size * 0.3, p.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
}

// ---- HUD --------------------------------------------------------------------

function bar(ctx, x, y, w, h, frac, fill, back, flip) {
  ctx.fillStyle = back;
  ctx.fillRect(x, y, w, h);
  const fw = Math.max(0, Math.min(1, frac)) * w;
  ctx.fillStyle = fill;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

export function drawHUD(ctx, game) {
  const { p1, p2, round, timer, wins } = game;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Health bars.
  bar(ctx, 40, 28, 480, 26, p1.hp / MAX_HP, '#e5484d', '#2a1214', false);
  bar(ctx, 760, 28, 480, 26, p2.hp / MAX_HP, '#e5484d', '#2a1214', true);
  // Super meters below the health bars.
  bar(ctx, 40, 60, 480, 10, p1.meter / MAX_METER, '#ffd94d', '#241d08', false);
  bar(ctx, 760, 60, 480, 10, p2.meter / MAX_METER, '#ffd94d', '#241d08', true);

  // Names.
  ctx.font = 'bold 20px ' + FONT;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(FIGHTERS.stormcaller.name, 40, 100);
  ctx.textAlign = 'right';
  ctx.fillText(FIGHTERS.tidewarden.name, 1240, 100);
  ctx.textAlign = 'left';

  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < wins.p1 ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(56 + i * 26, 118, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < wins.p2 ? '#ffd94d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1224 - i * 26, 118, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Timer in the middle.
  ctx.fillStyle = '#0e1526';
  ctx.fillRect(596, 18, 88, 62);
  ctx.strokeStyle = '#8ef1ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(596, 18, 88, 62);
  ctx.font = 'bold 34px ' + FONT;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timer))), 640, 62);
  ctx.font = 'bold 13px ' + FONT;
  ctx.fillStyle = '#8ef1ff';
  ctx.fillText(`ROUND ${round}`, 640, 96);
  ctx.textAlign = 'left';

  // Super-ready callout.
  ctx.font = 'bold 15px ' + FONT;
  if (p1.meter >= MAX_METER) {
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('SUPER READY — press R', 40, 148);
  }
  if (p2.meter >= MAX_METER) {
    ctx.fillStyle = '#ffd94d';
    ctx.textAlign = 'right';
    ctx.fillText('SUPER READY — press Enter', 1240, 148);
    ctx.textAlign = 'left';
  }
}

// ---- banners & screens ------------------------------------------------------

export function drawBanner(ctx, text, sub, color = '#ffffff') {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 24, 0.55)';
  ctx.fillRect(0, 250, VIEW_W, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = '900 84px ' + FONT;
  ctx.shadowColor = color;
  ctx.shadowBlur = 26;
  ctx.fillText(text, VIEW_W / 2, 330);
  ctx.shadowBlur = 0;
  if (sub) {
    ctx.font = 'bold 26px ' + FONT;
    ctx.fillStyle = '#dbeafe';
    ctx.fillText(sub, VIEW_W / 2, 376);
  }
  ctx.restore();
}

function button(ctx, x, y, w, h, label, hover) {
  ctx.fillStyle = hover ? '#ffd94d' : '#1e293b';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = hover ? '#ffffff' : '#8ef1ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = hover ? '#111827' : '#ffffff';
  ctx.font = 'bold 24px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 8);
  ctx.textAlign = 'left';
  return { x, y, w, h };
}

export function drawMenu(ctx, mouse) {
  ctx.fillStyle = 'rgba(6, 10, 24, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8ef1ff';
  ctx.font = '900 92px ' + FONT;
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 30;
  ctx.fillText('TIDE CLASH', VIEW_W / 2, 190);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 26px ' + FONT;
  ctx.fillText('Two stormcallers. One pier. No mercy.', VIEW_W / 2, 238);

  const b1 = button(ctx, 440, 300, 400, 64, '⚡  START MATCH', mouse.x > 440 && mouse.x < 840 && mouse.y > 300 && mouse.y < 364);
  const b2 = button(ctx, 440, 384, 400, 64, 'HOW TO PLAY', mouse.x > 440 && mouse.x < 840 && mouse.y > 384 && mouse.y < 448);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px ' + FONT;
  ctx.fillText('Best of 3 rounds · 60 seconds a round · first to 2 round wins', VIEW_W / 2, 500);
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G heavy · H wave · Q dash · R super', VIEW_W / 2, 540);
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . heavy · / wave · Shift dash · Enter super', VIEW_W / 2, 568);
  ctx.fillText('Click a button or press Enter to start. M mutes the sound.', VIEW_W / 2, 608);
  ctx.textAlign = 'left';
  return { start: b1, howto: b2 };
}

export function drawHowTo(ctx, mouse) {
  ctx.fillStyle = 'rgba(6, 10, 24, 0.85)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8ef1ff';
  ctx.font = '900 56px ' + FONT;
  ctx.fillText('HOW TO PLAY', VIEW_W / 2, 120);
  ctx.font = '22px ' + FONT;
  ctx.fillStyle = '#e0f2fe';
  const lines = [
    'Jab is fast but short. Heavy reaches further and hits harder, but recovers slowly.',
    'The wave / bolt travels across the pier — jump it or block it.',
    'Blocking stops almost all damage. Blocking the wrong way does nothing: face your rival.',
    'Landing hits builds your super meter. At full meter, unleash a super: big damage, big sparks.',
    'Dash through a slow attack to punish it. Win 2 rounds to take the match.',
    'STORMCALLER: quick bolt, long jab.  TIDEWARDEN: heavy wave, harder heavy.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, VIEW_W / 2, 190 + i * 46));
  const b = button(ctx, 490, 520, 300, 60, 'BACK', mouse.x > 490 && mouse.x < 790 && mouse.y > 520 && mouse.y < 580);
  ctx.textAlign = 'left';
  return { back: b };
}

export function drawWinner(ctx, winner, loser, mouse) {
  ctx.fillStyle = 'rgba(6, 10, 24, 0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 76px ' + FONT;
  ctx.shadowColor = '#ffd94d';
  ctx.shadowBlur = 28;
  ctx.fillText(`${winner.def.name} WINS`, VIEW_W / 2, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 28px ' + FONT;
  ctx.fillText(`${winner.def.title} takes the pier — ${winner.wins} rounds to ${loser.wins}.`, VIEW_W / 2, 306);
  const b = button(ctx, 440, 360, 400, 64, 'REMATCH', mouse.x > 440 && mouse.x < 840 && mouse.y > 360 && mouse.y < 424);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px ' + FONT;
  ctx.fillText('Press Enter or click REMATCH to fight again.', VIEW_W / 2, 470);
  ctx.textAlign = 'left';
  return { rematch: b };
}

export { CONTROLS };
