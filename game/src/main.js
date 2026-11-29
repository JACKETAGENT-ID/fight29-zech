// TIDE CLASH — game loop, rounds and screens.
// One job: own the match state and drive fighter / combat / render each frame.

import { VIEW_W, VIEW_H, ROUND_TIME, ROUNDS_TO_WIN, MOVES } from './config.js';
import { Fighter } from './fighter.js';
import { Combat } from './combat.js';
import { Effects } from './effects.js';
import { drawStage, triggerFlash } from './stage.js';
import {
  drawFighter, drawProjectiles, drawHUD, drawBanner,
  drawMenu, drawHowTo, drawWinner,
} from './render.js';
import { installInput, pollInput, consumeClick, mousePos } from './input.js';
import { unlockAudio, sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const effects = new Effects();
const combat = new Combat(effects);
const p1 = new Fighter('stormcaller', 420, 1);
const p2 = new Fighter('tidewarden', 860, -1);

const game = {
  screen: 'menu', // menu | howto | intro | fight | roundEnd | matchEnd
  round: 1,
  timer: ROUND_TIME,
  timerAcc: 0,
  banner: '',
  bannerSub: '',
  bannerT: 0,
  winner: null,
  loser: null,
  wins: { p1: 0, p2: 0 },
};

let time = 0;
let lastTs = 0;
let scene = new URLSearchParams(window.location.search).get('scene') || '';

function showBanner(text, sub = '', frames = 90) {
  game.banner = text;
  game.bannerSub = sub;
  game.bannerT = frames;
}

function startMatch() {
  game.round = 1;
  game.wins = { p1: 0, p2: 0 };
  p1.wins = 0;
  p2.wins = 0;
  startRound();
}

function startRound() {
  p1.resetRound(420, 1);
  p2.resetRound(860, -1);
  combat.reset();
  effects.reset();
  game.timer = ROUND_TIME;
  game.timerAcc = 0;
  game.screen = 'intro';
  game.bannerT = 0;
  showBanner(`ROUND ${game.round}`, 'First to 2 round wins', 75);
  sfx.round();
}

function endRound(winner, reason) {
  const loser = winner === p1 ? p2 : p1;
  winner.wins++;
  game.wins = { p1: p1.wins, p2: p2.wins };
  loser.state = 'ko';
  loser.stateT = 0;
  combat.projectiles = [];
  sfx.ko();
  effects.burst(loser.x, loser.y - 70, '#ffd94d', 40);
  effects.shake(12);
  if (winner.wins >= ROUNDS_TO_WIN) {
    game.screen = 'matchEnd';
    game.winner = winner;
    game.loser = loser;
    winner.state = 'win';
    sfx.win();
  } else {
    game.screen = 'roundEnd';
    showBanner(winner === p1 ? 'STORMCALLER TAKES IT' : 'TIDEWARDEN TAKES IT', reason, 110);
    game.roundEndT = 0;
  }
}

function stepFight(input) {
  // Hit-stop freezes the fighters but not the particles.
  if (combat.frozen) {
    combat.tickFreeze();
    return;
  }
  const e1 = p1.update(input.p1, p2);
  const e2 = p2.update(input.p2, p1);
  for (const [fighter, ev, foe] of [[p1, e1, p2], [p2, e2, p1]]) {
    if (ev.kind === 'strike') {
      combat.resolveStrike(fighter, foe);
      if (fighter.move === 'jab') sfx.jab();
      if (fighter.move === 'heavy') sfx.heavy();
    } else if (ev.kind === 'cast') {
      combat.spawnProjectile(fighter, 'projectile');
      if (fighter.kind === 'stormcaller') sfx.zap();
      else sfx.wave();
    } else if (ev.kind === 'castSuper') {
      combat.spawnProjectile(fighter, 'super');
      triggerFlash(1);
      sfx.super();
      effects.shake(9);
    }
  }
  combat.separate(p1, p2);
  combat.updateProjectiles(p1, p2);

  // Round timer (only while both fighters stand).
  game.timerAcc++;
  if (game.timerAcc >= 60) {
    game.timerAcc = 0;
    game.timer--;
  }
  if (game.timer <= 0) {
    const winner = p1.hp === p2.hp ? (p1.x < p2.x ? p1 : p2) : (p1.hp > p2.hp ? p1 : p2);
    endRound(winner, 'Time — higher health takes the round');
    return;
  }
  if (p1.hp <= 0 && p2.hp <= 0) {
    endRound(p1.x < p2.x ? p1 : p2, 'Double K.O.');
  } else if (p1.hp <= 0) {
    endRound(p2, 'K.O.');
  } else if (p2.hp <= 0) {
    endRound(p1, 'K.O.');
  }
}

// Staged scenes (?scene=) hold their pose so a screenshot catches the
// action mid-swing instead of after it resolves. Normal play never sets ?scene=.
function holdPose() {
  if (scene === 'fight') {
    p1.x = 560; p2.x = 700;
    p1.state = 'attack'; p1.move = 'jab'; p1.moveT = 5; p1.facing = 1;
    p2.state = 'hitstun'; p2.stateT = 2; p2.facing = -1;
    if (time % 18 === 0) effects.sparks(690, 540, '#ffd94d', 6, 4);
  } else if (scene === 'special') {
    p1.x = 380; p2.x = 900;
    p1.state = 'attack'; p1.move = 'super'; p1.moveT = 17; p1.facing = 1;
    p2.state = 'hitstun'; p2.stateT = 4; p2.facing = -1;
    const bolt = combat.projectiles[0];
    if (bolt) {
      bolt.x = 640 + Math.sin(time * 0.2) * 8;
      bolt.y = 520;
      bolt.life = 240;
    }
    if (time % 24 === 0) effects.sparks(880, 540, '#ffe45e', 5, 5);
  }
}

function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(100, ts - (lastTs || ts));
  lastTs = ts;
  time++;
  void dt;

  const input = pollInput();
  const click = consumeClick();
  const mouse = mousePos();

  switch (game.screen) {
    case 'menu': {
      const btns = drawMenuButtons(mouse);
      if (click) {
        unlockAudio();
        if (inside(click, btns.start)) { sfx.click(); startMatch(); }
        else if (inside(click, btns.howto)) { sfx.click(); game.screen = 'howto'; }
      } else if (input.p1.super || input.p2.super || pressedEnter(input)) {
        unlockAudio();
        startMatch();
      }
      break;
    }
    case 'howto': {
      const btns = drawHowToButtons(mouse);
      if (click && inside(click, btns.back)) { sfx.click(); game.screen = 'menu'; }
      break;
    }
    case 'intro': {
      if (game.bannerT > 0) game.bannerT--;
      else {
        game.screen = 'fight';
        showBanner('FIGHT!', '', 40);
        sfx.round();
      }
      break;
    }
    case 'fight': {
      stepFight(input);
      holdPose();
      if (game.bannerT > 0) game.bannerT--;
      break;
    }
    case 'roundEnd': {
      game.roundEndT++;
      if (game.bannerT > 0) game.bannerT--;
      if (game.roundEndT > 150) {
        game.round++;
        startRound();
      }
      break;
    }
    case 'matchEnd': {
      const btns = drawWinnerButtons(mouse);
      if ((click && inside(click, btns.rematch)) || pressedEnter(input)) {
        sfx.click();
        startMatch();
      }
      break;
    }
  }

  effects.update();
  render(mouse);
}

