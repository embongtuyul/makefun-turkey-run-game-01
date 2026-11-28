// Hazards: everything that can hurt the turkey. Each kind knows its own
// hitbox and its own drawing; the manager spawns them per stage, scrolls
// them left at the stage speed and tests collisions against the turkey.
import { GROUND_Y, LOGICAL_W } from './config.js';
import { pick, range } from './random.js';

const KINDS = {
  haybale: { w: 56, h: 44, y: GROUND_Y, low: false },
  fence: { w: 60, h: 40, y: GROUND_Y, low: false },
  pumpkin: { w: 40, h: 34, y: GROUND_Y, low: false, rolls: true },
  crate: { w: 52, h: 52, y: GROUND_Y, low: false },
  pitchfork: { w: 26, h: 58, y: GROUND_Y, low: false },
  oven: { w: 84, h: 96, y: GROUND_Y, low: false, hot: true },
  knife: { w: 70, h: 90, y: GROUND_Y - 70, low: true, swings: true },
  pan: { w: 64, h: 30, y: GROUND_Y - 46, low: true, swings: true },
};

export class Hazards {
  constructor(rng) {
    this.rng = rng;
    this.list = [];
    this.spawnTimer = 40;
  }

  reset() {
    this.list = [];
    this.spawnTimer = 40;
  }

  spawn(stage) {
    const kind = pick(this.rng, stage.hazards);
    const def = KINDS[kind];
    this.list.push({
      kind,
      x: LOGICAL_W + 80,
      y: def.y,
      w: def.w,
      h: def.h,
      low: def.low,
      rolls: !!def.rolls,
      swings: !!def.swings,
      hot: !!def.hot,
      angle: 0,
      rollPhase: this.rng() * Math.PI * 2,
      passed: false,
    });
  }

  update(stage, speed) {
    this.spawnTimer--;
    if (this.spawnTimer <= 0) {
      this.spawn(stage);
      this.spawnTimer = Math.floor(range(this.rng, stage.spawnEvery[0], stage.spawnEvery[1]));
    }
    for (const h of this.list) {
      h.x -= speed + (h.rolls ? 1.2 : 0);
      if (h.swings) h.angle = Math.sin(h.rollPhase += 0.09) * 0.7;
      if (h.rolls) h.rollPhase += 0.12;
    }
    this.list = this.list.filter((h) => h.x > -140);
  }

  // Returns the first hazard touching the turkey, or null.
  collide(box) {
    for (const h of this.list) {
      const top = h.low ? h.y - h.h * 0.5 : h.y - h.h;
      if (box.x < h.x + h.w / 2 && box.x + box.w > h.x - h.w / 2 &&
          box.y < h.y && box.y + box.h > top) {
        return h;
      }
    }
    return null;
  }

  draw(ctx) {
    for (const h of this.list) this.drawOne(ctx, h);
  }

  drawOne(ctx, h) {
    ctx.save();
    ctx.translate(h.x, h.y);
    switch (h.kind) {
      case 'haybale': {
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.arc(0, -22, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a87c22';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -22, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-18, -34); ctx.lineTo(14, -12);
        ctx.moveTo(18, -34); ctx.lineTo(-14, -12);
        ctx.stroke();
        break;
      }
      case 'fence': {
        ctx.fillStyle = '#8a5a24';
        ctx.fillRect(-30, -34, 60, 6);
        ctx.fillRect(-30, -18, 60, 6);
        ctx.fillRect(-26, -40, 7, 40);
        ctx.fillRect(19, -40, 7, 40);
        ctx.beginPath();
        ctx.moveTo(-22, -40); ctx.lineTo(-22, -48); ctx.lineTo(-15, -40);
        ctx.moveTo(23, -40); ctx.lineTo(23, -48); ctx.lineTo(30, -40);
        ctx.fill();
        break;
      }
      case 'pumpkin': {
        ctx.save();
        ctx.translate(0, -17);
        ctx.rotate(h.rollPhase);
        ctx.fillStyle = '#e2701d';
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b5500f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#5d8a2a';
        ctx.fillRect(-2, -20, 4, 8);
        ctx.restore();
        break;
      }
      case 'crate': {
        ctx.fillStyle = '#9c6b30';
        ctx.fillRect(-26, -52, 52, 52);
        ctx.strokeStyle = '#6e4520';
        ctx.lineWidth = 3;
        ctx.strokeRect(-26, -52, 52, 52);
        ctx.beginPath();
        ctx.moveTo(-26, -52); ctx.lineTo(26, 0);
        ctx.moveTo(26, -52); ctx.lineTo(-26, 0);
        ctx.stroke();
        break;
      }
      case 'pitchfork': {
        ctx.strokeStyle = '#c9c9c9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -58);
        ctx.moveTo(-9, -58); ctx.lineTo(-9, -44);
        ctx.moveTo(0, -58); ctx.lineTo(0, -44);
        ctx.moveTo(9, -58); ctx.lineTo(9, -44);
        ctx.moveTo(-9, -44); ctx.lineTo(9, -44);
        ctx.stroke();
        ctx.strokeStyle = '#8a5a24';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(0, -22);
        ctx.stroke();
        break;
      }
      case 'oven': {
        ctx.fillStyle = '#3a3f46';
        ctx.fillRect(-42, -96, 84, 96);
        ctx.fillStyle = '#22252a';
        ctx.fillRect(-34, -88, 68, 34);
        // Fire glow inside the oven mouth.
        const flick = 0.6 + Math.sin(h.rollPhase * 2) * 0.4;
        ctx.fillStyle = `rgba(255, ${Math.floor(120 + flick * 80)}, 30, ${0.75 + flick * 0.2})`;
        ctx.beginPath();
        ctx.moveTo(-30, -56);
        ctx.quadraticCurveTo(-14, -88, 0, -64);
        ctx.quadraticCurveTo(14, -88, 30, -56);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#c9c9c9';
        ctx.fillRect(-42, -96, 84, 8);
        ctx.beginPath();
        ctx.arc(28, -92, 4, 0, Math.PI * 2);
        ctx.arc(14, -92, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff8c2e';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOT!', 0, -30);
        break;
      }
      case 'knife': {
        ctx.save();
        ctx.translate(0, -70);
        ctx.rotate(h.angle);
        // Handle.
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(-6, -34, 12, 30);
        // Blade.
        ctx.fillStyle = '#d7dde6';
        ctx.beginPath();
        ctx.moveTo(-8, -34);
        ctx.lineTo(8, -34);
        ctx.lineTo(0, -86);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#9aa4b2';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -38); ctx.lineTo(0, -80);
        ctx.stroke();
        ctx.restore();
        // Ceiling mount.
        ctx.fillStyle = '#4a3226';
        ctx.fillRect(-4, -92, 8, 24);
        break;
      }
      case 'pan': {
        ctx.save();
        ctx.translate(0, -46);
        ctx.rotate(h.angle * 0.6);
        ctx.fillStyle = '#2b2b2e';
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ff7a1a';
        ctx.beginPath();
        ctx.ellipse(0, -4, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5d3a1a';
        ctx.fillRect(30, -3, 26, 6);
        ctx.restore();
        ctx.fillStyle = '#4a3226';
        ctx.fillRect(-3, -76, 6, 30);
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }
}
