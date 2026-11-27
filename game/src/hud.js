// The Last Gobble — the heads-up display.
// One job: the strip across the top of the screen. Score, progress to
// the exit, lives as feathers, stamina, noise, stage name and timer,
// plus the small banners (stage name on entry, gravy slide, spotted).
import { CANVAS_WIDTH, COMBO_MAX, GRAVY_SECONDS, PLAYER } from './config.js';
import { formatTime } from './render.js';

function bar(ctx, x, y, w, h, fraction, fill, empty) {
  ctx.fillStyle = empty;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, fraction)) * w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function feather(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawHUD(ctx, world) {
  // Top strip.
  ctx.fillStyle = 'rgba(30,18,8,0.88)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 64);
  ctx.fillStyle = '#f7c948';
  ctx.fillRect(0, 64, CANVAS_WIDTH, 3);

  ctx.font = '900 26px Trebuchet MS, Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(`SCORE ${world.score}`, 20, 26);
  if (world.combo > 1) {
    ctx.fillStyle = '#ff9d5c';
    ctx.font = '900 18px Trebuchet MS, Verdana, sans-serif';
    ctx.fillText(`COMBO ×${world.combo}`, 20, 50);
  }

  // Lives as feathers.
  for (let i = 0; i < 3; i += 1) {
    feather(ctx, 330 + i * 30, 26, 11, i < world.lives ? '#d9a066' : 'rgba(255,255,255,0.18)');
  }
  ctx.font = '700 15px Trebuchet MS, Verdana, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('LIVES', 330, 50);

  // Progress to the exit.
  const exitX = world.stage.exit.x;
  const progress = Math.max(0, Math.min(1, (world.player.x - 60) / (exitX - 60)));
  ctx.fillStyle = '#fff3d6';
  ctx.font = '700 15px Trebuchet MS, Verdana, sans-serif';
  ctx.fillText('TO THE EXIT', 470, 16);
  bar(ctx, 470, 26, 220, 12, progress, '#7ddc7d', 'rgba(255,255,255,0.2)');
  ctx.fillStyle = '#ffd97a';
  ctx.font = '900 16px Trebuchet MS, Verdana, sans-serif';
  ctx.fillText('▸', 470 + progress * 220 - 4, 32);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '700 15px Trebuchet MS, Verdana, sans-serif';
  ctx.fillText(world.stage.exit.label, 470, 52);

  // Stamina.
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('SPRINT', 730, 16);
  bar(ctx, 730, 26, 130, 12, world.stamina / PLAYER.staminaMax, '#5cb8ff', 'rgba(255,255,255,0.2)');
  if (world.gravyTime > 0) {
    // The gravy slide counts down in gold under the stamina bar.
    bar(ctx, 730, 42, 130, 6, world.gravyTime / GRAVY_SECONDS, '#ffd700', 'rgba(255,255,255,0.15)');
  }
  ctx.fillText(world.gravyTime > 0 ? 'GRAVY SLIDE!' : 'SHIFT', 730, 52);

  // Noise.
  const noiseColor = world.noise >= 50 ? '#ff7a5a' : world.noise >= 25 ? '#f7c948' : '#7ddc7d';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('NOISE', 900, 16);
  bar(ctx, 900, 26, 130, 12, world.noise / 100, noiseColor, 'rgba(255,255,255,0.2)');
  ctx.fillText(world.noise >= 50 ? 'HE HEARS YOU' : 'quiet…', 900, 52);

  // Stage name and timer, right aligned.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd97a';
  ctx.font = '900 18px Trebuchet MS, Verdana, sans-serif';
  ctx.fillText(world.stage.name, CANVAS_WIDTH - 20, 24);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '700 17px Trebuchet MS, Verdana, sans-serif';
  ctx.fillText(formatTime(world.timer), CANVAS_WIDTH - 20, 50);
  ctx.textAlign = 'left';

  // Stage banner in the first seconds of a stage.
  if (world.stageTime < 2.4 && world.status === 'play') {
    const alpha = world.stageTime < 1.8 ? 1 : 1 - (world.stageTime - 1.8) / 0.6;
    ctx.globalAlpha = alpha;
    ctx.font = '900 44px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd97a';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 6;
    ctx.strokeText(world.stage.name, CANVAS_WIDTH / 2, 190);
    ctx.fillText(world.stage.name, CANVAS_WIDTH / 2, 190);
    ctx.font = '700 22px Trebuchet MS, Verdana, sans-serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(world.stage.sub, CANVAS_WIDTH / 2, 232);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }

  // Spotted flash.
  if (world.farmer.state === 'chase') {
    ctx.globalAlpha = 0.85;
    ctx.font = '900 30px Trebuchet MS, Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5a3c';
    ctx.fillText('SPOTTED! RUN!', CANVAS_WIDTH / 2, 110);
    ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  }
  void COMBO_MAX;
}
