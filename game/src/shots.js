// Deterministic screenshot scenes. Each shot is a real render of the game's
// own code with a fixed layout: no randomness, no animation mid-flight, so
// the four screenshots show the game at four different moments — title,
// farmyard run, kitchen run, and the escaped end screen.
import { GROUND_Y, STAGES } from './config.js';

function placeHazard(game, kind, x, opts) {
  const h = {
    kind, x, y: GROUND_Y, w: 56, h: 44, low: false,
    rolls: false, swings: false, hot: false, angle: 0,
    rollPhase: 0.7, passed: false, ...opts,
  };
  if (kind === 'oven') { h.w = 84; h.h = 96; h.hot = true; }
  if (kind === 'knife') { h.w = 70; h.h = 90; h.y = GROUND_Y - 70; h.low = true; h.swings = true; h.angle = 0.5; }
  if (kind === 'pan') { h.w = 64; h.h = 30; h.y = GROUND_Y - 46; h.low = true; h.swings = true; h.angle = -0.4; }
  if (kind === 'fence') { h.w = 60; h.h = 40; }
  if (kind === 'pumpkin') { h.w = 40; h.h = 34; h.rolls = true; }
  if (kind === 'crate') { h.w = 52; h.h = 52; }
  if (kind === 'haybale') { h.w = 56; h.h = 44; }
  game.hazards.list.push(h);
}

function placePickup(game, kind, x, y) {
  game.pickups.list.push({
    kind, x, y, w: kind === 'haystack' ? 70 : 30, h: kind === 'haystack' ? 60 : 30,
    bobPhase: 0.4, taken: false,
  });
}

export function applyShot(game, name) {
  game.shotMode = true;
  game.reset();

  if (name === 'title') {
    game.state = 'title';
    game.frame = 30;
    return;
  }

  if (name === 'play') {
    // Farmyard, mid-run: turkey mid-jump over a hay bale, corn trail ahead,
    // farmer closing in, HUD showing score and distance.
    game.state = 'play';
    game.distance = 182;
    game.score = 340;
    game.lives = 3;
    game.frame = 300;
    game.turkey.y = GROUND_Y - 70;
    game.turkey.vy = -4;
    game.turkey.onGround = false;
    game.farmer.x = 96;
    placeHazard(game, 'haybale', 330);
    placeHazard(game, 'fence', 560);
    placeHazard(game, 'pumpkin', 760);
    placePickup(game, 'corn', 420, GROUND_Y - 120);
    placePickup(game, 'corn', 470, GROUND_Y - 120);
    placePickup(game, 'corn', 520, GROUND_Y - 120);
    placePickup(game, 'haystack', 880, GROUND_Y);
    return;
  }

  if (name === 'kitchen') {
    // Kitchen stage: the oven glowing, a swinging carving knife, a hot pan,
    // two hearts left, farmer at the corner-speed state.
    game.state = 'play';
    game.distance = 764;
    game.score = 910;
    game.lives = 2;
    game.stageIndex = 2;
    game.frame = 420;
    game.turkey.y = GROUND_Y;
    game.turkey.onGround = true;
    game.farmer.x = 128;
    game.farmer.state = 'corner';
    placeHazard(game, 'oven', 420);
    placeHazard(game, 'knife', 620);
    placeHazard(game, 'pan', 800);
    placeHazard(game, 'crate', 920);
    placePickup(game, 'corn', 540, GROUND_Y - 100);
    placePickup(game, 'feather', 700, GROUND_Y - 140);
    return;
  }

  if (name === 'end') {
    // Escaped end screen with confetti and the final score.
    game.state = 'escaped';
    game.distance = 1000;
    game.score = 1240;
    game.lives = 2;
    game.frame = 40;
    game.spawnConfetti();
    for (const c of game.confetti) {
      c.y = (c.y + 400) % 540;
    }
    return;
  }

  game.state = 'title';
}
