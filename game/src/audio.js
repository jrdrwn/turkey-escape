// The Last Gobble — synthesised sound.
// One job: every sound the game makes, built from WebAudio oscillators
// and filtered noise. No audio files, no network. Silent until the first
// user gesture creates the audio context, and M toggles mute.
export function createAudio() {
  return { context: null, muted: false, master: null };
}

function ensureContext(audio) {
  if (audio.context) return audio.context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audio.context = new Ctor();
    audio.master = audio.context.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.context.destination);
  } catch (error) {
    audio.context = null;
  }
  return audio.context;
}

export function unlockAudio(audio) {
  const context = ensureContext(audio);
  if (context && context.state === 'suspended') context.resume().catch(() => {});
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  return audio.muted;
}

function tone(audio, frequency, duration, type, volume, slideTo) {
  const context = ensureContext(audio);
  if (!context || audio.muted) return;
  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type || 'sine';
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), context.currentTime + duration);
    gain.gain.setValueAtTime(volume || 0.2, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audio.master);
    oscillator.start();
    oscillator.stop(context.currentTime + duration + 0.02);
  } catch (error) {
    // Sound is garnish; a failed blip never breaks the game.
  }
}

function noiseBurst(audio, duration, volume, lowpass) {
  const context = ensureContext(audio);
  if (!context || audio.muted) return;
  try {
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = context.createGain();
    gain.gain.value = volume || 0.25;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audio.master);
    source.start();
  } catch (error) {
    // Sound is garnish; a failed blip never breaks the game.
  }
}

export function playGobble(audio) {
  tone(audio, 320, 0.09, 'square', 0.22, 180);
  window.setTimeout(() => tone(audio, 260, 0.12, 'square', 0.22, 140), 90);
  window.setTimeout(() => tone(audio, 380, 0.16, 'square', 0.2, 200), 200);
}

export function playJump(audio) {
  tone(audio, 300, 0.12, 'triangle', 0.14, 620);
}

export function playStep(audio) {
  noiseBurst(audio, 0.05, 0.08, 700);
}

export function playPickup(audio, golden) {
  tone(audio, golden ? 880 : 660, 0.1, 'triangle', 0.2, golden ? 1320 : 990);
  if (golden) window.setTimeout(() => tone(audio, 1320, 0.14, 'triangle', 0.18, 1760), 80);
}

export function playAlarm(audio) {
  tone(audio, 520, 0.18, 'sawtooth', 0.2, 780);
  window.setTimeout(() => tone(audio, 780, 0.18, 'sawtooth', 0.18, 520), 160);
}

export function playBark(audio) {
  tone(audio, 300, 0.07, 'square', 0.22, 180);
  window.setTimeout(() => tone(audio, 320, 0.07, 'square', 0.2, 170), 90);
}

export function playCaught(audio) {
  tone(audio, 400, 0.3, 'sawtooth', 0.22, 90);
  noiseBurst(audio, 0.25, 0.2, 900);
}

export function playTrap(audio) {
  noiseBurst(audio, 0.12, 0.3, 2400);
  tone(audio, 180, 0.15, 'square', 0.2, 90);
}

export function playStageClear(audio) {
  [523, 659, 784, 1047].forEach((note, i) => {
    window.setTimeout(() => tone(audio, note, 0.16, 'triangle', 0.2), i * 110);
  });
}

export function playEscape(audio) {
  [523, 659, 784, 1047, 1319, 1568].forEach((note, i) => {
    window.setTimeout(() => tone(audio, note, 0.2, 'triangle', 0.2), i * 120);
  });
}

export function playClick(audio) {
  tone(audio, 700, 0.05, 'triangle', 0.15, 900);
}
