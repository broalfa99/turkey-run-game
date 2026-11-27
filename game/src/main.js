// Turkey Run — the game loop and the rules.
// One clear job: modes (title / playing / escaped / caught), the run's
// speed and distance, collisions, scoring, the farmer's catch, and the
// restart. Rendering lives in render.js; the world in world.js.
import {
  VIEW_W,
  VIEW_H,
  GROUND_Y,
  BASE_SPEED,
  MAX_SPEED,
  WIN_DISTANCE,
  STAGES,
  CORN_SCORE,
  STAGE_BONUS,
  FARMER_MAX_GAP,
} from './config.js';
import { mulberry32 } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, stageIndexFor } from './world.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { drawWorld, drawHud, drawBanner, drawTitle, drawEnd } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const rng = mulberry32(Number(params.get('seed') || '20261127'));

const input = createInput(canvas);
const audio = createAudio();
const world = createWorld(rng);
const turkey = createTurkey();
const farmer = createFarmer();

const game = {
  mode: 'title', // title | playing | escaped | caught
  paused: false,
  frozen: false, // staged screenshot: draw the frame, never advance it
  frame: 0,
  distance: 0,
  score: 0,
  best: 0,
  stageIndex: 0,
  speed: 0,
  shake: 0,
  banner: null, // {text, sub, until}
  world,
  turkey,
  farmer,
};

function showBanner(text, sub) {
  game.banner = { text, sub, until: game.frame + 170 };
}

function resetRun() {
  world.reset();
  turkey.reset();
  farmer.reset();
  game.mode = 'playing';
  game.distance = 0;
  game.score = 0;
  game.stageIndex = 0;
  game.speed = BASE_SPEED;
  game.shake = 0;
  game.banner = null;
  showBanner('RUN, TURKEY, RUN!', 'The farmer is right behind you…');
  audio.unlock();
  audio.startMusic();
}

function startGame() {
  audio.unlock();
  audio.click();
  resetRun();
}

