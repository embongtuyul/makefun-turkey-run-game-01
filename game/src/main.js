// Bootstrap: wires the canvas, input and game together. A `?shot=` query
// picks one of the deterministic screenshot scenes (title, play, kitchen,
// end) and renders it once; without it the game runs normally.
import { Game } from './game.js';
import { Input } from './input.js';
import { makeRng } from './random.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || Date.now() % 2147483647);
const rng = makeRng(seed);
const input = new Input(canvas);
const game = new Game(canvas, input, rng);

function fit() {
  game.resize();
}

window.addEventListener('resize', () => {
  fit();
  if (game.shotMode) game.render();
});

fit();

const shot = params.get('shot');
if (shot) {
  applyShot(game, shot);
  game.render();
  document.title = `Turkey Run — shot ${shot}`;
} else {
  game.loop();
}

// Announce state changes for screen readers.
const status = document.getElementById('status');
let lastState = game.state;
setInterval(() => {
  if (game.state !== lastState) {
    lastState = game.state;
    status.textContent =
      game.state === 'play' ? 'Running! Jump the hazards, eat the corn.' :
      game.state === 'caught' ? 'Caught by the farmer. Press R to run again.' :
      game.state === 'escaped' ? 'Escaped! You reached freedom.' :
      game.state === 'paused' ? 'Paused.' : 'Turkey Run title screen.';
  }
}, 300);
