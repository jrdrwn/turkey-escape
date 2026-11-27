// The Last Gobble — the farmer and his dog.
// One job: the hunters' brains. The farmer patrols, gets suspicious at
// noise, chases when Pip is in his line of sight, searches after losing
// him, and grabs on touch. Biscuit the dog patrols and barks, raising
// the alarm. Both live on the ground and never leave their patrol beat.
import { DOG, FARMER, GROUND_Y } from './config.js';
import { range } from './random.js';

export const FARMER_PATROL = 'patrol';
export const FARMER_SUSPICIOUS = 'suspicious';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';

export function createFarmer(def, rng) {
  return {
    x: def.x,
    // y is the TOP of the farmer, like the player: feet on the ground.
    y: GROUND_Y - 96,
    width: 56,
    height: 96,
    dir: rng() < 0.5 ? -1 : 1,
    speed: def.speed,
    patrolMin: def.patrolMin,
    patrolMax: def.patrolMax,
    vision: def.vision,
    state: FARMER_PATROL,
    stateTime: 0,
    targetX: def.x,
    lastSeenX: def.x,
    loseSight: 0,
    walkPhase: 0,
    alertFlash: 0,
  };
}

export function createDog(def) {
  if (!def) return null;
  return {
    x: def.x,
    // y is the TOP of the dog, like the player: feet on the ground.
    y: GROUND_Y - 34,
    width: 52,
    height: 34,
    dir: 1,
    speed: def.speed,
    patrolMin: def.patrolMin,
    patrolMax: def.patrolMax,
    walkPhase: 0,
    barkCooldown: 0,
    barking: 0,
  };
}

/** True when the farmer can see Pip: close, level, in front, not hidden. */
export function farmerSeesPlayer(farmer, player, hidden) {
  if (hidden) return false;
  const dx = player.x + player.width / 2 - (farmer.x + farmer.width / 2);
  const dy = Math.abs(player.y + player.height - (farmer.y + farmer.height));
  if (Math.abs(dx) > farmer.vision || dy > FARMER.visionHeight + player.height) return false;
  if (dx * farmer.dir < -20) return false;
  return true;
}

function setState(farmer, state, targetX) {
  farmer.state = state;
  farmer.stateTime = 0;
  if (targetX !== undefined) farmer.targetX = targetX;
  if (state === FARMER_CHASE) farmer.alertFlash = 0.6;
}

function walkToward(farmer, targetX, speed, dt) {
  const centre = farmer.x + farmer.width / 2;
  const dx = targetX - centre;
  if (Math.abs(dx) < 4) return true;
  farmer.dir = dx > 0 ? 1 : -1;
  farmer.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  farmer.walkPhase += dt * speed * 0.06;
  return false;
}

export function updateFarmer(farmer, world, dt) {
  const player = world.player;
  const hidden = world.hidden;
  farmer.stateTime += dt;
  if (farmer.alertFlash > 0) farmer.alertFlash -= dt;

  const sees = farmerSeesPlayer(farmer, player, hidden);
  if (sees) {
    farmer.lastSeenX = player.x + player.width / 2;
    farmer.loseSight = 0;
    if (farmer.state !== FARMER_CHASE) {
      setState(farmer, FARMER_CHASE);
      world.events.push('spotted');
    }
  } else if (farmer.state === FARMER_CHASE) {
    farmer.loseSight += dt;
    if (farmer.loseSight > FARMER.loseSightSeconds) {
      setState(farmer, FARMER_SEARCH, farmer.lastSeenX);
    }
  }

  if (farmer.state === FARMER_CHASE) {
    const speed = FARMER.chaseSpeedBase + world.stageIndex * FARMER.chaseSpeedPerStage;
    walkToward(farmer, player.x + player.width / 2, speed, dt);
  } else if (farmer.state === FARMER_SUSPICIOUS) {
    const arrived = walkToward(farmer, farmer.targetX, farmer.speed * 1.15, dt);
    if (arrived || farmer.stateTime > 4) setState(farmer, FARMER_SEARCH, farmer.targetX);
  } else if (farmer.state === FARMER_SEARCH) {
    const sweep = farmer.targetX + Math.sin(farmer.stateTime * 1.4) * 90;
    walkToward(farmer, sweep, farmer.speed * 0.8, dt);
    if (farmer.stateTime > FARMER.searchSeconds) {
      setState(farmer, FARMER_PATROL);
      farmer.targetX = farmer.x + farmer.width / 2;
    }
  } else {
    farmer.walkPhase += dt * farmer.speed * 0.06;
    farmer.x += farmer.dir * farmer.speed * dt;
    if (farmer.x < farmer.patrolMin) {
      farmer.x = farmer.patrolMin;
      farmer.dir = 1;
    } else if (farmer.x + farmer.width > farmer.patrolMax) {
      farmer.x = farmer.patrolMax - farmer.width;
      farmer.dir = -1;
    }
  }

  // Noise above the threshold pulls a patrolling or searching farmer over.
  if (world.noise >= 50 && farmer.state !== FARMER_CHASE && farmer.state !== FARMER_SUSPICIOUS) {
    setState(farmer, FARMER_SUSPICIOUS, player.x + player.width / 2);
  }
}

export function updateDog(dog, world, dt, rng) {
  if (!dog) return;
  dog.walkPhase += dt * dog.speed * 0.08;
  dog.x += dog.dir * dog.speed * dt;
  if (dog.x < dog.patrolMin) {
    dog.x = dog.patrolMin;
    dog.dir = 1;
  } else if (dog.x + dog.width > dog.patrolMax) {
    dog.x = dog.patrolMax - dog.width;
    dog.dir = -1;
  }
  if (dog.barkCooldown > 0) dog.barkCooldown -= dt;
  if (dog.barking > 0) dog.barking -= dt;
  const player = world.player;
  const dx = player.x + player.width / 2 - (dog.x + dog.width / 2);
  const close = Math.abs(dx) < DOG.barkRange && Math.abs(player.y - dog.y) < 120 && dx * dog.dir > -20;
  if (close && !world.hidden && dog.barkCooldown <= 0) {
    dog.barking = 0.7;
    dog.barkCooldown = DOG.barkCooldown;
    world.noise = Math.min(100, world.noise + 20);
    world.events.push('bark');
    const farmer = world.farmer;
    if (farmer.state === FARMER_PATROL || farmer.state === FARMER_SEARCH) {
      setState(farmer, FARMER_SUSPICIOUS, player.x + player.width / 2);
    }
  }
  void rng;
}
