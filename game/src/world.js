// The Last Gobble — the world.
// One job: the simulation itself. It owns the player, the stage, the
// score, lives, noise, stamina and combo, steps the farmer, the dog,
// the hazards and the pickups once a tick, and reports what happened
// through world.events so the screens and the sounds can react.
import {
  GROUND_Y,
  MAX_LIVES,
  NOISE,
  PLAYER,
  STAGES,
  STEP,
} from './config.js';
import { makeRng } from './random.js';
import { createDog, createFarmer, updateDog, updateFarmer } from './farmer.js';
import { createHazards, updateHazards } from './hazards.js';
import { createPickups, updatePickups } from './pickups.js';

export const STATUS_PLAY = 'play';
export const STATUS_OVER = 'over';
export const STATUS_ESCAPED = 'escaped';

export function createWorld(seed) {
  const world = {
    seed,
    rng: makeRng(seed),
    stageIndex: 0,
    stage: STAGES[0],
    player: null,
    farmer: null,
    dog: null,
    hazards: null,
    pickups: [],
    score: 0,
    combo: 1,
    lives: MAX_LIVES,
    noise: 0,
    stamina: PLAYER.staminaMax,
    timer: 0,
    stageTime: 0,
    gravyTime: 0,
    safeTime: 0,
    gobbleCooldown: 0,
    hidden: false,
    particles: [],
    floaters: [],
    events: [],
    status: STATUS_PLAY,
    endReason: null,
    shake: 0,
    bestCombo: 1,
  };
  setupStage(world, 0);
  return world;
}

/** Jump the world to a stage (used by the deterministic screenshots). */
export function startStage(world, index) {
  setupStage(world, index);
}

export function resetWorld(world, seed) {
  world.seed = seed;
  world.rng = makeRng(seed);
  world.stageIndex = 0;
  world.score = 0;
  world.combo = 1;
  world.lives = MAX_LIVES;
  world.noise = 0;
  world.stamina = PLAYER.staminaMax;
  world.timer = 0;
  world.stageTime = 0;
  world.gravyTime = 0;
  world.safeTime = 0;
  world.gobbleCooldown = 0;
  world.particles = [];
  world.floaters = [];
  world.events = [];
  world.status = STATUS_PLAY;
  world.endReason = null;
  world.shake = 0;
  world.bestCombo = 1;
  setupStage(world, 0);
}

function setupStage(world, index, preserveTaken) {
  const stage = STAGES[index];
  world.stageIndex = index;
  world.stage = stage;
  world.stageTime = 0;
  world.player = {
    x: 60,
    y: GROUND_Y - PLAYER.height,
    vx: 0,
    vy: 0,
    width: PLAYER.width,
    height: PLAYER.height,
    dir: 1,
    crouched: false,
    onGround: true,
    stun: 0,
    waddle: 0,
    moving: false,
  };
  world.farmer = createFarmer(stage.farmer, world.rng);
  world.dog = createDog(stage.dog);
  world.hazards = createHazards(stage, world.rng);
  // A death restarts the stage but does not restock it: corn already
  // eaten stays eaten, and the pie stays eaten, so dying to farm
  // score or lives never pays.
  const taken = preserveTaken ? world.pickups.map((pickup) => pickup.taken) : null;
  world.pickups = createPickups(stage);
  if (taken) {
    world.pickups.forEach((pickup, i) => {
      if (taken[i]) pickup.taken = true;
    });
  }
  world.noise = 0;
  world.gravyTime = 0;
  world.safeTime = 2;
  world.hidden = false;
}

function burstFeathers(world, x, y) {
  for (let i = 0; i < 26; i += 1) {
    world.particles.push({
      x,
      y,
      vx: (world.rng() - 0.5) * 340,
      vy: -world.rng() * 320 - 40,
      life: 0.9 + world.rng() * 0.7,
      maxLife: 1.6,
      size: 4 + world.rng() * 7,
      color: world.rng() < 0.5 ? '#8b5a2b' : '#d9a066',
      rot: world.rng() * Math.PI * 2,
      vr: (world.rng() - 0.5) * 12,
    });
  }
}

