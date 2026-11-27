// The Last Gobble — boot and game loop.
// One job: own the screens (title / play / caught / escaped / paused),
// run the fixed-step loop, hand world events to the sounds, and stage
// the deterministic ?shot= scenes for the screenshots.
import { CANVAS_HEIGHT, CANVAS_WIDTH, STEP } from './config.js';
import { attachInput, createInput, readInput } from './input.js';
import {
  createAudio,
  playAlarm,
  playBark,
  playCaught,
  playClick,
  playEscape,
  playGobble,
  playJump,
  playPickup,
  playStageClear,
  playStep,
  playTrap,
  toggleMute,
  unlockAudio,
} from './audio.js';
import {
  STATUS_ESCAPED,
  STATUS_OVER,
  STATUS_PLAY,
  createWorld,
  resetWorld,
  stepWorld,
} from './world.js';
import { drawHUD } from './hud.js';
import {
  SCREEN_CAUGHT,
  SCREEN_ESCAPED,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  drawEnd,
  drawPaused,
  drawTitle,
  drawWorld,
} from './render.js';
import { createShotWorld, stageShot, autopilot } from './shots.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const input = createInput();
attachInput(input, canvas);
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
// Attract mode: ?autopilot=1 starts the game and plays it with the
// same autopilot that stages the screenshots, so the game can be
// watched (and playtested) without touching the keyboard.
const autopilotMode = params.get('autopilot') === '1';

let screen = SCREEN_TITLE;
let world = createWorld(seed);
let shotScreen = null;
let paused = false;
let endShownAt = 0;
let time = 0;
let accumulator = 0;
let lastNow = performance.now();
let stepSoundTimer = 0;

function setStatus(text) {
  if (statusLine) statusLine.textContent = text;
}

function handleEvents() {
  for (const event of world.events) {
    if (event === 'corn') playPickup(audio, false);
    else if (event === 'golden') playPickup(audio, true);
    else if (event === 'pie') playPickup(audio, true);
    else if (event === 'gravy') playStageClear(audio);
    else if (event === 'spotted') playAlarm(audio);
    else if (event === 'bark') playBark(audio);
    else if (event === 'gobble') playGobble(audio);
    else if (event === 'jump') playJump(audio);
    else if (event === 'caught' || event === 'knife' || event === 'oven') playCaught(audio);
    else if (event === 'trapSnap') playTrap(audio);
    else if (event === 'stageClear') playStageClear(audio);
    else if (event === 'escaped') playEscape(audio);
  }
  world.events.length = 0;
}

function startGame() {
  unlockAudio(audio);
  playClick(audio);
  // Attract mode replays the same seed every time; a human start
  // shuffles the seed so no two runs are alike.
  const runSeed = autopilotMode ? seed : (seed * 7919 + Math.floor(Math.random() * 100000)) % 2147483647;
  resetWorld(world, runSeed);
  screen = SCREEN_PLAY;
  paused = false;
  setStatus('Run, Pip, run! Reach the door on the right.');
}

function frame(now) {
  const elapsed = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  time += elapsed;

  if (shotName) {
    // Deterministic screenshot mode: the scene is staged once, then
    // drawn still at a fixed clock, so the capture is the same frame
    // on every run.
    if (shotScreen === null) {
      const staged = stageShot(shotName, world);
      shotScreen = staged.screen;
      setStatus(`Shot: ${shotName} (seed ${seed})`);
    }
    const shotTime = 1.2;
    if (shotScreen === SCREEN_TITLE) drawTitle(context, world, shotTime);
    else if (shotScreen === SCREEN_ESCAPED) drawEnd(context, world, true, shotTime);
    else if (shotScreen === SCREEN_CAUGHT) drawEnd(context, world, false, shotTime);
    else {
      drawWorld(context, world, shotTime);
      drawHUD(context, world);
    }
    requestAnimationFrame(frame);
    return;
  }

  const frameInput = readInput(input);
  if (frameInput.mute) {
    const muted = toggleMute(audio);
    setStatus(muted ? 'Sound off (M to turn it back on).' : 'Sound on.');
  }
  if (frameInput.click || frameInput.confirm) unlockAudio(audio);

  if (screen === SCREEN_TITLE) {
    if (autopilotMode) startGame();
    else if (frameInput.confirm || frameInput.click) startGame();
    drawTitle(context, world, time);
  } else if (screen === SCREEN_PLAY) {
    if (frameInput.pause) {
      paused = !paused;
      setStatus(paused ? 'Paused.' : 'Run, Pip, run!');
    }
    if (paused) {
      drawWorld(context, world, time);
      drawHUD(context, world);
      drawPaused(context);
    } else {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        stepWorld(world, autopilotMode ? autopilot(world) : frameInput, STEP);
        handleEvents();
        accumulator -= STEP;
        if (world.status !== STATUS_PLAY) break;
      }
      // Footstep ticks while Pip runs.
      stepSoundTimer -= elapsed;
      if (world.player.moving && stepSoundTimer <= 0) {
        playStep(audio);
        stepSoundTimer = 0.28;
      }
      if (world.status === STATUS_OVER) {
        screen = SCREEN_CAUGHT;
        endShownAt = time;
        setStatus('Caught! Press R or click to try again.');
      } else if (world.status === STATUS_ESCAPED) {
        screen = SCREEN_ESCAPED;
        endShownAt = time;
        setStatus('Escaped! Press R or click to play again.');
      }
      drawWorld(context, world, time);
      drawHUD(context, world);
    }
  } else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) {
    if (autopilotMode && time - endShownAt > 4) startGame();
    else if (frameInput.restart || frameInput.click || frameInput.confirm) startGame();
    drawEnd(context, world, screen === SCREEN_ESCAPED, time);
  }

  requestAnimationFrame(frame);
}

if (shotName) {
  world = createShotWorld(seed);
  setStatus(`Staging shot: ${shotName}`);
} else {
  setStatus('The Last Gobble — click or press Enter to start.');
}
requestAnimationFrame(frame);
