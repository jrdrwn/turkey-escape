// The Last Gobble — pickups.
// One job: the things Pip collects. Corn feeds the combo multiplier,
// golden corn is worth five hundred, a pumpkin pie slice restores a
// life, and a gravy boat starts the gravy slide: five seconds of speed
// and invulnerability. Collection is an overlap test, done here.
import { COMBO_MAX, GRAVY_SECONDS, MAX_LIVES } from './config.js';

export function createPickups(def) {
  return def.pickups.map((pickup) => ({
    kind: pickup.kind,
    x: pickup.x,
    y: pickup.y,
    taken: false,
    // Stagger the bob by position so the cobs don't all rise and fall
    // in step; derived from x, so it stays deterministic per seed.
    bob: pickup.x * 0.013,
  }));
}

/** Collect any pickup Pip overlaps; returns the points gained this step. */
export function updatePickups(pickups, world) {
  const player = world.player;
  let gained = 0;
  for (const pickup of pickups) {
    if (pickup.taken) continue;
    pickup.bob += 1 / 60;
    const dx = pickup.x - (player.x + player.width / 2);
    const dy = pickup.y - (player.y + player.height / 2);
    if (Math.abs(dx) < 34 && Math.abs(dy) < 46) {
      pickup.taken = true;
      if (pickup.kind === 'corn') {
        world.combo = Math.min(COMBO_MAX, world.combo + 1);
        gained += 100 * world.combo;
        world.events.push('corn');
      } else if (pickup.kind === 'golden') {
        world.combo = Math.min(COMBO_MAX, world.combo + 1);
        gained += 500 * world.combo;
        world.events.push('golden');
      } else if (pickup.kind === 'pie') {
        world.lives = Math.min(MAX_LIVES, world.lives + 1);
        gained += 250;
        world.events.push('pie');
      } else if (pickup.kind === 'gravy') {
        world.gravyTime = GRAVY_SECONDS;
        gained += 150;
        world.events.push('gravy');
      }
      world.floaters.push({
        x: pickup.x,
        y: pickup.y - 20,
        text: pickup.kind === 'corn' ? `+${100 * world.combo}` : pickup.kind === 'golden' ? `+${500 * world.combo}` : pickup.kind === 'pie' ? '+1 LIFE' : 'GRAVY SLIDE!',
        life: 1,
      });
    }
  }
  return gained;
}
