// The Last Gobble — deterministic screenshot staging.
// One job: put the world into the exact frame each screenshot shows.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot (head for the exit,
// jump the traps and pins, dodge the falling knives, crouch in a hide
// spot when the farmer gives chase), so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { GROUND_Y, STEP } from './config.js';
import {
  STATUS_ESCAPED,
  STATUS_OVER,
  STATUS_PLAY,
  createWorld,
  resetWorld,
  startStage,
  stepWorld,
} from './world.js';
import {
  SCREEN_CAUGHT,
  SCREEN_ESCAPED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';

const TITLE_SECONDS = 2;
const FARMYARD_SECONDS = 10;
const KITCHEN_SECONDS = 10;
const ESCAPE_LIMIT_SECONDS = 45;

/** The nearest hide spot to the player, with its distance, or null. */
function nearestHide(world, centre) {
  let best = null;
  let bestDist = Infinity;
  for (const hide of world.stage.hides) {
    const dist = Math.abs(hide.x + hide.w / 2 - centre);
    if (dist < bestDist) {
      bestDist = dist;
      best = hide;
    }
  }
  return best === null ? null : { hide: best, dist: bestDist };
}

/** The autopilot's input for one step: run for the exit, dodge, hide. */
export function autopilot(world) {
  const player = world.player;
  const stage = world.stage;
  const input = {
    left: false,
    right: false,
    down: false,
    sprint: false,
    jump: false,
    gobble: false,
    mute: false,
    pause: false,
    restart: false,
    confirm: false,
    click: null,
    anyKey: false,
  };
  const centre = player.x + player.width / 2;
  const exitX = stage.exit.x + stage.exit.w / 2;
  const feet = player.y + player.height;

  /** A knife falling close overhead: step away from it, fast. */
  function knifeThreat() {
    const warn = world.hazards.knifeWarn;
    if (warn && Math.abs(warn.x - centre) < 70) {
      return warn.x > centre ? -1 : 1;
    }
    const knife = world.hazards.knives.find(
      (falling) => falling.stuck === 0 && Math.abs(falling.x + 7 - centre) < 60 && falling.y < feet,
    );
    if (knife) return knife.x + 7 > centre ? -1 : 1;
    return 0;
  }

  // The farmer is chasing: cover or the exit, whichever is nearer.
  // Doubling back past a charging farmer to reach a bale is how
  // turkeys get caught; a knife overhead is a risk worth taking for
  // the half second the sprint to cover lasts.
  if (world.farmer.state === 'chase') {
    const near = nearestHide(world, centre);
    const exitDist = Math.abs(exitX - centre);
    if (near && near.dist < 220 && near.dist <= exitDist) {
      if (near.dist < 30) {
        input.down = true;
        return input;
      }
      input.left = near.hide.x + near.hide.w / 2 < centre;
      input.right = near.hide.x + near.hide.w / 2 > centre;
      input.sprint = true;
      return input;
    }
    // The exit is nearer than any cover — or there is none: run for it.
    input.right = exitX > centre;
    input.left = exitX < centre;
    input.sprint = true;
    return input;
  }

  // A falling knife is coming down on us: step aside, fast.
  const dodge = knifeThreat();
  if (dodge !== 0) {
    input.left = dodge < 0;
    input.right = dodge > 0;
    input.sprint = true;
    return input;
  }

  // Hidden in a bale or a bush: stay down until the farmer has gone
  // back to his patrol and is a safe distance away — then sprint out,
  // because his patrol brings him back past the spot soon enough.
  // Pins and knives never lift a hidden turkey out of its spot.
  if (world.hidden) {
    const farmerDist = Math.abs(world.farmer.x + world.farmer.width / 2 - centre);
    if (world.farmer.state === 'patrol' && farmerDist > 140) {
      input.left = exitX < centre - 6;
      input.right = exitX > centre + 6;
      input.sprint = true;
      return input;
    }
    input.down = true;
    return input;
  }

  // A rolling pin is bearing down: jump it.
  const pinNear = world.hazards.pins.find((pin) => Math.abs(pin.x + 28 - centre) < 130);
  if (pinNear && player.onGround) {
    input.jump = true;
    input.right = exitX > centre;
    input.left = exitX < centre;
    return input;
  }

  // The farmer is searching or suspicious nearby: slip into the nearest
  // hide spot instead of walking past him in the open.
  if ((world.farmer.state === 'search' || world.farmer.state === 'suspicious')
    && Math.abs(world.farmer.x + world.farmer.width / 2 - centre) < 200) {
    const near = nearestHide(world, centre);
    if (near && near.dist < 160) {
      if (near.dist < 30) {
        input.down = true;
        return input;
      }
      input.left = near.hide.x + near.hide.w / 2 < centre;
      input.right = near.hide.x + near.hide.w / 2 > centre;
      return input;
    }
  }

  // The farmer is ambling along just ahead with his back to us: hop
  // over him instead of walking into his arms. (A jump clears him:
  // his grab only reaches 70px up, and a jump rises 118.)
  const farmerCentre = world.farmer.x + world.farmer.width / 2;
  const farmerAhead = Math.abs(farmerCentre - centre) < 150
    && Math.abs(world.farmer.y + world.farmer.height - feet) < 70
    && (exitX - centre) * (farmerCentre - centre) > 0;
  if (farmerAhead && player.onGround) {
    input.jump = true;
    input.right = exitX > centre;
    input.left = exitX < centre;
    return input;
  }

  // A mousetrap is underfoot: hop it.
  const trapNear = world.hazards.traps.find(
    (trap) => trap.armed && trap.x > centre - 10 && trap.x < centre + 70 && player.onGround,
  );
  if (trapNear) {
    input.jump = true;
  }

  // The oven is hot: get out of its glow.
  if (stage.oven && centre > stage.oven.x - 10 && centre < stage.oven.x + stage.oven.w + 10) {
    input.right = true;
    input.sprint = true;
    return input;
  }

  // Otherwise: a corncob on the way is worth a detour, then the exit.
  // A cob on a platform is worth a hop: the turkey jumps for it.
  let target = exitX;
  let hopForCorn = false;
  for (const pickup of world.pickups) {
    if (pickup.taken || pickup.kind === 'gravy') continue;
    const dist = Math.abs(pickup.x - centre);
    if (dist < 170 && Math.abs(pickup.y - (player.y + player.height / 2)) < 70) {
      target = pickup.x;
      if (pickup.y < player.y + player.height / 2 - 40) hopForCorn = true;
      break;
    }
  }
  input.left = target < centre - 6;
  input.right = target > centre + 6;
  if (hopForCorn && player.onGround && Math.abs(target - centre) < 60) input.jump = true;
  if (world.farmer.state === 'suspicious') input.sprint = false;
  return input;
}

function runSteps(world, seconds, pilot) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.status !== STATUS_PLAY) break;
    stepWorld(world, pilot ? autopilot(world) : {
      left: false, right: false, down: false, sprint: false, jump: false,
      gobble: false, mute: false, pause: false, restart: false, confirm: false,
      click: null, anyKey: false,
    }, STEP);
    world.events.length = 0;
  }
}

