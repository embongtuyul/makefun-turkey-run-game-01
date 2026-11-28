// Pickups and hide spots: corn (score + the farmer loses ground), golden
// feathers (score + a shield against one hit) and haystacks (press Down to
// duck inside; the farmer stops to search and loses ground).
import { GROUND_Y, LOGICAL_W, PALETTE } from './config.js';
import { pick, range } from './random.js';

export class Pickups {
  constructor(rng) {
    this.rng = rng;
    this.list = [];
    this.spawnTimer = 70;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 70;
  }

  spawn(stage) {
    const roll = this.rng();
    let kind = 'corn';
    if (roll > 0.9) kind = 'feather';
    else if (roll > 0.78) kind = 'haystack';
    const y = kind === 'corn' ? range(this.rng, GROUND_Y - 150, GROUND_Y - 40) : GROUND_Y;
    this.list.push({
      kind,
      x: LOGICAL_W + 60,
      y,
      w: kind === 'haystack' ? 70 : 30,
      h: kind === 'haystack' ? 60 : 30,
      bobPhase: this.rng() * Math.PI * 2,
      taken: false,
    });
  }

  update(stage, speed) {
    this.spawnTimer--;
    if (this.spawnTimer <= 0) {
      if (this.rng() < stage.pickupChance) this.spawn(stage);
      this.spawnTimer = Math.floor(range(this.rng, 90, 170));
    }
    for (const p of this.list) {
      p.x -= speed;
      p.bobPhase += 0.08;
    }
    this.list = this.list.filter((p) => p.x > -100 && !p.taken);
  }

  // Returns the pickup touching the turkey's box, or null.
  collide(box) {
    for (const p of this.list) {
      if (p.taken) continue;
      const top = p.y - p.h;
      if (box.x < p.x + p.w / 2 && box.x + box.w > p.x - p.w / 2 &&
          box.y < p.y && box.y + box.h > top) {
        return p;
      }
    }
    return null;
  }

  // A haystack the turkey stands inside (used for hiding).
  haystackHere(box) {
    for (const p of this.list) {
      if (p.kind !== 'haystack' || p.taken) continue;
      if (box.x + box.w > p.x - p.w / 2 && box.x < p.x + p.w / 2) return p;
    }
    return null;
  }

  draw(ctx) {
    for (const p of this.list) this.drawOne(ctx, p);
  }

  drawOne(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.kind === 'corn') {
      const bob = Math.sin(p.bobPhase) * 4;
      ctx.translate(0, bob);
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(0, -16, 9, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c99a1a';
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 5, -30);
        ctx.lineTo(i * 5, -4);
        ctx.stroke();
      }
      ctx.fillStyle = '#5d8a2a';
      ctx.beginPath();
      ctx.moveTo(-6, -28);
      ctx.lineTo(-14, -38);
      ctx.lineTo(-2, -32);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'feather') {
      const bob = Math.sin(p.bobPhase) * 5;
      const glow = 0.5 + Math.sin(p.bobPhase * 2) * 0.3;
      ctx.translate(0, bob);
      ctx.fillStyle = `rgba(255, 217, 77, ${glow})`;
      ctx.beginPath();
      ctx.arc(0, -18, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.feather;
      ctx.beginPath();
      ctx.ellipse(0, -18, 6, 16, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c99a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(8, -4);
      ctx.stroke();
    } else {
      // Haystack: a big golden mound the turkey can duck into.
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.moveTo(-35, 0);
      ctx.quadraticCurveTo(-30, -58, 0, -58);
      ctx.quadraticCurveTo(30, -58, 35, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, -10); ctx.lineTo(-8, -44);
      ctx.moveTo(0, -8); ctx.lineTo(6, -48);
      ctx.moveTo(20, -10); ctx.lineTo(12, -40);
      ctx.stroke();
      ctx.fillStyle = '#7a5a1a';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDE ↓', 0, -64);
    }
    ctx.restore();
  }
}
