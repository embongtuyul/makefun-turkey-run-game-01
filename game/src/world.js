// The world behind the run: a parallax autumn scene that changes with the
// stage — farmyard fields, the barn yard, then the kitchen interior. The
// scenery scrolls at fractions of the run speed for depth.
import { GROUND_Y, LOGICAL_W, LOGICAL_H } from './config.js';

export class World {
  constructor(rng) {
    this.rng = rng;
    this.scroll = 0;
    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({ x: rng() * LOGICAL_W, y: 30 + rng() * 90, s: 0.6 + rng() * 0.9 });
    }
    this.trees = [];
    for (let i = 0; i < 14; i++) {
      this.trees.push({ x: i * 90 + rng() * 60, s: 0.7 + rng() * 0.7 });
    }
  }

  reset() {
    this.scroll = 0;
  }

  update(speed) {
    this.scroll += speed;
    for (const c of this.clouds) {
      c.x -= 0.2;
      if (c.x < -90) { c.x = LOGICAL_W + 60; c.y = 30 + this.rng() * 90; }
    }
  }

  draw(ctx, stage) {
    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.sky[0]);
    sky.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_W, GROUND_Y);

    if (stage.id === 'kitchen') {
      this.drawKitchen(ctx, stage);
    } else {
      this.drawFarm(ctx, stage);
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
    ctx.fillStyle = stage.groundDark;
    for (let x = -((this.scroll * 2) % 46); x < LOGICAL_W; x += 46) {
      ctx.fillRect(x, GROUND_Y + 26, 22, 4);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, GROUND_Y, LOGICAL_W, 4);
  }

  drawFarm(ctx, stage) {
    // Sun.
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(820, 74, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 233, 168, 0.25)';
    ctx.beginPath();
    ctx.arc(820, 74, 52, 0, Math.PI * 2);
    ctx.fill();
    // Clouds.
    ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
    for (const c of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, 34 * c.s, 12 * c.s, 0, 0, Math.PI * 2);
      ctx.ellipse(c.x + 22 * c.s, c.y + 4, 22 * c.s, 10 * c.s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Far hills.
    ctx.fillStyle = stage.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= LOGICAL_W; x += 60) {
      ctx.lineTo(x, GROUND_Y - 70 - Math.sin((x + this.scroll * 0.2) * 0.008) * 26);
    }
    ctx.lineTo(LOGICAL_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // Near hill + trees.
    ctx.fillStyle = stage.hill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= LOGICAL_W; x += 60) {
      ctx.lineTo(x, GROUND_Y - 26 - Math.sin((x + this.scroll * 0.5) * 0.012) * 12);
    }
    ctx.lineTo(LOGICAL_W, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    for (const t of this.trees) {
      const x = ((t.x - this.scroll * 0.6) % (LOGICAL_W + 120) + LOGICAL_W + 120) % (LOGICAL_W + 120) - 60;
      const y = GROUND_Y - 18;
      ctx.fillStyle = '#6e4520';
      ctx.fillRect(x - 3, y - 26 * t.s, 6, 26 * t.s);
      ctx.fillStyle = stage.id === 'barn' ? '#c96a1e' : '#d97b29';
      ctx.beginPath();
      ctx.arc(x, y - 34 * t.s, 18 * t.s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a33d';
      ctx.beginPath();
      ctx.arc(x - 10 * t.s, y - 26 * t.s, 9 * t.s, 0, Math.PI * 2);
      ctx.fill();
    }
    // The barn, far off, in the barn stage.
    if (stage.id === 'barn') {
      const bx = LOGICAL_W - ((this.scroll * 0.4) % 1400);
      ctx.fillStyle = '#a83c22';
      ctx.fillRect(bx, GROUND_Y - 120, 130, 120);
      ctx.fillStyle = '#7a2a16';
      ctx.beginPath();
      ctx.moveTo(bx - 10, GROUND_Y - 118);
      ctx.lineTo(bx + 65, GROUND_Y - 168);
      ctx.lineTo(bx + 140, GROUND_Y - 118);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e8d27a';
      ctx.fillRect(bx + 50, GROUND_Y - 60, 30, 60);
    }
  }

  drawKitchen(ctx, stage) {
    // Tiled wall.
    ctx.fillStyle = '#8a4a34';
    ctx.fillRect(0, 0, LOGICAL_W, GROUND_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 0; y < GROUND_Y; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(LOGICAL_W, y);
      ctx.stroke();
    }
    for (let x = -((this.scroll * 0.5) % 56); x < LOGICAL_W; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    // Hanging pots and a window with the farm outside.
    ctx.fillStyle = '#2b2b2e';
    for (const px of [120, 260, 700, 840]) {
      const x = px - ((this.scroll * 0.3) % 960);
      ctx.beginPath();
      ctx.arc(x < 0 ? x + 960 : x, 60, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect((x < 0 ? x + 960 : x) - 2, 30, 4, 16);
    }
    ctx.fillStyle = '#f7b733';
    ctx.fillRect(430, 60, 110, 120);
    ctx.strokeStyle = '#5d4030';
    ctx.lineWidth = 6;
    ctx.strokeRect(430, 60, 110, 120);
    ctx.beginPath();
    ctx.moveTo(485, 60); ctx.lineTo(485, 180);
    ctx.moveTo(430, 120); ctx.lineTo(540, 120);
    ctx.stroke();
    ctx.fillStyle = '#7a9a3f';
    ctx.fillRect(436, 150, 98, 24);
    // The oven glow from the far wall.
    ctx.fillStyle = 'rgba(255, 120, 30, 0.16)';
    ctx.fillRect(0, GROUND_Y - 190, LOGICAL_W, 190);
  }
}
