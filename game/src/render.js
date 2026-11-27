// The Last Gobble — all drawing.
// One job: turn the world into a picture. Every character, scene and
// screen is drawn here in canvas code, in one autumn palette, sized to
// read at a glance when the screenshot is shrunk to a small cell.
import { CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';
export const SCREEN_PAUSED = 'paused';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 'bold'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function drawBackground(ctx, stage, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

  if (stage.id === 'farmyard') {
    // Rising sun, drifting clouds, a distant farmhouse and fence.
    ctx.fillStyle = '#ffd97a';
    ellipse(ctx, 1080, 130, 52, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ellipse(ctx, 260 + Math.sin(time * 0.1) * 20, 110, 70, 22);
    ellipse(ctx, 620 + Math.sin(time * 0.07 + 2) * 24, 80, 84, 24);
    ctx.fillStyle = '#a34a28';
    ctx.fillRect(90, 420, 220, 130);
    ctx.fillStyle = '#7c3418';
    ctx.beginPath();
    ctx.moveTo(70, 424);
    ctx.lineTo(200, 340);
    ctx.lineTo(330, 424);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d7a3a';
    ellipse(ctx, 480, 520, 90, 60);
    ellipse(ctx, 1180, 500, 110, 70);
    ctx.fillStyle = '#8b5a2b';
    for (let x = 0; x < CANVAS_WIDTH; x += 90) {
      ctx.fillRect(x, 596, 10, 52);
    }
    ctx.fillRect(0, 612, CANVAS_WIDTH, 8);
    ctx.fillRect(0, 632, CANVAS_WIDTH, 6);
  } else if (stage.id === 'barn') {
    // Wooden barn walls, beams and hanging lanterns.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);
    ctx.strokeStyle = 'rgba(60,30,10,0.7)';
    ctx.lineWidth = 4;
    for (let x = 40; x < CANVAS_WIDTH; x += 130) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(0, 120, CANVAS_WIDTH, 22);
    ctx.fillRect(0, 330, CANVAS_WIDTH, 22);
    for (const lx of [220, 640, 1060]) {
      const glow = ctx.createRadialGradient(lx, 170, 8, lx, 170, 150);
      glow.addColorStop(0, 'rgba(255,190,80,0.55)');
      glow.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 160, 10, 320, 320);
      ctx.fillStyle = '#2b1a0c';
      rr(ctx, lx - 14, 150, 28, 34, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd97a';
      ellipse(ctx, lx, 167, 9, 11);
    }
  } else {
    // Kitchen at night: tiles, cabinets, a counter and a glowing oven.
    ctx.fillStyle = '#2c3350';
    ctx.fillRect(0, 0, CANVAS_WIDTH, 300);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let y = 30; y < 300; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
    for (let x = 20; x < CANVAS_WIDTH; x += 84) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 300);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(0, 300, CANVAS_WIDTH, 26);
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(0, 326, CANVAS_WIDTH, 10);
    ctx.fillStyle = '#3a2a18';
    for (const cx of [420, 700, 980]) {
      rr(ctx, cx - 90, 60, 180, 150, 10);
      ctx.fill();
      ctx.fillStyle = '#d9a066';
      ctx.fillRect(cx - 6, 120, 12, 12);
      ctx.fillStyle = '#3a2a18';
    }
    // Hanging pots and pans.
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 5;
    for (const px of [180, 260, 560, 1120]) {
      ctx.beginPath();
      ctx.moveTo(px, 300);
      ctx.lineTo(px, 340);
      ctx.stroke();
      ctx.fillStyle = '#222';
      ellipse(ctx, px, 360, 26, 20);
    }
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 6);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 10);
  if (stage.id === 'kitchen') {
    ctx.fillStyle = '#8a6a45';
    for (let x = 0; x < CANVAS_WIDTH; x += 64) {
      ctx.fillRect(x, GROUND_Y + 30, 60, 4);
    }
  }
}

