// The Last Gobble — tuning constants and stage layouts.
// One job: every number the game balances on lives here, so tuning never
// means hunting through the simulation or the drawing code.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 648;
export const STEP = 1 / 60;
export const MAX_LIVES = 3;
export const COMBO_MAX = 5;
export const GRAVY_SECONDS = 5;
export const SAFE_SECONDS = 2;

export const PLAYER = {
  width: 44,
  height: 62,
  crouchHeight: 36,
  walkSpeed: 255,
  sprintSpeed: 405,
  accel: 2400,
  friction: 2600,
  jumpSpeed: 660,
  gravity: 1850,
  staminaMax: 100,
  staminaDrain: 34,
  staminaRegen: 22,
};

export const NOISE = {
  walk: 5,
  sprint: 30,
  land: 6,
  gobble: 70,
  trap: 28,
  bark: 20,
  decay: 11,
  suspiciousAt: 50,
};

export const FARMER = {
  visionRange: 330,
  // A turkey on a platform is above the farmer's line of sight: getting
  // high breaks vision, which is how a cornered Pip escapes a chase.
  // (Feet 92px above the ground read as out of sight; on the ground the
  // difference is 0, so a turkey in the open is always seen.)
  visionHeight: 24,
  // The farmer runs the turkey down in a straight race: faster than a
  // sprint, so outrunning him is never the plan — hiding is.
  chaseSpeedBase: 560,
  chaseSpeedPerStage: 20,
  grabRange: 42,
  loseSightSeconds: 2.5,
  searchSeconds: 3.2,
};

export const DOG = {
  speed: 185,
  barkRange: 180,
  barkCooldown: 2.2,
};

// Corn sits on the ground or on a platform; its y is the centre of the cob.
function corn(x, y) {
  return { kind: 'corn', x, y };
}
function golden(x, y) {
  return { kind: 'golden', x, y };
}
function pie(x, y) {
  return { kind: 'pie', x, y };
}
function gravy(x, y) {
  return { kind: 'gravy', x, y };
}

export const STAGES = [
  {
    id: 'farmyard',
    name: 'Stage 1 — Farmyard',
    sub: 'Dawn. Reach the barn door.',
    skyTop: '#f7b267',
    skyBottom: '#f4845f',
    ground: '#7a5230',
    grass: '#5d7a3a',
    dark: false,
    exit: { x: 1170, y: GROUND_Y - 118, w: 78, h: 118, label: 'BARN' },
    farmer: { x: 760, speed: 118, patrolMin: 470, patrolMax: 1020, vision: 330 },
    dog: { x: 420, speed: 185, patrolMin: 320, patrolMax: 560 },
    hides: [
      { x: 150, w: 110, kind: 'hay' },
      { x: 520, w: 100, kind: 'bush' },
      { x: 940, w: 90, kind: 'barrel' },
    ],
    platforms: [
      { x: 300, y: 556, w: 130 },
      { x: 700, y: 576, w: 130 },
    ],
    pickups: [
      corn(220, GROUND_Y - 16),
      corn(330, 556 - 16),
      corn(430, GROUND_Y - 16),
      corn(560, GROUND_Y - 16),
      corn(660, GROUND_Y - 16),
      corn(730, 576 - 16),
      corn(880, GROUND_Y - 16),
      corn(1010, GROUND_Y - 16),
      golden(365, 556 - 16),
      pie(570, GROUND_Y - 16),
      gravy(1105, GROUND_Y - 16),
    ],
    traps: [],
    knives: null,
    pins: null,
    oven: null,
  },
  {
    id: 'barn',
    name: 'Stage 2 — The Barn',
    sub: 'Dusk. Mind the mousetraps. Reach the kitchen door.',
    skyTop: '#3b2d4d',
    skyBottom: '#7c4a2d',
    ground: '#5b3d24',
    grass: '#4a5a2e',
    dark: true,
    exit: { x: 1170, y: GROUND_Y - 118, w: 78, h: 118, label: 'KITCHEN' },
    farmer: { x: 700, speed: 148, patrolMin: 380, patrolMax: 1060, vision: 360 },
    dog: null,
    hides: [
      { x: 140, w: 110, kind: 'hay' },
      { x: 470, w: 100, kind: 'hay' },
      { x: 830, w: 90, kind: 'barrel' },
      { x: 1020, w: 100, kind: 'hay' },
    ],
    platforms: [
      { x: 260, y: 548, w: 140 },
      { x: 620, y: 566, w: 140 },
      { x: 950, y: 548, w: 120 },
    ],
    pickups: [
      corn(200, GROUND_Y - 16),
      corn(320, 548 - 16),
      corn(420, GROUND_Y - 16),
      corn(580, GROUND_Y - 16),
      corn(680, 566 - 16),
      corn(790, GROUND_Y - 16),
      corn(900, GROUND_Y - 16),
      corn(1010, 548 - 16),
      corn(1100, GROUND_Y - 16),
      golden(690, 566 - 16),
      pie(880, GROUND_Y - 16),
      gravy(150, GROUND_Y - 16),
    ],
    traps: [350, 640, 880, 1080],
    knives: null,
    pins: null,
    oven: null,
  },
  {
    id: 'kitchen',
    name: 'Stage 3 — The Kitchen',
    sub: 'Night. Dodge the knives, mind the oven. Reach the window!',
    skyTop: '#1d2340',
    skyBottom: '#4a2c4a',
    ground: '#6b4a2f',
    grass: '#3d4a2a',
    dark: true,
    exit: { x: 1180, y: GROUND_Y - 120, w: 70, h: 120, label: 'WINDOW' },
    farmer: { x: 720, speed: 188, patrolMin: 330, patrolMax: 1080, vision: 380 },
    dog: null,
    hides: [
      { x: 380, w: 90, kind: 'barrel' },
      { x: 700, w: 100, kind: 'crate' },
      { x: 980, w: 90, kind: 'crate' },
    ],
    platforms: [
      { x: 430, y: 556, w: 120 },
      { x: 820, y: 556, w: 120 },
    ],
    pickups: [
      corn(330, GROUND_Y - 16),
      corn(490, 556 - 16),
      corn(560, GROUND_Y - 16),
      corn(640, GROUND_Y - 16),
      corn(770, GROUND_Y - 16),
      corn(880, 556 - 16),
      corn(940, GROUND_Y - 16),
      corn(1060, GROUND_Y - 16),
      golden(880, 556 - 16),
      pie(720, GROUND_Y - 16),
      gravy(430, GROUND_Y - 16),
    ],
    traps: [],
    knives: { rate: 2.5, speed: 520, minX: 380, maxX: 1140 },
    pins: { rate: 4.2, speed: 300 },
    oven: { x: 120, w: 190 },
  },
];
