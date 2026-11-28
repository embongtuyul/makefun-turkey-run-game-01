// The turkey: physics (run, jump, double jump, dash, slide) and its own
// hand-drawn art. All sizes are logical pixels; the game scales the canvas.
import { GROUND_Y, GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, DASH_SPEED, DASH_TIME, DASH_COOLDOWN, PALETTE } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 200;
    this.y = GROUND_Y;
    this.vy = 0;
    this.w = 46;
    this.h = 52;
    this.onGround = true;
    this.jumps = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.sliding = false;
    this.invincible = 0; // frames of post-hit mercy
    this.hidden = 0; // frames tucked inside a haystack
    this.runPhase = 0;
    this.stumble = 0; // frames of slowed running after a hit
  }

  get speed() {
    if (this.dashTimer > 0) return DASH_SPEED;
    if (this.stumble > 0) return 2.6;
    return 5.2;
  }

  jump(sfx) {
    if (this.onGround) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      this.jumps = 1;
      sfx.jump();
      return true;
    }
    if (this.jumps < 2) {
      this.vy = DOUBLE_JUMP_VELOCITY;
      this.jumps = 2;
      sfx.doubleJump();
      return true;
    }
    return false;
  }

  dash(sfx) {
    if (this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashTimer = DASH_TIME;
      this.dashCooldown = DASH_COOLDOWN;
      sfx.dash();
      return true;
    }
    return false;
  }

  update(input, sfx) {
    this.runPhase += this.speed * 0.12;
    if (this.invincible > 0) this.invincible--;
    if (this.stumble > 0) this.stumble--;
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.dashTimer > 0) this.dashTimer--;
    if (this.hidden > 0) this.hidden--;

    this.sliding = input.slideHeld() && this.onGround;
    if (input.jumpPressed()) this.jump(sfx);
    if (input.dashPressed()) this.dash(sfx);

    this.vy += GRAVITY;
    this.y += this.vy;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
      this.jumps = 0;
    }
  }

  // Hitbox shrinks while sliding so low knives pass overhead.
  hitbox() {
    if (this.sliding) return { x: this.x - 20, y: this.y - 22, w: 44, h: 22 };
    return { x: this.x - 20, y: this.y - 50, w: 42, h: 50 };
  }

  draw(ctx) {
    if (this.hidden > 0) return; // tucked inside a haystack: not drawn
    if (this.invincible > 0 && Math.floor(this.invincible / 4) % 2 === 0) return; // mercy blink
    const bob = this.onGround ? Math.sin(this.runPhase) * 2 : 0;
    const squash = this.sliding ? 0.55 : 1;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    ctx.scale(1, squash);

    // Tail fan: three fanned feathers.
    ctx.fillStyle = PALETTE.tailA;
    for (const a of [-0.6, -0.3, 0, 0.3, 0.6]) {
      ctx.save();
      ctx.translate(-14, -34);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, -14, 7, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -24, 20, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping with the run.
    const flap = this.onGround ? Math.sin(this.runPhase * 2) * 6 : -8;
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(-6, -24 + flap * 0.4, 12, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Head + beak + wattle.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.arc(16, -46, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(24, -48);
    ctx.lineTo(34, -44);
    ctx.lineTo(24, -41);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(20, -38, 3.5, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(19, -48, 2, 0, Math.PI * 2);
    ctx.fill();
    // Legs, scissoring while running.
    const legSwing = this.onGround ? Math.sin(this.runPhase) * 7 : 4;
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -4);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    ctx.restore();
  }
}
