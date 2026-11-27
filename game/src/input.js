// The Last Gobble — keyboard and mouse input.
// One job: turn raw key and pointer events into the game's input shape,
// with edge-triggered presses (jump, gobble, pause, mute, restart) kept
// separate from held keys (move, crouch, sprint).
const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ShiftLeft: 'sprint',
  ShiftRight: 'sprint',
  KeyG: 'gobble',
  KeyM: 'mute',
  KeyP: 'pause',
  Escape: 'pause',
  KeyR: 'restart',
  Enter: 'confirm',
};

export function createInput() {
  return {
    held: { left: false, right: false, down: false, sprint: false },
    pressed: { jump: false, gobble: false, mute: false, pause: false, restart: false, confirm: false },
    click: { x: 0, y: 0, pressed: false },
    anyKey: false,
  };
}

export function attachInput(input, element) {
  window.addEventListener('keydown', (event) => {
    const name = KEYMAP[event.code];
    if (!name) return;
    event.preventDefault();
    input.anyKey = true;
    if (name === 'left' || name === 'right' || name === 'down' || name === 'sprint') {
      input.held[name] = true;
      return;
    }
    if (!event.repeat) input.pressed[name] = true;
  });
  window.addEventListener('keyup', (event) => {
    const name = KEYMAP[event.code];
    if (!name) return;
    if (name === 'left' || name === 'right' || name === 'down' || name === 'sprint') {
      input.held[name] = false;
    }
  });
  element.addEventListener('pointerdown', (event) => {
    const rect = element.getBoundingClientRect();
    const scaleX = element.width / rect.width;
    const scaleY = element.height / rect.height;
    input.click.x = (event.clientX - rect.left) * scaleX;
    input.click.y = (event.clientY - rect.top) * scaleY;
    input.click.pressed = true;
    input.anyKey = true;
  });
  window.addEventListener('blur', () => {
    clearHeld(input);
  });
}

/** Release every held key (used when the window loses focus). */
export function clearHeld(input) {
  input.held.left = false;
  input.held.right = false;
  input.held.down = false;
  input.held.sprint = false;
}

/** Read the frame's input, then clear the edge-triggered presses. */
export function readInput(input) {
  const frame = {
    left: input.held.left,
    right: input.held.right,
    down: input.held.down,
    sprint: input.held.sprint,
    jump: input.pressed.jump,
    gobble: input.pressed.gobble,
    mute: input.pressed.mute,
    pause: input.pressed.pause,
    restart: input.pressed.restart,
    confirm: input.pressed.confirm,
    click: input.click.pressed ? { x: input.click.x, y: input.click.y } : null,
    anyKey: input.anyKey,
  };
  input.pressed.jump = false;
  input.pressed.gobble = false;
  input.pressed.mute = false;
  input.pressed.pause = false;
  input.pressed.restart = false;
  input.pressed.confirm = false;
  input.click.pressed = false;
  input.anyKey = false;
  return frame;
}