function endRun(kind) {
  game.mode = kind;
  game.best = Math.max(game.best, game.distance);
  audio.stopMusic();
  if (kind === 'escaped') {
    game.score += 250;
    audio.win();
  } else {
    audio.caught();
  }
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function updatePlaying(dt) {
  const t = turkey.state;
  const f = farmer.state;

  // Speed grows with distance; a dash multiplies it.
  game.speed = Math.min(MAX_SPEED, BASE_SPEED + (game.distance / WIN_DISTANCE) * 3.2);
  const scroll = game.speed * turkey.speedMultiplier;
  game.distance += scroll * dt * 0.02;
  game.score += scroll * dt * 0.02;

  turkey.update(input, dt);
  farmer.update(dt, turkey.dashing);
  world.update(dt, scroll, game.distance, game.stageIndex, false);

  // Stage changes: new scenery, new dangers, a bonus.
  const nextStage = stageIndexFor(game.distance);
  if (nextStage > game.stageIndex) {
    game.stageIndex = nextStage;
    game.score += STAGE_BONUS;
    audio.stageClear();
    showBanner(`STAGE ${nextStage + 1} — ${STAGES[nextStage].name}`, 'It only gets hotter from here.');
  }

  // The farmer's searching pauses are worth a shout.
  if (f.isSearching && !game.searchAnnounced) {
    game.searchAnnounced = true;
    showBanner('THE FARMER IS SEARCHING…', 'Now is your chance to pull ahead!');
  }
  if (!f.isSearching) game.searchAnnounced = false;

  // Corn: collect it.
  const tBox = turkey.box();
  for (const c of world.state.corns) {
    if (c.taken) continue;
    if (Math.abs(c.x - (tBox.x + tBox.w / 2)) < 30 && Math.abs(c.y - (tBox.y + tBox.h / 2)) < 42) {
      c.taken = true;
      game.score += CORN_SCORE;
      audio.corn();
    }
  }

  // Obstacles: jump them, duck them, or lose a feather.
  for (let i = world.state.obstacles.length - 1; i >= 0; i--) {
    const o = world.state.obstacles[i];
    const oBox = { x: o.x, y: GROUND_Y - o.h, w: o.w, h: o.h };
    if (boxesOverlap(tBox, oBox)) {
      if (turkey.stumble()) {
        farmer.onStumble();
        game.shake = 12;
        audio.stumble();
      }
      world.state.obstacles.splice(i, 1);
    }
  }

  // Carving knives: the telegraph warns you; the fall punishes you.
  for (let i = world.state.knives.length - 1; i >= 0; i--) {
    const k = world.state.knives[i];
    if (k.state === 'warn') continue;
    const kBox = { x: k.x - 16, y: Math.min(k.y, GROUND_Y - 64), w: 32, h: 70 };
    if (boxesOverlap(tBox, kBox)) {
      if (turkey.stumble()) {
        farmer.onStumble();
        game.shake = 12;
        audio.stumble();
      }
      world.state.knives.splice(i, 1);
    }
  }

  // The farmer catches the turkey, or the feathers run out.
  if (farmer.caughtTurkey || t.feathers <= 0) {
    endRun('caught');
    return;
  }

  // The woods at 1000 m: freedom.
  if (game.distance >= WIN_DISTANCE) {
    endRun('escaped');
  }
}

function update(dt) {
  if (input.mutePressed) {
    const muted = audio.toggleMute();
    game.muted = muted;
  }
  if (input.pausePressed && game.mode === 'playing') {
    game.paused = !game.paused;
  }
  if (game.paused) return;

  if (game.mode === 'title') {
    // A slow drift behind the title, no spawning, no collisions.
    world.update(dt, 2, game.distance, 0, false);
    if (input.jumpPressed) startGame();
  } else if (game.mode === 'playing') {
    updatePlaying(dt);
  } else if (input.restartPressed) {
    resetRun();
  }
}

function draw() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    game.shake *= 0.85;
    if (game.shake < 0.5) game.shake = 0;
  }
  drawWorld(ctx, {
    stageIndex: game.stageIndex,
    distance: game.distance,
    world: world.state,
    turkey,
    farmer,
    frame: game.frame,
  });
  ctx.restore();

  if (game.mode === 'playing' || game.paused) {
    drawHud(ctx, {
      score: Math.floor(game.score),
      distance: game.distance,
      feathers: turkey.state.feathers,
      stageName: STAGES[game.stageIndex].name,
      gap: farmer.state.gap,
      maxGap: FARMER_MAX_GAP,
      dashReady: turkey.state.dashCooldown <= 0,
      muted: game.muted,
    });
  }
  if (game.banner && game.frame < game.banner.until) {
    drawBanner(ctx, game.banner.text, game.banner.sub);
  }
  if (game.mode === 'title') drawTitle(ctx, game.best);
  if (game.mode === 'escaped') drawEnd(ctx, 'escaped', Math.floor(game.score), game.distance, game.best);
  if (game.mode === 'caught') drawEnd(ctx, 'caught', Math.floor(game.score), game.distance, game.best);
  if (game.paused) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(30, 18, 8, 0.6)';
    ctx.fillRect(VIEW_W / 2 - 180, 300, 360, 70);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.fillText('PAUSED — press P', VIEW_W / 2, 346);
    ctx.restore();
  }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(3, Math.max(0.25, (now - last) / 16.667));
  last = now;
  game.frame += 1;
  if (!game.frozen) update(dt);
  draw();
  input.endFrame();
  if (!window.__shotReady) window.__shotReady = true;
  requestAnimationFrame(loop);
}

// A staged screenshot (?shot=...) freezes the frame exactly as staged.
if (params.has('shot')) {
  applyShot(game, params);
  game.frozen = true;
  audio.unlock();
}

window.__game = game;
requestAnimationFrame(loop);