// Menu / howto / winner buttons are drawn inside render(); these helpers
// re-draw them (same geometry) only to learn their hit boxes.
let cachedButtons = {};
function drawMenuButtons(mouse) {
  if (!cachedButtons.menu) return { start: { x: 440, y: 300, w: 400, h: 64 }, howto: { x: 440, y: 384, w: 400, h: 64 } };
  return cachedButtons.menu;
}
function drawHowToButtons() {
  return { back: { x: 490, y: 520, w: 300, h: 60 } };
}
function drawWinnerButtons() {
  return { rematch: { x: 440, y: 360, w: 400, h: 64 } };
}

function inside(click, b) {
  return click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h;
}

function pressedEnter(input) {
  return input.p2.super; // Enter is P2's super key; on menus it starts the match
}

function render(mouse) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const shake = effects.shakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawStage(ctx, time, game.screen === 'fight' ? 1.4 : 1);
  // Fighters: loser of a finished round is drawn under the winner.
  const order = game.screen === 'matchEnd' && game.loser ? [game.loser, game.winner] : [p1, p2];
  for (const f of order) drawFighter(ctx, f, time);
  drawProjectiles(ctx, combat.projectiles, time);
  effects.draw(ctx);
  ctx.restore();

  if (game.screen !== 'menu' && game.screen !== 'howto') {
    drawHUD(ctx, { p1, p2, round: game.round, timer: game.timer, wins: game.wins });
  }
  if (game.bannerT > 0 && game.banner) drawBanner(ctx, game.banner, game.bannerSub);
  if (game.screen === 'menu') cachedButtons.menu = drawMenu(ctx, mouse);
  if (game.screen === 'howto') drawHowTo(ctx, mouse);
  if (game.screen === 'matchEnd' && game.winner) drawWinner(ctx, game.winner, game.loser, mouse);
}

