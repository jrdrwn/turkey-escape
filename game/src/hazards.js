// The Last Gobble — hazards.
// One job: everything that can hurt or slow Pip besides the farmer:
// falling carving knives, rolling pins, mousetraps and the oven's hot
// zone. Each hazard is spawned, moved and resolved here; the world asks
// this module once a step and reads the events it raises.
import { GROUND_Y } from './config.js';
import { range } from './random.js';

export function createHazards(def, rng) {
  const hazards = {
    knives: [],
    pins: [],
    traps: (def.traps || []).map((x) => ({ x, y: GROUND_Y, armed: true, snapTimer: 0 })),
    oven: def.oven ? { x: def.oven.x, w: def.oven.w, heat: 0 } : null,
    knifeTimer: def.knives ? range(rng, 0.8, 1.6) : 0,
    knifeWarn: null,
    pinTimer: def.pins ? range(rng, 2, 3) : 0,
    pinSide: 1,
  };
  return hazards;
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function updateHazards(hazards, world, dt) {
  const def = world.stage;
  const player = world.player;
  const playerBox = { x: player.x, y: player.y, w: player.width, h: player.height };
  const gravySafe = world.gravyTime > 0;
  // Fresh hit flags each step; the world reads these for life loss, while
  // world.events still carries the same hits for sounds and particles.
  world.hit = { knife: false, oven: false, pin: false, trap: false };

  // Falling carving knives: a glint warns where the next one drops.
  if (def.knives) {
    hazards.knifeTimer -= dt;
    if (hazards.knifeWarn) {
      hazards.knifeWarn.time -= dt;
      if (hazards.knifeWarn.time <= 0) {
        hazards.knives.push({
          x: hazards.knifeWarn.x,
          y: -30,
          vy: def.knives.speed,
          width: 14,
          height: 46,
          stuck: 0,
        });
        hazards.knifeWarn = null;
      }
    } else if (hazards.knifeTimer <= 0) {
      hazards.knifeWarn = {
        x: range(world.rng, def.knives.minX, def.knives.maxX),
        time: 0.45,
      };
      hazards.knifeTimer = def.knives.rate * range(world.rng, 0.85, 1.2);
    }
    for (let i = hazards.knives.length - 1; i >= 0; i -= 1) {
      const knife = hazards.knives[i];
      if (knife.stuck > 0) {
        knife.stuck -= dt;
        if (knife.stuck <= 0) hazards.knives.splice(i, 1);
        continue;
      }
      knife.y += knife.vy * dt;
      if (knife.y + knife.height >= GROUND_Y) {
        knife.y = GROUND_Y - knife.height;
        knife.stuck = 0.9;
        world.events.push('knifeLand');
      }
      if (!gravySafe && knife.stuck === 0 && overlaps(playerBox, { x: knife.x, y: knife.y, w: knife.width, h: knife.height })) {
        hazards.knives.splice(i, 1);
        world.hit.knife = true;
        world.events.push('knifeHit');
      }
    }
  }

  // Rolling pins roll across the kitchen floor from either side.
  if (def.pins) {
    hazards.pinTimer -= dt;
    if (hazards.pinTimer <= 0) {
      hazards.pinSide = -hazards.pinSide;
      const fromLeft = hazards.pinSide > 0;
      hazards.pins.push({
        x: fromLeft ? -50 : 1280,
        y: GROUND_Y - 16,
        vx: (fromLeft ? 1 : -1) * def.pins.speed * range(world.rng, 0.9, 1.15),
        width: 56,
        height: 16,
        spin: 0,
      });
      hazards.pinTimer = def.pins.rate * range(world.rng, 0.85, 1.2);
    }
    for (let i = hazards.pins.length - 1; i >= 0; i -= 1) {
      const pin = hazards.pins[i];
      pin.x += pin.vx * dt;
      pin.spin += dt * 9 * Math.sign(pin.vx);
      if (pin.x < -80 || pin.x > 1360) {
        hazards.pins.splice(i, 1);
        continue;
      }
      if (player.stun <= 0 && overlaps(playerBox, { x: pin.x, y: pin.y, w: pin.width, h: pin.height })) {
        hazards.pins.splice(i, 1);
        world.hit.pin = true;
        world.events.push('pinHit');
      }
    }
  }

  // Mousetraps: snap when Pip steps on one, stunning him and making noise.
  for (const trap of hazards.traps) {
    if (trap.snapTimer > 0) trap.snapTimer -= dt;
    if (!trap.armed) continue;
    const onGround = player.y + player.height >= GROUND_Y - 2;
    if (onGround && Math.abs(player.x + player.width / 2 - trap.x) < 26) {
      trap.armed = false;
      trap.snapTimer = 0.6;
      world.hit.trap = true;
      world.events.push('trapSnap');
    }
  }

  // The oven glows hot: standing in it builds heat until it burns.
  if (hazards.oven) {
    const oven = hazards.oven;
    const inside = player.x + player.width > oven.x && player.x < oven.x + oven.w && player.y + player.height >= GROUND_Y - 2;
    if (inside && !gravySafe) {
      oven.heat += dt / 1.1;
      if (oven.heat >= 1) {
        oven.heat = 0;
        world.hit.oven = true;
        world.events.push('ovenBurn');
      }
    } else {
      oven.heat = Math.max(0, oven.heat - dt * 1.5);
    }
  }
}