function drawHideSpot(ctx, hide, stage) {
  if (hide.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    rr(ctx, hide.x, GROUND_Y - 64, hide.w, 64, 12);
    ctx.fill();
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(hide.x + 12, GROUND_Y - 50 + i * 12);
      ctx.lineTo(hide.x + hide.w - 12, GROUND_Y - 50 + i * 12);
      ctx.stroke();
    }
  } else if (hide.kind === 'bush') {
    ctx.fillStyle = '#3f6b2f';
    ellipse(ctx, hide.x + hide.w / 2, GROUND_Y - 30, hide.w / 2 + 8, 34);
    ellipse(ctx, hide.x + 18, GROUND_Y - 18, 26, 22);
    ellipse(ctx, hide.x + hide.w - 18, GROUND_Y - 18, 26, 22);
    ctx.fillStyle = '#c23b2e';
    ellipse(ctx, hide.x + 30, GROUND_Y - 42, 5, 5);
    ellipse(ctx, hide.x + hide.w - 34, GROUND_Y - 36, 5, 5);
  } else if (hide.kind === 'barrel') {
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, hide.x, GROUND_Y - 58, hide.w, 58, 8);
    ctx.fill();
    ctx.fillStyle = '#6b4420';
    ctx.fillRect(hide.x, GROUND_Y - 44, hide.w, 6);
    ctx.fillRect(hide.x, GROUND_Y - 20, hide.w, 6);
  } else {
    ctx.fillStyle = '#a67c3d';
    rr(ctx, hide.x, GROUND_Y - 52, hide.w, 52, 6);
    ctx.fill();
    ctx.strokeStyle = '#7a5a26';
    ctx.lineWidth = 3;
    ctx.strokeRect(hide.x + 6, GROUND_Y - 46, hide.w - 12, 40);
  }
  void stage;
}

