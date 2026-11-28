// The farmer: a chaser with a position, not a script. He closes in while the
// turkey runs, lunges forward on every stumble, falls back on dashes and
// corn, stops to SEARCH a haystack the turkey hides in, and speeds up in the
// kitchen (CORNER) because dinner is nearly served.
import { FARMER, PALETTE } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = FARMER.startX;
    this.state = 'chase'; // chase | search | corner
    this.searchTimer = 0;
    this.walkPhase = 0;
    this.spottedFlash = 0;
    this.armSwing = 0;
  }

  gain(amount) {
    this.x += amount;
  }

  update(turkey, stageId, sfx) {
    this.walkPhase += 0.18;
    if (this.spottedFlash > 0) this.spottedFlash--;

    if (this.state === 'search') {
      this.searchTimer--;
      if (this.searchTimer <= 0) {
        this.state = stageId === 'kitchen' ? 'corner' : 'chase';
      }
      return;
    }

    const boost = this.state === 'corner' ? FARMER.kitchenBoost : 0;
    this.x += FARMER.baseGain + boost;

    // The turkey's dash and corn push him back; a stumble pulls him close.
    if (turkey.dashTimer > 0) this.x -= FARMER.dashLoss / 10;
    if (turkey.stumble > 0) this.x += 0.4;

    if (stageId === 'kitchen' && this.state !== 'corner') {
      this.state = 'corner';
    }
  }

  startSearch(sfx) {
    this.state = 'search';
    this.searchTimer = FARMER.searchTime;
    this.x -= FARMER.hideLoss;
    if (this.x < FARMER.startX) this.x = FARMER.startX;
    sfx.hide();
  }

  get caught() {
    return this.x >= FARMER.catchX;
  }

  get closeness() {
    // 0 = far away, 1 = about to grab the turkey.
    return Math.max(0, Math.min(1, (this.x - FARMER.startX) / (FARMER.catchX - FARMER.startX)));
  }

  draw(ctx, groundY) {
    if (this.x < -80) return;
    const swing = Math.sin(this.walkPhase) * 6;
    const hurry = this.state === 'corner';
    ctx.save();
    ctx.translate(this.x, groundY);
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -62, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-13, -76, 26, 15);
    // Head.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -52, 11, 0, Math.PI * 2);
    ctx.fill();
    // Angry eyes + moustache.
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(4, -54, 1.8, 0, Math.PI * 2);
    ctx.arc(9, -54, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -46);
    ctx.lineTo(12, -46);
    ctx.stroke();
    // Shirt + overalls.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-13, -42, 26, 22);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-11, -24, 22, 24);
    // Arms reaching forward, grabbing.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(10, -36);
    ctx.lineTo(30 + (hurry ? 6 : 0), -30 + swing * 0.3);
    ctx.moveTo(10, -30);
    ctx.lineTo(28, -20 + swing * 0.3);
    ctx.stroke();
    // Legs mid-stride.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-5 + swing, -22);
    ctx.moveTo(5, 0);
    ctx.lineTo(5 - swing, -22);
    ctx.stroke();
    ctx.restore();

    // "!" when he is close enough to smell dinner.
    if (this.closeness > 0.72) {
      ctx.save();
      ctx.fillStyle = '#ff5a3c';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', this.x + 34, groundY - 84 + Math.sin(this.walkPhase * 2) * 3);
      ctx.restore();
    }
  }
}
