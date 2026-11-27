// Turkey Run — tuning constants, stages and the autumn palette.
// One clear job: every number the rest of the game shares lives here.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 620;

// Physics (per frame at 60fps).
export const GRAVITY = 0.55;
export const JUMP_VELOCITY = -13.8;
export const BASE_SPEED = 6.0;
export const MAX_SPEED = 9.2;
export const DASH_MULTIPLIER = 1.7;
export const DASH_FRAMES = 30;
export const DASH_COOLDOWN = 240;
export const MOVE_SPEED = 4.2; // left/right drift of the turkey
export const TURKEY_MIN_X = 130;
export const TURKEY_MAX_X = 460;
export const TURKEY_START_X = 220;

// The run: 1000 metres from the farmyard, through the barn, into the
// kitchen, and out to the woods. Stages switch the scenery, the obstacles
// and the pace.
export const WIN_DISTANCE = 1000;
export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    from: 0,
    to: 300,
    skyTop: '#ff9a3d',
    skyMid: '#ffc46b',
    skyBot: '#ffe9a8',
    sun: '#fff3c4',
    ground: '#b5772f',
    groundDark: '#8a5420',
    grass: '#7fae4c',
  },
  {
    id: 'barn',
    name: 'THE BARN',
    from: 300,
    to: 600,
    skyTop: '#e56b2c',
    skyMid: '#f28c4a',
    skyBot: '#f7b267',
    sun: '#ffd9a0',
    ground: '#9c6228',
    groundDark: '#74431a',
    grass: '#6f9a3e',
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    from: 600,
    to: 1000,
    skyTop: '#7a3b1e',
    skyMid: '#a8542a',
    skyBot: '#c97b3f',
    sun: '#ffe6b0',
    ground: '#6e3f22',
    groundDark: '#4e2a15',
    grass: '#5d7f33',
  },
];

// Obstacles: width, height and whether the turkey can duck under them.
// Knives fall from the sky instead of scrolling in (see world.js).
export const OBSTACLES = {
  fence: { w: 26, h: 52, duckable: false, score: 5 },
  hay: { w: 74, h: 56, duckable: false, score: 5 },
  pumpkin: { w: 44, h: 32, duckable: false, score: 5 },
  crate: { w: 58, h: 58, duckable: false, score: 5 },
  barrel: { w: 52, h: 52, duckable: false, score: 5 },
  pitchfork: { w: 20, h: 68, duckable: false, score: 10 },
  oven: { w: 96, h: 112, duckable: false, score: 15 },
  pot: { w: 56, h: 42, duckable: false, score: 5 },
};

// The farmer starts this far behind the turkey (pixels). A stumble costs
// 75, clean running earns it back slowly, a dash earns it back fast.
export const FARMER_START_GAP = 260;
export const FARMER_MAX_GAP = 300;
export const FARMER_CATCH_GAP = 14;
export const STUMBLE_GAP_COST = 75;
export const CLEAN_GAP_GAIN = 0.15;
export const DASH_GAP_GAIN = 0.5;
export const SEARCH_EVERY_FRAMES = 1400;
export const SEARCH_FRAMES = 100;
export const SEARCH_GAP_GAIN = 1.0;

// Scoring.
export const CORN_SCORE = 10;
export const STAGE_BONUS = 100;
export const MAX_FEATHERS = 3;
export const STUMBLE_INVULN_FRAMES = 90;

// Spawning: frames between obstacle groups, tightened by stage.
export const SPAWN_MIN = [95, 80, 68];
export const SPAWN_MAX = [150, 130, 105];

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyDark: '#6b421e',
  turkeyLight: '#b07a3e',
  turkeyTail: '#5d3a17',
  wattle: '#d63a2f',
  beak: '#f2a007',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2f4d7d',
  farmerHat: '#e8c96a',
  farmerSkin: '#f0c08a',
  corn: '#ffd23e',
  cornHusk: '#5da24a',
  knifeBlade: '#dfe6ee',
  ovenBody: '#3d3d46',
  ovenFire: '#ff7b1c',
  ovenFireHot: '#ffd23e',
};
