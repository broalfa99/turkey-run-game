// Turkey Run — the world the turkey runs through.
// One clear job: spawn obstacles and corn by stage, drop the carving
// knives with a telegraph, and keep the drifting scenery (trees, houses,
// leaves) that makes the farm feel alive.
import {
  VIEW_W,
  VIEW_H,
  GROUND_Y,
  STAGES,
  OBSTACLES,
  SPAWN_MIN,
  SPAWN_MAX,
} from './config.js';
import { intBetween, pick } from './random.js';

// Which obstacles each stage throws at the turkey.
const STAGE_OBSTACLES = [
  ['fence', 'hay', 'pumpkin', 'fence', 'hay'],
  ['crate', 'barrel', 'pitchfork', 'hay', 'crate', 'fence'],
  ['oven', 'pot', 'pitchfork', 'oven', 'barrel', 'pot'],
];

export function stageIndexFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

export function createWorld(rng) {
  const world = {
    obstacles: [], // {x, type, w, h, passed}
    corns: [], // {x, y, taken}
    knives: [], // {x, y, vy, state: 'warn'|'fall'|'stuck', timer}
    leaves: [], // {x, y, vx, vy, size, color, rot, vr}
    trees: [], // {x, kind}
    spawnTimer: 70,
    knifeTimer: 420,
    leafTimer: 0,
    distance: 0,
  };

  // Pre-place a line of trees so the first screen is never bare.
  for (let x = 100; x < VIEW_W + 400; x += 260 + Math.floor(rng() * 160)) {
    world.trees.push({ x, kind: pick(rng, ['oak', 'pine', 'oak', 'maple']) });
  }

  function spawnObstacleGroup(stageIndex, speed) {
    const type = pick(rng, STAGE_OBSTACLES[stageIndex]);
    const def = OBSTACLES[type];
    const x = VIEW_W + 40;
    world.obstacles.push({ x, type, w: def.w, h: def.h, passed: false });
    // Sometimes a second obstacle trails the first, so the jump has a
    // landing to think about.
    if (rng() < 0.35) {
      const type2 = pick(rng, STAGE_OBSTACLES[stageIndex]);
      const def2 = OBSTACLES[type2];
      world.obstacles.push({
        x: x + def.w + 130 + Math.floor(rng() * 90),
        type: type2,
        w: def2.w,
        h: def2.h,
        passed: false,
      });
    }
    // A little arc of corn over (or just past) the obstacle rewards the jump.
    const cornY = GROUND_Y - def.h - 90;
    const n = 3 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      world.corns.push({
        x: x + 10 + i * 34,
        y: Math.max(300, cornY - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 40),
        taken: false,
      });
    }
    void speed;
  }

  function spawnKnife() {
    // The knife telegraphs its landing spot first: a glinting shadow on
    // the ground, then it falls. The turkey must not be under it.
    const x = 300 + Math.floor(rng() * (VIEW_W - 500));
    world.knives.push({ x, y: -60, vy: 0, state: 'warn', timer: 42 });
  }

  function spawnLeaf() {
    const colors = ['#e8862e', '#d9a441', '#c65a2e', '#e8b23e'];
    world.leaves.push({
      x: VIEW_W + 20,
      y: 60 + rng() * 300,
      vx: 1 + rng() * 1.5,
      vy: 0.6 + rng() * 1.1,
      size: 5 + rng() * 7,
      color: pick(rng, colors),
      rot: rng() * Math.PI * 2,
      vr: (rng() - 0.5) * 0.08,
    });
  }

  return {
    state: world,

    reset() {
      world.obstacles.length = 0;
      world.corns.length = 0;
      world.knives.length = 0;
      world.leaves.length = 0;
      world.spawnTimer = 70;
      world.knifeTimer = 420;
      world.distance = 0;
    },

    update(dt, speed, distance, stageIndex, paused) {
      if (paused) return;
      world.distance = distance;
      const scroll = speed * dt;

      // Obstacles scroll in and out.
      for (const o of world.obstacles) o.x -= scroll;
      world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
      for (const c of world.corns) c.x -= scroll;
      world.corns = world.corns.filter((c) => !c.taken && c.x > -40);

      // Knives: warn, then fall fast, then stick in the ground and scroll.
      for (const k of world.knives) {
        if (k.state === 'warn') {
          k.timer -= dt;
          if (k.timer <= 0) {
            k.state = 'fall';
            k.vy = 2;
          }
        } else if (k.state === 'fall') {
          k.vy += 0.9 * dt;
          k.y += k.vy * dt;
          if (k.y >= GROUND_Y - 64) {
            k.y = GROUND_Y - 64;
            k.state = 'stuck';
            k.timer = 50;
          }
        } else {
          k.timer -= dt;
          k.x -= scroll;
        }
      }
      world.knives = world.knives.filter((k) => k.x > -60 && (k.state !== 'stuck' || k.timer > 0));

      // Spawning.
      world.spawnTimer -= dt;
      if (world.spawnTimer <= 0) {
        spawnObstacleGroup(stageIndex, speed);
        world.spawnTimer = intBetween(
          rng,
          SPAWN_MIN[stageIndex],
          SPAWN_MAX[stageIndex],
        );
      }
      // Knives only in the kitchen, and only once the run is underway.
      if (stageIndex === 2 && distance > 640) {
        world.knifeTimer -= dt;
        if (world.knifeTimer <= 0) {
          spawnKnife();
          world.knifeTimer = 300 + Math.floor(rng() * 220);
        }
      }

      // Leaves drift across the sky in every stage.
      world.leafTimer -= dt;
      if (world.leafTimer <= 0) {
        spawnLeaf();
        world.leafTimer = 26 + Math.floor(rng() * 40);
      }
      for (const l of world.leaves) {
        l.x -= (scroll * 0.35 + l.vx) * dt;
        l.y += l.vy * dt;
        l.rot += l.vr * dt;
      }
      world.leaves = world.leaves.filter((l) => l.x > -30 && l.y < VIEW_H + 20);

      // Trees scroll slowly for parallax.
      for (const t of world.trees) {
        t.x -= scroll * 0.4;
        if (t.x < -120) {
          t.x = VIEW_W + 60 + Math.floor(rng() * 200);
          t.kind = pick(rng, ['oak', 'pine', 'oak', 'maple']);
        }
      }
    },
  };
}
