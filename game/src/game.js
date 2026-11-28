// The game itself: state machine, main loop, HUD, scoring, collisions and
// stage progression. Everything the player sees flows through here.
import {
  LOGICAL_W, LOGICAL_H, GROUND_Y, ESCAPE_DISTANCE, START_LIVES,
  CORN_SCORE, FEATHER_SCORE, METRE_SCORE, STAGES, FARMER, PALETTE,
} from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { Hazards } from './hazards.js';
import { Pickups } from './pickups.js';
import { World } from './world.js';
import { SoundFX } from './audio.js';

export class Game {
  constructor(canvas, input, rng) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.rng = rng;
    this.sfx = new SoundFX();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.hazards = new Hazards(rng);
    this.pickups = new Pickups(rng);
    this.world = new World(rng);
    this.state = 'title'; // title | play | paused | caught | escaped
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.shield = false;
    this.stageIndex = 0;
    this.flash = 0; // red flash frames after a hit
    this.shake = 0; // screen shake frames after a hit
    this.confetti = [];
    this.buttons = []; // clickable rects for the current screen
    this.best = 0;
    this.frame = 0;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.shotMode = false;
    input.onFirstGesture = () => this.sfx.ensure();
  }

  get stage() { return STAGES[this.stageIndex]; }

  reset() {
    this.turkey.reset();
    this.farmer.reset();
    this.hazards.reset();
    this.pickups.reset();
    this.world.reset();
    this.score = 0;
    this.distance = 0;
    this.lives = START_LIVES;
    this.shield = false;
    this.stageIndex = 0;
    this.flash = 0;
    this.shake = 0;
    this.confetti = [];
    this.frame = 0;
  }

  start() {
    this.reset();
    this.state = 'play';
    this.sfx.ensure();
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.scale = Math.min(this.canvas.width / LOGICAL_W, this.canvas.height / LOGICAL_H);
    this.offsetX = (this.canvas.width - LOGICAL_W * this.scale) / 2;
    this.offsetY = (this.canvas.height - LOGICAL_H * this.scale) / 2;
  }

  stageFor(distance) {
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (distance >= STAGES[i].from) return i;
    }
    return 0;
  }

  update() {
    this.frame++;
    if (this.flash > 0) this.flash--;
    if (this.shake > 0) this.shake--;

    if (this.state === 'title') {
      this.world.update(0.6);
      if (this.input.jumpPressed() || this.input.anyPressed()) {
        const click = this.input.mouse.down ? null : null;
        this.start();
      }
      this.input.endFrame();
      return;
    }

    if (this.state === 'paused') {
      if (this.input.pressed('KeyP') || this.input.pressed('Escape')) this.state = 'play';
      this.input.endFrame();
      return;
    }

    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.state === 'escaped') this.updateConfetti();
      if (this.input.pressed('KeyR') || this.input.jumpPressed()) this.start();
      this.input.endFrame();
      return;
    }

    // --- playing ---
    if (this.input.pressed('KeyP') || this.input.pressed('Escape')) {
      this.state = 'paused';
      this.input.endFrame();
      return;
    }
    if (this.input.pressed('KeyM')) this.sfx.toggleMute();

    const speed = this.stage.speed + this.distance * 0.001;
    this.turkey.update(this.input, this.sfx);
    this.farmer.update(this.turkey, this.stage.id, this.sfx);
    this.hazards.update(this.stage, speed);
    this.pickups.update(this.stage, speed);
    this.world.update(speed);

    // Distance + score tick up with every metre run.
    const metres = speed * 0.014;
    this.distance += metres;
    this.score += Math.floor(metres * METRE_SCORE);

    // Stage changes.
    const si = this.stageFor(this.distance);
    if (si !== this.stageIndex) {
      this.stageIndex = si;
      this.sfx.stage();
    }

    // Hiding: hold Down inside a haystack and the farmer loses the trail.
    if (this.turkey.onGround && this.input.slideHeld()) {
      const hay = this.pickups.haystackHere(this.turkey.hitbox());
      if (hay && this.farmer.state !== 'search') {
        hay.taken = true;
        this.turkey.hidden = FARMER.searchTime;
        this.farmer.startSearch(this.sfx);
      }
    }

    // Pickups.
    const got = this.pickups.collide(this.turkey.hitbox());
    if (got) {
      got.taken = true;
      if (got.kind === 'corn') {
        this.score += CORN_SCORE;
        this.farmer.gain(-FARMER.cornLoss);
        this.sfx.corn();
      } else if (got.kind === 'feather') {
        this.score += FEATHER_SCORE;
        this.shield = true;
        this.sfx.feather();
      }
    }

    // Hazards.
    const hit = this.turkey.invincible <= 0 && this.turkey.hidden <= 0
      ? this.hazards.collide(this.turkey.hitbox())
      : null;
    if (hit) {
      if (this.shield) {
        this.shield = false;
        this.turkey.invincible = 70;
        this.sfx.hit();
        this.flash = 8;
      } else {
        this.lives--;
        this.turkey.invincible = 80;
        this.turkey.stumble = 45;
        this.farmer.gain(FARMER.stumbleGain);
        this.flash = 14;
        this.shake = 12;
        this.sfx.hit();
        if (this.lives <= 0) {
          this.state = 'caught';
          this.sfx.caught();
        }
      }
    }

    // The farmer catches up.
    if (this.farmer.caught) {
      this.state = 'caught';
      this.sfx.caught();
    }

    // Freedom!
    if (this.distance >= ESCAPE_DISTANCE) {
      this.state = 'escaped';
      this.score += 200;
      this.best = Math.max(this.best, this.score);
      this.spawnConfetti();
      this.sfx.escaped();
    }

    this.input.endFrame();
  }

  updateConfetti() {
    for (const c of this.confetti) {
      c.y += c.vy;
      c.x += c.vx;
      c.rot += c.vr;
      if (c.y > LOGICAL_H + 10) { c.y = -10; c.x = Math.random() * LOGICAL_W; }
    }
  }

  spawnConfetti() {
    const colors = ['#f2c531', '#d43d2a', '#7a9a3f', '#e2703a', '#3f6fb5'];
    this.confetti = [];
    for (let i = 0; i < 90; i++) {
      this.confetti.push({
        x: Math.random() * LOGICAL_W,
        y: -20 - Math.random() * 200,
        vx: (Math.random() - 0.5) * 1.6,
        vy: 1 + Math.random() * 2.4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 5,
        color: colors[i % colors.length],
      });
    }
  }

  loop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }

  render() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2b1a12';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const shakeY = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    ctx.setTransform(this.scale, 0, 0, this.scale, this.offsetX + shakeX * this.scale, this.offsetY + shakeY * this.scale);

    if (this.state === 'title') this.renderTitle(ctx);
    else if (this.state === 'paused') this.renderPaused(ctx);
    else if (this.state === 'caught') this.renderEnd(ctx, false);
    else if (this.state === 'escaped') this.renderEnd(ctx, true);
    else this.renderPlay(ctx);

    if (this.flash > 0) {
      ctx.fillStyle = `rgba(220, 40, 20, ${this.flash / 40})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }
  }

  renderPlay(ctx) {
    this.world.draw(ctx, this.stage);
    this.pickups.draw(ctx);
    this.hazards.draw(ctx);
    this.turkey.draw(ctx);
    this.farmer.draw(ctx, GROUND_Y);
    this.renderHud(ctx);
  }

  renderHud(ctx) {
    // Top bar.
    ctx.fillStyle = PALETTE.hudBg;
    ctx.fillRect(0, 0, LOGICAL_W, 46);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${this.score}`, 14, 30);
    // Distance progress.
    const pw = 260;
    const px = 250;
    ctx.fillStyle = 'rgba(255,233,184,0.25)';
    ctx.fillRect(px, 16, pw, 12);
    ctx.fillStyle = '#f2c531';
    ctx.fillRect(px, 16, pw * Math.min(1, this.distance / ESCAPE_DISTANCE), 12);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${Math.floor(this.distance)}m / ${ESCAPE_DISTANCE}m`, px + pw + 12, 28);
    // Lives.
    for (let i = 0; i < START_LIVES; i++) {
      const x = 700 + i * 30;
      ctx.fillStyle = i < this.lives ? PALETTE.heart : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(x, 22, 9, 0, Math.PI * 2);
      ctx.arc(x + 9, 22, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 7, 24);
      ctx.lineTo(x + 16, 24);
      ctx.lineTo(x + 4.5, 38);
      ctx.closePath();
      ctx.fill();
    }
    // Stage + shield.
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(this.stage.name, LOGICAL_W - 14, 30);
    if (this.shield) {
      ctx.fillStyle = PALETTE.feather;
      ctx.fillText('SHIELD!', LOGICAL_W - 14, 62);
    }
    // Farmer proximity warning.
    if (this.farmer.closeness > 0.55) {
      const blink = Math.floor(this.frame / 12) % 2 === 0;
      if (blink) {
        ctx.fillStyle = PALETTE.danger;
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('THE FARMER IS CLOSE — DASH!', LOGICAL_W / 2, 84);
      }
    }
    // Controls hint, first seconds only.
    if (this.frame < 240) {
      ctx.fillStyle = 'rgba(255,233,184,0.9)';
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SPACE jump ×2  •  SHIFT dash  •  hold ↓ to hide in hay  •  P pause', LOGICAL_W / 2, LOGICAL_H - 12);
    }
  }

  renderTitle(ctx) {
    this.world.draw(ctx, STAGES[0]);
    // Dim the scene first so the text reads, then put the hero turkey and
    // the farmer ON TOP of the dim so both characters stay bright.
    ctx.fillStyle = 'rgba(20, 10, 6, 0.45)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    // Hero turkey, big, bottom-left where the centred text does not cover it.
    ctx.save();
    ctx.translate(150, 400);
    ctx.scale(2.6, 2.6);
    const t = new Turkey();
    t.x = 0; t.y = 0;
    t.draw(ctx);
    ctx.restore();
    // Farmer peeking from the right edge.
    const f = new Farmer();
    f.x = 880;
    f.draw(ctx, GROUND_Y);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('TURKEY RUN', LOGICAL_W / 2, 130);
    ctx.fillStyle = '#f2c531';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('— The Great Escape —', LOGICAL_W / 2, 168);
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', LOGICAL_W / 2, 216);
    ctx.fillText('Run 1000m from the farmyard, through the barn,', LOGICAL_W / 2, 244);
    ctx.fillText('past the oven and the carving knife — and live.', LOGICAL_W / 2, 272);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText('SPACE / CLICK — jump (twice in the air)     SHIFT — dash', LOGICAL_W / 2, 330);
    ctx.fillText('hold ↓ in a haystack — hide     P — pause     M — mute', LOGICAL_W / 2, 356);
    const pulse = 0.6 + Math.sin(this.frame * 0.08) * 0.4;
    ctx.fillStyle = `rgba(242, 197, 49, ${pulse})`;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('▶  CLICK OR PRESS SPACE TO RUN  ◀', LOGICAL_W / 2, 430);
    ctx.fillStyle = 'rgba(255,233,184,0.75)';
    ctx.font = '15px sans-serif';
    ctx.fillText('Corn feeds your lead. A golden feather shields one hit. Don\'t let the farmer catch you.', LOGICAL_W / 2, 500);
  }

  renderPaused(ctx) {
    this.renderPlay(ctx);
    ctx.fillStyle = 'rgba(20, 10, 6, 0.6)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText('PAUSED', LOGICAL_W / 2, 250);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press P to keep running', LOGICAL_W / 2, 300);
  }

  renderEnd(ctx, escaped) {
    this.world.draw(ctx, escaped ? STAGES[0] : STAGES[this.stageIndex]);
    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(20, 10, 6, 0.55)';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.textAlign = 'center';
    if (escaped) {
      ctx.fillStyle = '#f2c531';
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText('ESCAPED!', LOGICAL_W / 2, 150);
      ctx.fillStyle = '#fff';
      ctx.font = '22px sans-serif';
      ctx.fillText('You made it 1000m. The farmer is still looking for you.', LOGICAL_W / 2, 196);
      ctx.fillText('Freedom tastes sweet — and nothing like gravy.', LOGICAL_W / 2, 226);
    } else {
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText('CAUGHT!', LOGICAL_W / 2, 150);
      ctx.fillStyle = '#fff';
      ctx.font = '22px sans-serif';
      ctx.fillText('The farmer got you. Dinner is served…', LOGICAL_W / 2, 196);
      ctx.fillText('but every turkey deserves a second run.', LOGICAL_W / 2, 226);
    }
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`SCORE  ${this.score}`, LOGICAL_W / 2, 300);
    ctx.font = '20px sans-serif';
    ctx.fillText(`Distance  ${Math.floor(this.distance)}m   •   Lives left  ${Math.max(0, this.lives)}`, LOGICAL_W / 2, 336);
    const pulse = 0.6 + Math.sin(this.frame * 0.08) * 0.4;
    ctx.fillStyle = `rgba(242, 197, 49, ${pulse})`;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Press R or CLICK to run again', LOGICAL_W / 2, 420);
  }
}
