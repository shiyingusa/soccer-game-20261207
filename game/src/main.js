// Harbor Lights Cup — boot and game loop.
// Sets up the canvas, starts the match in its title phase, and runs the
// loop at the display's refresh rate with a clamped delta.

const Main = {
  canvas: null,
  ctx: null,
  lastTime: 0,

  boot() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    Render.initCrowd();
    Input.init(this.canvas);
    Match.reset();
    Match.phase = 'title';
    this.lastTime = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      Match.update(dt);
      Render.draw(this.ctx, Match);
      Input.endFrame();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  },
};

// Screenshot and play-test hooks: the maker drives the match into a state
// (title, play, goal, full time) and the game renders it for real.
window.__soccer = {
  match: Match,
  start() {
    Match.startMatch();
    Match.phase = 'playing';
  },
  goal(side) {
    Match.onGoal(side);
  },
  fulltime(home, away) {
    Match.scoreHome = home;
    Match.scoreAway = away;
    Match.timeLeft = 0;
    Match.banner = null;
    Match.phase = 'fulltime';
  },
  setClock(seconds) {
    Match.timeLeft = seconds;
  },
};

window.addEventListener('DOMContentLoaded', () => Main.boot());