function loseLife(world, cause) {
  if (world.safeTime > 0 || world.gravyTime > 0) return;
  world.lives -= 1;
  world.combo = 1;
  world.shake = 0.45;
  world.events.push(cause === 'farmer' ? 'caught' : cause);
  const player = world.player;
  burstFeathers(world, player.x + player.width / 2, player.y + player.height / 2);
  if (world.lives <= 0) {
    world.status = STATUS_OVER;
    world.endReason = cause;
    return;
  }
  setupStage(world, world.stageIndex, true);
}

function updatePlayer(world, input, dt) {
  const player = world.player;
  const wasGround = player.onGround;
  const wasVy = player.vy;
  if (player.stun > 0) player.stun -= dt;

  const sprinting = input.sprint && player.stun <= 0 && world.stamina > 1 && (input.left || input.right);
  const speed = sprinting ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
  let move = 0;
  if (player.stun <= 0) {
    if (input.left) move -= 1;
    if (input.right) move += 1;
  }
  // A stunned turkey stays crouched if it was crouched: a rolling pin
  // that knocks Pip down must not stand him up in front of the farmer.
  const crouched = input.down && player.onGround;
  player.crouched = crouched;
  const targetSpeed = crouched ? move * speed * 0.3 : move * speed;
  if (move !== 0) {
    player.dir = move;
    const diff = targetSpeed - player.vx;
    const step = PLAYER.accel * dt;
    player.vx += Math.max(-step, Math.min(step, diff));
  } else {
    const step = PLAYER.friction * dt;
    player.vx = Math.abs(player.vx) <= step ? 0 : player.vx - Math.sign(player.vx) * step;
  }

  if (input.jump && player.onGround && player.stun <= 0 && !crouched) {
    player.vy = -PLAYER.jumpSpeed;
    player.onGround = false;
    world.events.push('jump');
  }

  player.vy += PLAYER.gravity * dt;
  const prevFeet = player.y + player.height;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Height changes with the crouch; keep the feet planted.
  const wantHeight = crouched ? PLAYER.crouchHeight : PLAYER.height;
  if (wantHeight !== player.height) {
    player.y += player.height - wantHeight;
    player.height = wantHeight;
  }

  player.onGround = false;
  if (player.y + player.height >= GROUND_Y) {
    player.y = GROUND_Y - player.height;
    player.vy = 0;
    player.onGround = true;
  } else if (player.vy >= 0) {
    for (const platform of world.stage.platforms) {
      const feet = player.y + player.height;
      const overlapsX = player.x + player.width > platform.x + 4 && player.x < platform.x + platform.w - 4;
      if (overlapsX && prevFeet <= platform.y + 2 && feet >= platform.y) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.onGround = true;
        break;
      }
    }
  }
  if (player.x < 16) {
    player.x = 16;
    player.vx = 0;
  }
  if (player.x + player.width > 1264) {
    player.x = 1264 - player.width;
    player.vx = 0;
  }

  if (!wasGround && player.onGround && wasVy > 300) {
    world.noise = Math.min(100, world.noise + NOISE.land);
    world.events.push('land');
  }

  player.moving = Math.abs(player.vx) > 20 && player.onGround;
  if (player.moving) {
    player.waddle += dt * Math.abs(player.vx) * 0.055;
    world.noise = Math.min(100, world.noise + (sprinting ? NOISE.sprint : NOISE.walk) * dt);
    if (sprinting) world.stamina = Math.max(0, world.stamina - PLAYER.staminaDrain * dt);
  }
  if (!sprinting) world.stamina = Math.min(PLAYER.staminaMax, world.stamina + PLAYER.staminaRegen * dt);

  // Hiding: crouched inside a hay bale, a bush, a barrel or a crate.
  world.hidden = false;
  if (crouched) {
    const centre = player.x + player.width / 2;
    for (const hide of world.stage.hides) {
      if (centre > hide.x - 6 && centre < hide.x + hide.w + 6) {
        world.hidden = true;
        break;
      }
    }
  }
}