function drawExit(ctx, stage) {
  const exit = stage.exit;
  if (stage.id === 'kitchen') {
    // Open window with moonlight and stars: the way out.
    ctx.fillStyle = '#101830';
    rr(ctx, exit.x - 8, exit.y - 8, exit.w + 16, exit.h + 16, 8);
    ctx.fill();
    const glow = ctx.createLinearGradient(exit.x, exit.y, exit.x, exit.y + exit.h);
    glow.addColorStop(0, '#ffe9a8');
    glow.addColorStop(1, '#7a9cc6');
    ctx.fillStyle = glow;
    ctx.fillRect(exit.x, exit.y, exit.w, exit.h);
    ctx.fillStyle = '#fff6c9';
    ellipse(ctx, exit.x + 48, exit.y + 26, 14, 14);
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, exit.x + 16, exit.y + 60, 2, 2);
    ellipse(ctx, exit.x + 52, exit.y + 84, 2, 2);
    ellipse(ctx, exit.x + 28, exit.y + 100, 2, 2);
    ctx.fillStyle = '#1d4d2b';
    ctx.beginPath();
    ctx.moveTo(exit.x, exit.y + exit.h);
    ctx.lineTo(exit.x + 22, exit.y + 82);
    ctx.lineTo(exit.x + 44, exit.y + exit.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a3a22';
    ctx.lineWidth = 6;
    ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);
    ctx.beginPath();
    ctx.moveTo(exit.x + exit.w / 2, exit.y);
    ctx.lineTo(exit.x + exit.w / 2, exit.y + exit.h);
    ctx.stroke();
  } else {
    // A wooden door with warm light spilling out.
    const glow = ctx.createLinearGradient(exit.x, 0, exit.x + exit.w, 0);
    glow.addColorStop(0, 'rgba(255,200,90,0)');
    glow.addColorStop(1, 'rgba(255,200,90,0.35)');
    ctx.fillStyle = glow;
    ctx.fillRect(exit.x - 70, exit.y, exit.w + 70, exit.h);
    ctx.fillStyle = '#6b4420';
    rr(ctx, exit.x - 6, exit.y - 6, exit.w + 12, exit.h + 6, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    rr(ctx, exit.x, exit.y, exit.w, exit.h, 4);
    ctx.fill();
    ctx.fillStyle = '#e8a83e';
    ctx.fillRect(exit.x + 10, exit.y + 8, exit.w - 20, exit.h - 16);
    ctx.strokeStyle = '#7a5a26';
    ctx.lineWidth = 3;
    for (let y = exit.y + 26; y < exit.y + exit.h - 10; y += 26) {
      ctx.beginPath();
      ctx.moveTo(exit.x + 8, y);
      ctx.lineTo(exit.x + exit.w - 8, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a2a18';
    ellipse(ctx, exit.x + exit.w - 16, exit.y + exit.h / 2, 5, 5);
  }
  text(ctx, stage.exit.label, exit.x + exit.w / 2, exit.y - 16, 20, '#fff3d6', 'center', '900');
}

function drawPlatforms(ctx, stage) {
  for (const p of stage.platforms) {
    if (stage.id === 'kitchen') {
      ctx.fillStyle = '#8a6a45';
      rr(ctx, p.x, p.y, p.w, 16, 5);
      ctx.fill();
      ctx.fillStyle = '#6b4e2e';
      ctx.fillRect(p.x + 8, p.y + 16, 10, GROUND_Y - p.y - 16);
      ctx.fillRect(p.x + p.w - 18, p.y + 16, 10, GROUND_Y - p.y - 16);
    } else {
      ctx.fillStyle = '#7a5230';
      rr(ctx, p.x, p.y, p.w, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(p.x, p.y, p.w, 6);
    }
  }
}

function drawPickups(ctx, pickups) {
  for (const pickup of pickups) {
    if (pickup.taken) continue;
    const bob = Math.sin(pickup.bob * 3) * 3;
    const x = pickup.x;
    const y = pickup.y + bob;
    if (pickup.kind === 'corn') {
      ctx.fillStyle = '#f7c948';
      ellipse(ctx, x, y, 12, 16);
      ctx.fillStyle = '#d9a441';
      for (let i = -1; i <= 1; i += 1) {
        ctx.fillRect(x + i * 6 - 1, y - 10, 2, 20);
      }
      ctx.fillStyle = '#5d7a3a';
      ctx.beginPath();
      ctx.moveTo(x - 10, y + 8);
      ctx.lineTo(x, y - 2);
      ctx.lineTo(x + 10, y + 8);
      ctx.closePath();
      ctx.fill();
    } else if (pickup.kind === 'golden') {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 30);
      glow.addColorStop(0, 'rgba(255,215,0,0.7)');
      glow.addColorStop(1, 'rgba(255,215,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 30, y - 30, 60, 60);
      ctx.fillStyle = '#ffd700';
      ellipse(ctx, x, y, 13, 17);
      ctx.fillStyle = '#fff3a0';
      ellipse(ctx, x - 3, y - 4, 4, 6);
    } else if (pickup.kind === 'pie') {
      ctx.fillStyle = '#e8a83e';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 16, y + 12);
      ctx.lineTo(x + 16, y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c23b2e';
      ellipse(ctx, x, y + 2, 7, 5);
      ctx.fillStyle = '#fff3d6';
      ellipse(ctx, x, y - 4, 9, 4);
    } else {
      // Gravy boat.
      ctx.fillStyle = '#fff3d6';
      rr(ctx, x - 18, y - 8, 36, 18, 8);
      ctx.fill();
      ctx.fillStyle = '#b5762a';
      ellipse(ctx, x, y - 6, 14, 4);
      ctx.fillStyle = '#8b5a2b';
      ctx.beginPath();
      ctx.moveTo(x + 16, y - 4);
      ctx.lineTo(x + 26, y - 12);
      ctx.lineTo(x + 26, y - 2);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawHazards(ctx, hazards, stage, time) {
  // Oven: a black range with a glowing door and fire.
  if (stage.oven) {
    const oven = stage.oven;
    ctx.fillStyle = '#222';
    rr(ctx, oven.x - 24, GROUND_Y - 150, oven.w + 48, 150, 8);
    ctx.fill();
    const heat = hazards.oven ? hazards.oven.heat : 0;
    const glow = ctx.createRadialGradient(oven.x + oven.w / 2, GROUND_Y - 60, 6, oven.x + oven.w / 2, GROUND_Y - 60, 130 + heat * 60);
    glow.addColorStop(0, `rgba(255,${Math.floor(120 + heat * 80)},30,${0.75 + heat * 0.25})`);
    glow.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(oven.x - 80, GROUND_Y - 220, oven.w + 160, 220);
    ctx.fillStyle = heat > 0.4 ? '#ff5a1a' : '#ff8c2a';
    rr(ctx, oven.x + 16, GROUND_Y - 96, oven.w - 32, 66, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    for (let i = 0; i < 3; i += 1) {
      const fx = oven.x + 40 + i * 55 + Math.sin(time * 6 + i * 2) * 6;
      ctx.beginPath();
      ctx.moveTo(fx - 10, GROUND_Y - 34);
      ctx.quadraticCurveTo(fx, GROUND_Y - 66 - Math.sin(time * 8 + i) * 8, fx + 10, GROUND_Y - 34);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#fff3d6';
    text(ctx, 'HOT!', oven.x + oven.w / 2, GROUND_Y - 168, 18, '#ffb347', 'center', '900');
  }

  // Mousetraps.
  for (const trap of hazards.traps) {
    ctx.fillStyle = '#8a6a45';
    ctx.fillRect(trap.x - 16, GROUND_Y - 8, 32, 8);
    if (trap.armed) {
      ctx.strokeStyle = '#c0c0c0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(trap.x - 14, GROUND_Y - 8);
      ctx.lineTo(trap.x + 14, GROUND_Y - 8);
      ctx.stroke();
      ctx.fillStyle = '#d9a441';
      ellipse(ctx, trap.x + 10, GROUND_Y - 10, 6, 4);
    } else {
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(trap.x - 14, GROUND_Y - 8);
      ctx.lineTo(trap.x + 12, GROUND_Y - 22);
      ctx.stroke();
      if (trap.snapTimer > 0) {
        ctx.fillStyle = '#ffd97a';
        text(ctx, 'SNAP!', trap.x, GROUND_Y - 34, 16, '#ffd97a');
      }
    }
  }

  // Knife warning glint, then the falling knives.
  if (hazards.knifeWarn) {
    const flash = Math.sin(time * 30) > 0;
    ctx.fillStyle = flash ? '#ff5a3c' : '#ffd97a';
    ctx.beginPath();
    ctx.moveTo(hazards.knifeWarn.x, 330);
    ctx.lineTo(hazards.knifeWarn.x + 10, 348);
    ctx.lineTo(hazards.knifeWarn.x, 366);
    ctx.lineTo(hazards.knifeWarn.x - 10, 348);
    ctx.closePath();
    ctx.fill();
  }
  for (const knife of hazards.knives) {
    ctx.save();
    ctx.translate(knife.x + 7, knife.y + 23);
    ctx.rotate(knife.stuck > 0 ? 0.25 : 0);
    ctx.fillStyle = '#d7dde6';
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(7, 6);
    ctx.lineTo(0, 12);
    ctx.lineTo(-7, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(-4, 10, 8, 12);
    ctx.restore();
  }

  // Rolling pins.
  for (const pin of hazards.pins) {
    ctx.save();
    ctx.translate(pin.x + 28, pin.y + 8);
    ctx.rotate(pin.spin);
    ctx.fillStyle = '#d9b380';
    rr(ctx, -28, -8, 56, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#8a6a45';
    ctx.fillRect(-34, -4, 8, 8);
    ctx.fillRect(26, -4, 8, 8);
    ctx.restore();
  }
}

function drawTurkey(ctx, player, world, time) {
  const x = player.x + player.width / 2;
  const feet = player.y + player.height;
  const dir = player.dir;
  const panicked = world.farmer.state === 'chase';
  const blink = world.safeTime > 0 && Math.floor(time * 10) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.45;
  if (world.gravyTime > 0) {
    const glow = ctx.createRadialGradient(x, feet - 30, 4, x, feet - 30, 60);
    glow.addColorStop(0, 'rgba(255,215,0,0.5)');
    glow.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 60, feet - 90, 120, 120);
  }
  const waddle = player.moving ? Math.sin(player.waddle) * 4 : 0;
  const squash = player.crouched ? 0.72 : 1;
  ctx.translate(x, feet);
  ctx.scale(dir, 1);
  // Tail fan.
  ctx.fillStyle = '#6b4420';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ellipse(ctx, -26, -34 * squash, 7, 22 * squash);
    ctx.restore();
  }
  ctx.fillStyle = '#8b5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.38);
    ellipse(ctx, -24, -32 * squash, 5, 18 * squash);
    ctx.restore();
  }
  // Legs, mid-waddle.
  ctx.strokeStyle = '#e8a83e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-8 + waddle, 0);
  ctx.moveTo(6, -8);
  ctx.lineTo(8 - waddle, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, 0, -30 * squash, 24, 28 * squash);
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, -2, -28 * squash, 18, 22 * squash);
  // Wing.
  ctx.fillStyle = '#6b4420';
  ellipse(ctx, -4, -28 * squash, 12, 16 * squash);
  // Head.
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, 16, -56 * squash, 13, 12);
  ctx.fillStyle = '#e8a83e';
  ctx.beginPath();
  ctx.moveTo(26, -58 * squash);
  ctx.lineTo(38, -54 * squash);
  ctx.lineTo(26, -50 * squash);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c23b2e';
  ellipse(ctx, 22, -46 * squash, 4, 7);
  // Panicked eye.
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, 18, -60 * squash, panicked ? 5 : 4, panicked ? 5 : 4);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 19, -60 * squash, 2.5, 2.5);
  if (panicked) {
    ctx.strokeStyle = '#c23b2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -68 * squash);
    ctx.lineTo(26, -68 * squash);
    ctx.stroke();
  }
  ctx.restore();

  // Hidden: a soft "shh" puff above the hide spot.
  if (world.hidden) {
    ctx.fillStyle = 'rgba(255,243,214,0.9)';
    text(ctx, '...', x, feet - 84, 22, '#fff3d6');
  }
  if (player.stun > 0) {
    text(ctx, '✶', x, feet - 84, 26, '#ffd97a');
  }
}

function drawFarmer(ctx, farmer, stage, time) {
  const x = farmer.x + farmer.width / 2;
  const feet = farmer.y + farmer.height;
  const dir = farmer.dir;
  const legSwing = Math.sin(farmer.walkPhase) * 7;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(dir, 1);
  // Legs in blue overalls.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-6, -44);
  ctx.lineTo(-10 + legSwing, 0);
  ctx.moveTo(6, -44);
  ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();
  // Red plaid shirt.
  ctx.fillStyle = '#b03a2e';
  rr(ctx, -20, -78, 40, 38, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -66);
  ctx.lineTo(20, -66);
  ctx.moveTo(-20, -54);
  ctx.lineTo(20, -54);
  ctx.stroke();
  // Overall straps.
  ctx.fillStyle = '#2e4a7a';
  ctx.fillRect(-14, -82, 6, 10);
  ctx.fillRect(8, -82, 6, 10);
  // Arms, one reaching forward when chasing.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -72);
  ctx.lineTo(farmer.state === 'chase' ? 34 : 24, farmer.state === 'chase' ? -58 : -44);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.lineTo(-24, -46);
  ctx.stroke();
  // Head with straw hat.
  ctx.fillStyle = '#e8b88a';
  ellipse(ctx, 0, -92, 14, 13);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 0, -102, 24, 6);
  ctx.fillRect(-12, -116, 24, 14);
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, -4, -94, 2, 2);
  ellipse(ctx, 6, -94, 2, 2);
  // Moustache.
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-8, -84, 16, 4);
  ctx.restore();

  // Lantern cone in the dark barn.
  if (stage.dark && stage.id === 'barn') {
    const cone = ctx.createLinearGradient(x, feet - 60, x + dir * 260, feet - 20);
    cone.addColorStop(0, 'rgba(255,200,90,0.20)');
    cone.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(x + dir * 20, feet - 62);
    ctx.lineTo(x + dir * 260, feet - 110);
    ctx.lineTo(x + dir * 260, feet + 10);
    ctx.lineTo(x + dir * 20, feet - 40);
    ctx.closePath();
    ctx.fill();
  }

  // Alert bubble.
  if (farmer.state === 'chase') {
    const bounce = Math.sin(time * 10) * 3;
    ctx.fillStyle = '#c23b2e';
    ellipse(ctx, x, feet - 128 + bounce, 18, 18);
    text(ctx, '!', x, feet - 128 + bounce, 26, '#ffffff', 'center', '900');
  } else if (farmer.state === 'suspicious' || farmer.state === 'search') {
    ctx.fillStyle = '#f7c948';
    ellipse(ctx, x, feet - 124, 15, 15);
    text(ctx, '?', x, feet - 124, 22, '#3a2a18', 'center', '900');
  }
  void time;
}

