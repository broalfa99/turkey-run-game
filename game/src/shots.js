// Turkey Run — screenshot staging.
// One clear job: put the game into a photogenic, deterministic state for
// each ?shot= value, so the screenshots are real renders of the game's own
// code: start shows the title over the farmyard, play shows a mid-run chase
// with corn and a fence, kitchen shows the oven and a falling knife with
// the farmer close behind, end shows the escaped turkey in the woods.
import { GROUND_Y, OBSTACLES } from './config.js';

export function applyShot(game, params) {
  const shot = params.get('shot') || 'play';
  const world = game.world.state;
  const turkey = game.turkey.state;
  const farmer = game.farmer.state;

  function clearField() {
    world.obstacles.length = 0;
    world.corns.length = 0;
    world.knives.length = 0;
    world.leaves.length = 0;
  }

  function placeCorn(x, y, n) {
    for (let i = 0; i < n; i++) world.corns.push({ x: x + i * 34, y, taken: false });
  }

  if (shot === 'start') {
    game.mode = 'title';
    game.distance = 0;
    game.stageIndex = 0;
    game.score = 0;
    turkey.x = 560;
    turkey.y = GROUND_Y;
    turkey.feathers = 3;
    clearField();
    const fence = OBSTACLES.fence;
    world.obstacles.push({ x: 820, type: 'fence', w: fence.w, h: fence.h, passed: false });
    const hay = OBSTACLES.hay;
    world.obstacles.push({ x: 980, type: 'hay', w: hay.w, h: hay.h, passed: false });
    placeCorn(700, GROUND_Y - 130, 4);
    return 'start';
  }

  if (shot === 'kitchen') {
    game.mode = 'playing';
    game.distance = 640;
    game.stageIndex = 2;
    game.score = 480;
    game.best = 640;
    // Turkey further right, so the farmer's shout fits on screen.
    turkey.x = 300;
    turkey.y = GROUND_Y - 40;
    turkey.vy = -4;
    turkey.onGround = false;
    turkey.feathers = 2;
    turkey.runCycle = 12;
    farmer.gap = 82;
    clearField();
    const oven = OBSTACLES.oven;
    world.obstacles.push({ x: 560, type: 'oven', w: oven.w, h: oven.h, passed: false });
    const pot = OBSTACLES.pot;
    world.obstacles.push({ x: 900, type: 'pot', w: pot.w, h: pot.h, passed: false });
    world.knives.push({ x: 780, y: 240, vy: 8, state: 'fall', timer: 0 });
    placeCorn(640, GROUND_Y - 210, 3);
    return 'kitchen';
  }

  if (shot === 'end') {
    game.mode = 'escaped';
    game.distance = 1000;
    // Back outside, under the autumn sky: the woods edge, not the kitchen.
    game.stageIndex = 0;
    game.score = 860;
    game.best = 1000;
    turkey.x = 640;
    turkey.y = GROUND_Y;
    turkey.feathers = 3;
    turkey.runCycle = 4;
    // The farmer gave up at the woods' edge: far off-screen left.
    farmer.gap = 900;
    clearField();
    placeCorn(760, GROUND_Y - 60, 5);
    placeCorn(880, GROUND_Y - 60, 3);
    for (let i = 0; i < 12; i++) {
      world.leaves.push({
        x: 200 + i * 90,
        y: 120 + (i % 4) * 80,
        vx: 1,
        vy: 0.7,
        size: 6 + (i % 3) * 3,
        color: ['#e8862e', '#d9a441', '#c65a2e'][i % 3],
        rot: i * 0.7,
        vr: 0.02,
      });
    }
    return 'end';
  }

  // play: mid-run in the farmyard, jumping a fence, corn ahead, the
  // farmer closing in — close enough to see him, not so close he covers
  // the turkey.
  game.mode = 'playing';
  game.distance = 120;
  game.stageIndex = 0;
  game.score = 130;
  game.best = 120;
  turkey.x = 300;
  turkey.y = GROUND_Y - 70;
  turkey.vy = -6;
  turkey.onGround = false;
  turkey.feathers = 3;
  turkey.runCycle = 8;
  farmer.gap = 140;
  clearField();
  const fence = OBSTACLES.fence;
  world.obstacles.push({ x: 480, type: 'fence', w: fence.w, h: fence.h, passed: false });
  const hay = OBSTACLES.hay;
  world.obstacles.push({ x: 760, type: 'hay', w: hay.w, h: hay.h, passed: false });
  const pumpkin = OBSTACLES.pumpkin;
  world.obstacles.push({ x: 1020, type: 'pumpkin', w: pumpkin.w, h: pumpkin.h, passed: false });
  placeCorn(560, GROUND_Y - 150, 4);
  placeCorn(880, GROUND_Y - 110, 3);
  return 'play';
}
