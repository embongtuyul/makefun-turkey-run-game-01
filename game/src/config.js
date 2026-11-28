// Turkey Run — tuning, stages and palette. One file owns every number the
// rest of the game reads, so balancing is a one-file job.
export const LOGICAL_W = 960;
export const LOGICAL_H = 540;
export const GROUND_Y = 468;
export const GRAVITY = 0.55;
export const JUMP_VELOCITY = -12.4;
export const DOUBLE_JUMP_VELOCITY = -10.8;
export const DASH_SPEED = 14;
export const DASH_TIME = 14; // frames of dash
export const DASH_COOLDOWN = 55; // frames before the next dash
export const ESCAPE_DISTANCE = 1000; // metres to freedom
export const START_LIVES = 3;
export const CORN_SCORE = 10;
export const FEATHER_SCORE = 50;
export const METRE_SCORE = 1;

// The farmer's threat is a position, not a timer: he gains ground whenever
// the turkey stumbles and loses it when the turkey dashes or eats corn.
export const FARMER = {
  startX: -30, // starts off-screen left
  catchX: 168, // reaching the turkey's x means caught
  baseGain: 0.55, // px per frame he closes while the turkey runs
  stumbleGain: 46, // px he gains when the turkey hits something
  cornLoss: 10, // px he loses when the turkey eats corn
  dashLoss: 26, // px he loses on a dash
  hideLoss: 60, // px he loses when the turkey hides in a haystack
  searchTime: 150, // frames he spends searching a haystack
  kitchenBoost: 0.35, // extra closing speed in the kitchen stage
};

export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    from: 0,
    to: 350,
    speed: 5.2,
    spawnEvery: [52, 88], // frames between hazard spawns (min, max)
    sky: ['#f7b733', '#e2703a'],
    hill: '#7a9a3f',
    hillFar: '#a8b545',
    ground: '#b5772e',
    groundDark: '#96631f',
    hazards: ['haybale', 'fence', 'pumpkin'],
    pickupChance: 0.55,
  },
  {
    id: 'barn',
    name: 'BARN',
    from: 350,
    to: 700,
    speed: 6.4,
    spawnEvery: [44, 76],
    sky: ['#e2703a', '#8f3b2f'],
    hill: '#6d5a2e',
    hillFar: '#8a743f',
    ground: '#8a5a24',
    groundDark: '#6f4718',
    hazards: ['crate', 'pitchfork', 'haybale', 'pumpkin'],
    pickupChance: 0.5,
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    from: 700,
    to: 1000,
    speed: 7.6,
    spawnEvery: [36, 64],
    sky: ['#c94f2e', '#5d2a1e'],
    hill: '#4a3226',
    hillFar: '#5d4030',
    ground: '#7a4a2b',
    groundDark: '#5e3820',
    hazards: ['oven', 'knife', 'pan', 'crate'],
    pickupChance: 0.45,
  },
];

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#c98d4b',
  turkeyWattle: '#d43d2a',
  turkeyBeak: '#e8a33d',
  tailA: '#b5762e',
  tailB: '#8a5a2b',
  tailC: '#d43d2a',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2f4d7a',
  farmerHat: '#e8d27a',
  farmerSkin: '#e8b88a',
  corn: '#f2c531',
  feather: '#ffd94d',
  heart: '#e23b3b',
  hudBg: 'rgba(20, 10, 6, 0.55)',
  hudText: '#ffe9b8',
  danger: '#ff5a3c',
};