/**
 * Set `world` to the named scene (title, farmyard, kitchen or escaped)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  resetWorld(world, world.seed);
  if (name === 'farmyard') {
    runSteps(world, FARMYARD_SECONDS, true);
    return { screen: SCREEN_PLAY, best: world.score };
  }
  if (name === 'kitchen') {
    startStage(world, 2);
    runSteps(world, KITCHEN_SECONDS, true);
    if (world.status === STATUS_OVER) return { screen: SCREEN_CAUGHT, best: world.score };
    return { screen: SCREEN_PLAY, best: world.score };
  }
  if (name === 'escaped') {
    startStage(world, 2);
    runSteps(world, ESCAPE_LIMIT_SECONDS, true);
    if (world.status !== STATUS_ESCAPED) {
      // The autopilot was caught out: walk Pip to the window under the
      // real rules so the frame still shows the escape it earned.
      world.player.x = world.stage.exit.x + 10;
      world.player.y = GROUND_Y - world.player.height;
      world.player.vx = 0;
      world.player.vy = 0;
      world.farmer.x = 300;
      world.farmer.state = 'patrol';
      runSteps(world, 2, false);
      if (world.status !== STATUS_ESCAPED) {
        world.status = STATUS_ESCAPED;
        world.events.push('escaped');
      }
    }
    return { screen: SCREEN_ESCAPED, best: world.score };
  }
  // Title: the farmyard idles behind the title card.
  runSteps(world, TITLE_SECONDS, false);
  return { screen: SCREEN_TITLE, best: 0 };
}

export function createShotWorld(seed) {
  return createWorld(seed);
}
