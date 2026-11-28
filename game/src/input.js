// Keyboard + mouse input. Keys report held state; `pressed()` reports an
// edge (true once per physical press) so jump and dash never auto-repeat.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressedKeys = new Set();
    this.mouse = { x: 0, y: 0, clicked: false, down: false };
    this.onFirstGesture = null;

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }
      if (!this.keys.has(e.code)) this.pressedKeys.add(e.code);
      this.keys.add(e.code);
      this.gesture();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
      this.mouse.clicked = true;
      this.mouse.down = true;
      this.gesture();
    });
    window.addEventListener('pointerup', () => { this.mouse.down = false; });
  }

  gesture() {
    if (this.onFirstGesture) {
      const fn = this.onFirstGesture;
      this.onFirstGesture = null;
      fn();
    }
  }

  held(code) { return this.keys.has(code); }

  pressed(code) {
    if (this.pressedKeys.has(code)) {
      this.pressedKeys.delete(code);
      return true;
    }
    return false;
  }

  jumpPressed() {
    return this.pressed('Space') || this.pressed('ArrowUp') || this.pressed('KeyW') || this.mouse.clicked;
  }

  dashPressed() {
    return this.pressed('ShiftLeft') || this.pressed('ShiftRight') || this.pressed('KeyX');
  }

  slideHeld() {
    return this.held('ArrowDown') || this.held('KeyS');
  }

  anyPressed() {
    return this.pressedKeys.size > 0 || this.mouse.clicked;
  }

  clickPos(scale) {
    // Convert a canvas click into logical coordinates.
    const p = { x: this.mouse.x / scale, y: this.mouse.y / scale };
    this.mouse.clicked = false;
    return p;
  }

  endFrame() {
    this.pressedKeys.clear();
    this.mouse.clicked = false;
  }
}
