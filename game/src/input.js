// Harbor Lights Cup — keyboard and mouse input.
// Tracks held keys, one-frame presses, and the mouse position over the canvas.

const Input = {
  keys: Object.create(null),
  pressed: Object.create(null),
  mouseX: 0,
  mouseY: 0,
  mouseDown: false,
  mouseClicked: false,

  init(canvas) {
    window.addEventListener('keydown', (event) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (!this.keys[key]) this.pressed[key] = true;
      this.keys[key] = true;
    });
    window.addEventListener('keyup', (event) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      this.keys[key] = false;
    });
    window.addEventListener('blur', () => {
      this.keys = Object.create(null);
    });
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * CONFIG.pitchWidth;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * CONFIG.pitchHeight;
    });
    canvas.addEventListener('mousedown', (event) => {
      if (event.button === 0) {
        this.mouseDown = true;
        this.mouseClicked = true;
      }
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
  },

  // True while the key is held down.
  down(...names) {
    return names.some((n) => !!this.keys[n]);
  },

  // True only on the frame the key went down.
  hit(...names) {
    return names.some((n) => !!this.pressed[n]);
  },

  // Movement vector from WASD or arrow keys, normalised.
  moveVector() {
    let x = 0;
    let y = 0;
    if (this.down('a', 'ArrowLeft')) x -= 1;
    if (this.down('d', 'ArrowRight')) x += 1;
    if (this.down('w', 'ArrowUp')) y -= 1;
    if (this.down('s', 'ArrowDown')) y += 1;
    const len = Math.hypot(x, y);
    if (len > 0) {
      x /= len;
      y /= len;
    }
    return { x, y };
  },

  // Call at the end of every frame so one-frame presses do not linger.
  endFrame() {
    this.pressed = Object.create(null);
    this.mouseClicked = false;
  },
};