function updateGobble(world, input, dt) {
  if (world.gobbleCooldown > 0) world.gobbleCooldown -= dt;
  if (input.gobble && world.gobbleCooldown <= 0 && world.player.stun <= 0) {
    world.gobbleCooldown = 1.5;
    world.noise = 100;
    world.events.push('gobble');
    const farmer = world.farmer;
    farmer.state = 'suspicious';
    farmer.stateTime = 0;
    farmer.targetX = world.player.x + world.player.width / 2;
    world.floaters.push({
      x: world.player.x + world.player.width / 2,
      y: world.player.y - 14,
      text: 'GOBBLE!',
      life: 0.9,
    });
  }
}

export function stepWorld(world, input, dt) {
  if (world.status !== STATUS_PLAY) return;
  world.timer += dt;
  world.stageTime += dt;
  if (world.safeTime > 0) world.safeTime -= dt;
  if (world.gravyTime > 0) world.gravyTime -= dt;
  if (world.shake > 0) world.shake -= dt;
  world.noise = Math.max(0, world.noise - NOISE.decay * dt);

  updatePlayer(world, input, dt);
  updateGobble(world, input, dt);
  updateFarmer(world.farmer, world, dt);
  updateDog(world.dog, world, dt, world.rng);
  updateHazards(world.hazards, world, dt);
  world.score += updatePickups(world.pickups, world);
  world.bestCombo = Math.max(world.bestCombo, world.combo);

  // The farmer's grab.
  const farmer = world.farmer;
  const player = world.player;
  const grabDx = Math.abs(player.x + player.width / 2 - (farmer.x + farmer.width / 2));
  const grabDy = Math.abs(player.y + player.height - (farmer.y + farmer.height));
  // The farmer's grab: only when Pip is out in the open. A turkey
  // crouched in a hay bale is invisible — and ungrabbable — to him.
  // And a chase starts with a beat of "!" before the lunge lands, so
  // being spotted at point-blank range is a scare, not a sentence.
  const chaseGrace = farmer.state === 'chase' && farmer.stateTime < 0.4;
  if (grabDx < 44 && grabDy < 70 && !world.hidden && !chaseGrace && world.safeTime <= 0 && world.gravyTime <= 0) {
    loseLife(world, 'farmer');
    if (world.status !== STATUS_PLAY) return;
  }

  // Hazard hits that cost a life (fresh flags, never stale events).
  if (world.hit && world.hit.knife) loseLife(world, 'knife');
  if (world.status !== STATUS_PLAY) return;
  if (world.hit && world.hit.oven) loseLife(world, 'oven');
  if (world.status !== STATUS_PLAY) return;

  if (world.hit && world.hit.pin) {
    player.stun = 1;
    world.score = Math.max(0, world.score - 50);
    world.floaters.push({ x: player.x + 22, y: player.y - 10, text: '-50', life: 0.8 });
  }
  if (world.hit && world.hit.trap) {
    player.stun = 1.2;
    world.noise = Math.min(100, world.noise + NOISE.trap);
  }

  // Reaching the exit.
  const exit = world.stage.exit;
  const reached = player.x + player.width > exit.x + 6 && player.x < exit.x + exit.w - 6
    && player.y + player.height > exit.y && player.y < exit.y + exit.h;
  if (reached) {
    world.score += 500;
    world.events.push('stageClear');
    if (world.stageIndex >= STAGES.length - 1) {
      world.status = STATUS_ESCAPED;
      world.events.push('escaped');
    } else {
      setupStage(world, world.stageIndex + 1);
    }
    return;
  }

  // Particles and floating score text.
  for (let i = world.particles.length - 1; i >= 0; i -= 1) {
    const p = world.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * dt;
    p.rot += p.vr * dt;
    if (p.life <= 0 || p.y > GROUND_Y + 20) world.particles.splice(i, 1);
  }
  for (let i = world.floaters.length - 1; i >= 0; i -= 1) {
    const f = world.floaters[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) world.floaters.splice(i, 1);
  }
}

export { STEP };