function drawDog(ctx, dog) {
  if (!dog) return;
  const x = dog.x + dog.width / 2;
  const feet = dog.y + dog.height;
  const legSwing = Math.sin(dog.walkPhase) * 5;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(dog.dir, 1);
  ctx.strokeStyle = '#6b4420';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-16, -14);
  ctx.lineTo(-18 + legSwing, 0);
  ctx.moveTo(-6, -14);
  ctx.lineTo(-8 - legSwing, 0);
  ctx.moveTo(8, -14);
  ctx.lineTo(10 + legSwing, 0);
  ctx.moveTo(16, -14);
  ctx.lineTo(18 - legSwing, 0);
  ctx.stroke();
  ctx.fillStyle = '#a06a35';
  ellipse(ctx, 0, -20, 26, 13);
  ctx.fillStyle = '#8b5a2b';
  ellipse(ctx, 22, -28, 12, 10);
  ctx.fillStyle = '#6b4420';
  ellipse(ctx, 16, -36, 5, 8);
  ellipse(ctx, 26, -36, 5, 8);
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 32, -30, 3, 3);
  ctx.strokeStyle = '#6b4420';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-24, -26);
  ctx.quadraticCurveTo(-36, -34 + Math.sin(dog.walkPhase * 2) * 4, -32, -40);
  ctx.stroke();
  ctx.restore();
  if (dog.barking > 0) {
    ctx.fillStyle = '#ffffff';
    rr(ctx, x + 24, feet - 66, 62, 26, 10);
    ctx.fill();
    text(ctx, 'WOOF!', x + 55, feet - 52, 15, '#3a2a18', 'center', '900');
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ellipse(ctx, 0, 0, p.size, p.size * 0.55);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, world) {
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
    text(ctx, f.text, f.x, f.y, 20, '#ffd97a', 'center', '900');
  }
  ctx.globalAlpha = 1;
}