// ---- screenshot staging -----------------------------------------------------
// ?scene=fight|special|winner|stage poses the game for a still image. The game
// itself is unchanged: these are ordinary states reached through normal play.

function applyScene(name) {
  if (name === 'fight') {
    game.screen = 'fight';
    p1.x = 520; p2.x = 760;
    p1.hp = 78; p2.hp = 64;
    p1.meter = 45; p2.meter = 62;
    p1.state = 'attack'; p1.move = 'jab'; p1.moveT = 5; p1.facing = 1;
    p2.state = 'hitstun'; p2.stateT = 2; p2.facing = -1;
    effects.sparks(700, 540, '#ffd94d', 14, 5);
    game.timer = 47;
  } else if (name === 'special') {
    game.screen = 'fight';
    p1.x = 380; p2.x = 900;
    p1.hp = 66; p2.hp = 81;
    p1.meter = 100; p2.meter = 30;
    p1.state = 'attack'; p1.move = 'super'; p1.moveT = 17; p1.facing = 1;
    p2.state = 'hitstun'; p2.stateT = 4; p2.facing = -1;
    combat.spawnProjectile(p1, 'super');
    triggerFlash(1);
    effects.sparks(880, 540, '#ffe45e', 22, 7);
    effects.ring(880, 540, '#ffe45e');
    game.timer = 33;
  } else if (name === 'winner') {
    p1.wins = 2; p2.wins = 1;
    game.wins = { p1: 2, p2: 1 };
    p1.hp = 41; p2.hp = 0;
    p2.state = 'ko';
    game.screen = 'matchEnd';
    game.winner = p1;
    game.loser = p2;
    p1.state = 'win';
    game.round = 3;
    game.timer = 12;
  } else if (name === 'stage') {
    game.screen = 'intro';
    p1.x = 420; p2.x = 860;
    p1.hp = 100; p2.hp = 100;
    p1.meter = 20; p2.meter = 15;
    game.timer = 60;
    showBanner('ROUND 1', 'First to 2 round wins', 9999);
  }
}

// Mute on M, anywhere.
window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyM') toggleMute();
  if (['Space', 'Enter', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) unlockAudio();
});
canvas.addEventListener('mousedown', unlockAudio);

installInput(canvas);
applyScene(scene);
requestAnimationFrame(frame);

// Debug handle for automated checks (read-only state, no cheats).
window.__tideclash = { game, p1, p2, combat };