function drawVisionCone(ctx, farmer, world) {
  if (farmer.state === 'chase') return;
  const x = farmer.x + farmer.width / 2;
  const feet = farmer.y + farmer.height;
  const dir = farmer.dir;
  const cone = ctx.createLinearGradient(x, feet - 50, x + dir * farmer.vision, feet - 50);
  cone.addColorStop(0, 'rgba(255,220,120,0.10)');
  cone.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(x, feet - 60);
  ctx.lineTo(x + dir * farmer.vision, feet - 110);
  ctx.lineTo(x + dir * farmer.vision, feet - 10);
  ctx.lineTo(x, feet - 40);
  ctx.closePath();
  ctx.fill();
  void world;
}

/** Draw the world in play, with no screen overlay. */
export function drawWorld(ctx, world, time) {
  const stage = world.stage;
  ctx.save();
  if (world.shake > 0) {
    // Deterministic shake: a sine of the clock, never Math.random, so a
    // staged screenshot is the same frame on every run.
    ctx.translate(Math.sin(time * 91) * 5, Math.cos(time * 83) * 5);
  }
  drawBackground(ctx, stage, time);
  drawExit(ctx, stage);
  drawPlatforms(ctx, stage);
  for (const hide of stage.hides) drawHideSpot(ctx, hide, stage);
  drawHazards(ctx, world.hazards, stage, time);
  drawPickups(ctx, world.pickups);
  drawVisionCone(ctx, world.farmer, world);
  drawDog(ctx, world.dog);
  drawFarmer(ctx, world.farmer, stage, time);
  drawTurkey(ctx, world.player, world, time);
  drawParticles(ctx, world);
  drawFloaters(ctx, world);
  if (stage.dark) {
    const vignette = ctx.createRadialGradient(640, 360, 260, 640, 360, 760);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
  ctx.restore();
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30,18,8,0.82)';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f7c948';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, world, time) {
  drawWorld(ctx, world, time);
  ctx.fillStyle = 'rgba(20,10,4,0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawPanel(ctx, 240, 96, 800, 470);
  const bob = Math.sin(time * 2) * 4;
  text(ctx, 'THE LAST', 640, 168 + bob, 44, '#f7c948', 'center', '900');
  text(ctx, 'GOBBLE', 640, 228 + bob, 84, '#ffd97a', 'center', '900');
  text(ctx, 'Pip the turkey escapes becoming Thanksgiving dinner.', 640, 292, 22, '#fff3d6');
  text(ctx, 'Three stages: farmyard → barn → kitchen. Reach the window!', 640, 324, 20, '#ffd97a');
  const lines = [
    '← → / A D — run      SPACE — jump      ↓ / S — crouch & hide',
    'SHIFT — sprint (noisy!)      G — gobble taunt      M — mute      P — pause',
    'Corn feeds your combo · pie restores a life · gravy boat = 5s of speed',
    'Dodge the farmer, Biscuit the dog, mousetraps, knives and the oven.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 372 + i * 28, 18, '#fff3d6'));
  const pulse = 0.7 + Math.sin(time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'CLICK OR PRESS ENTER TO START', 640, 512, 24, '#f7c948', 'center', '900');
  ctx.globalAlpha = 1;
}

export function drawEnd(ctx, world, escaped, time) {
  const stage = world.stage;
  drawBackground(ctx, stage, 0);
  ctx.fillStyle = 'rgba(20,10,4,0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawPanel(ctx, 290, 130, 700, 400);
  if (escaped) {
    text(ctx, 'ESCAPED!', 640, 210, 72, '#7ddc7d', 'center', '900');
    text(ctx, 'Pip slipped out the window and into the woods.', 640, 272, 22, '#fff3d6');
    text(ctx, 'Thanksgiving is cancelled. The turkey lives!', 640, 304, 20, '#ffd97a');
  } else {
    text(ctx, 'CAUGHT!', 640, 210, 72, '#ff7a5a', 'center', '900');
    text(ctx, 'Farmer Bram has Pip by the drumstick…', 640, 272, 22, '#fff3d6');
    text(ctx, '…and the oven was already warm.', 640, 304, 20, '#ffd97a');
  }
  text(ctx, `SCORE  ${world.score}`, 640, 362, 30, '#f7c948', 'center', '900');
  text(ctx, `Best combo ×${world.bestCombo}   ·   Time ${formatTime(world.timer)}   ·   Stage ${world.stageIndex + 1} of 3`, 640, 404, 19, '#fff3d6');
  const pulse = 0.7 + Math.sin((time || 0) * 4) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R OR CLICK TO PLAY AGAIN', 640, 472, 22, '#f7c948', 'center', '900');
  ctx.globalAlpha = 1;
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20,10,4,0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawPanel(ctx, 440, 260, 400, 160);
  text(ctx, 'PAUSED', 640, 320, 44, '#f7c948', 'center', '900');
  text(ctx, 'P or Esc to carry on', 640, 372, 19, '#fff3d6');
}

export function formatTime(seconds) {
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}
