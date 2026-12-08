// Harbor Lights Cup — the match itself.
// Owns the clock, the score, kickoffs, goal celebrations and the phases:
// title, countdown, playing, goal, fulltime. The human plays the ringed
// Rover; everyone else is driven by Brain.

const Match = {
  phase: 'title', // title | countdown | playing | goal | fulltime
  home: [],
  away: [],
  ball: null,
  controlled: null,
  scoreHome: 0,
  scoreAway: 0,
  timeLeft: CONFIG.matchSeconds,
  countdown: CONFIG.countdownSeconds,
  banner: null,
  bannerSub: '',
  bannerAge: 0,
  crowdJump: 0,
  charge: 0, // 0..1 shot charge while SPACE is held
  chargePlayer: null,
  pauseTimer: 0,
  aiTimer: 0,

  reset() {
    this.home = Teams.makeTeam('home');
    this.away = Teams.makeTeam('away');
    this.ball = Physics.makeBall();
    this.scoreHome = 0;
    this.scoreAway = 0;
    this.timeLeft = CONFIG.matchSeconds;
    this.banner = null;
    this.bannerSub = '';
    this.bannerAge = 0;
    this.crowdJump = 0;
    this.charge = 0;
    this.chargePlayer = null;
    this.controlled = Teams.nearestToBall(this.home, this.ball);
  },

  startMatch() {
    this.reset();
    this.phase = 'countdown';
    this.countdown = CONFIG.countdownSeconds;
    AudioFX.ensure();
  },

  kickoff() {
    // Everyone back to formation, ball dead centre.
    const freshHome = Teams.makeTeam('home');
    const freshAway = Teams.makeTeam('away');
    for (let i = 0; i < 5; i++) {
      Object.assign(this.home[i], freshHome[i]);
      Object.assign(this.away[i], freshAway[i]);
    }
    this.ball = Physics.makeBall();
    this.controlled = Teams.nearestToBall(this.home, this.ball);
    this.charge = 0;
    this.chargePlayer = null;
  },

  update(dt) {
    // Cooldowns tick down in every phase.
    for (const p of [...this.home, ...this.away]) {
      if (p.kickCooldown > 0) p.kickCooldown -= dt;
    }
    if (this.crowdJump > 0) this.crowdJump = Math.max(0, this.crowdJump - dt * 0.5);
    if (this.banner) {
      this.bannerAge += dt;
      if (this.bannerAge > CONFIG.goalPause) this.banner = null;
    }

    if (this.phase === 'title') {
      if (Input.hit('Enter') || Input.mouseClicked) this.startMatch();
      return;
    }
    if (this.phase === 'fulltime') {
      if (Input.hit('Enter') || Input.mouseClicked) this.startMatch();
      return;
    }
    if (this.phase === 'countdown') {
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this.phase = 'playing';
        AudioFX.whistle(1);
      }
      return;
    }
    if (this.phase === 'goal') {
      this.pauseTimer -= dt;
      // Ball keeps rolling into the net while the banner is up.
      Physics.step(this.ball, [...this.home, ...this.away], dt);
      if (this.pauseTimer <= 0) {
        this.kickoff();
        this.phase = 'playing';
      }
      return;
    }

    // Playing.
    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.banner = null;
      this.phase = 'fulltime';
      AudioFX.whistle(3);
      return;
    }

    this.updateHuman(dt);
    this.aiTimer -= dt;
    if (this.aiTimer <= 0) {
      this.aiTimer = CONFIG.aiReaction;
      for (const p of this.away) Brain.think(p, this, CONFIG.aiReaction);
      for (const p of this.home) {
        if (p !== this.controlled) Brain.think(p, this, CONFIG.aiReaction);
      }
    }

    const scorer = Physics.step(this.ball, [...this.home, ...this.away], dt);
    if (scorer) this.onGoal(scorer);
  },

  updateHuman(dt) {
    // Switch control with TAB, or take the Rover nearest the ball.
    if (Input.hit('Tab')) {
      const sorted = [...this.home].sort(
        (a, b) => Physics.distToBall(a, this.ball) - Physics.distToBall(b, this.ball),
      );
      const idx = sorted.indexOf(this.controlled);
      this.controlled = sorted[(idx + 1) % sorted.length];
    }
    // Auto-switch when the other side wins the ball back.
    if (this.ball.lastTouchTeam === 'away') {
      const nearest = Teams.nearestToBall(this.home, this.ball);
      if (nearest !== this.controlled && Physics.distToBall(nearest, this.ball) < 130) {
        this.controlled = nearest;
      }
    }

    const p = this.controlled;
    const mv = Input.moveVector();
    const sprint = Input.down('Shift');
    Teams.steer(p, mv.x, mv.y, dt, sprint);

    // Pass with X or a mouse click toward the click point.
    if (Input.hit('x') || Input.mouseClicked) {
      if (Physics.distToBall(p, this.ball) <= CONFIG.kickRange + CONFIG.ballRadius) {
        let tx;
        let ty;
        if (Input.mouseClicked) {
          tx = Input.mouseX;
          ty = Input.mouseY;
        } else {
          // Pass to the teammate furthest upfield in the facing direction.
          const dir = Brain.attackDir('home');
          let best = null;
          let bestScore = -Infinity;
          for (const mate of this.home) {
            if (mate === p) continue;
            const forward = (mate.x - p.x) * dir;
            const score = forward - Math.abs(mate.y - p.y) * 0.5;
            if (forward > 20 && score > bestScore) {
              bestScore = score;
              best = mate;
            }
          }
          if (!best) {
            best = Teams.nearestToBall(this.home.filter((q) => q !== p), this.ball);
          }
          tx = best.x;
          ty = best.y;
        }
        Physics.kick(this.ball, tx - p.x, ty - p.y, CONFIG.passSpeed, p);
        p.kickCooldown = 0.4;
        AudioFX.thump();
      }
    }

    // Shoot: hold SPACE to charge, release to strike at the goal.
    if (Input.down(' ')) {
      if (Physics.distToBall(p, this.ball) <= CONFIG.kickRange + CONFIG.ballRadius + 6) {
        this.charge = Math.min(1, this.charge + dt / CONFIG.shotChargeTime);
        this.chargePlayer = p;
      } else {
        this.charge = 0;
        this.chargePlayer = null;
      }
    } else if (this.charge > 0.05 && this.chargePlayer === p) {
      const goalX = Brain.targetGoalX('home');
      const goalY = CONFIG.pitchHeight / 2;
      // Aim for the far post: away from the keeper, into the corner.
      const aimY = goalY + (p.y < goalY ? 1 : -1) * (55 + Math.random() * 20);
      const power = CONFIG.shotMinSpeed + this.charge * (CONFIG.shotMaxSpeed - CONFIG.shotMinSpeed);
      Physics.kick(this.ball, goalX - p.x, aimY - p.y, power, p);
      p.kickCooldown = 0.5;
      AudioFX.thump();
      this.charge = 0;
      this.chargePlayer = null;
    } else {
      this.charge = 0;
      this.chargePlayer = null;
    }

    // Tackle: bumping the ball carrier loose is handled by proximity kicks.
    if (p.kickCooldown <= 0 && Physics.distToBall(p, this.ball) <= CONFIG.kickRange + CONFIG.ballRadius) {
      if (this.ball.lastTouchTeam === 'away') {
        Physics.kick(this.ball, Brain.attackDir('home') * 0.7, (Math.random() - 0.5) * 0.8, CONFIG.passSpeed * 0.8, p);
        p.kickCooldown = 0.5;
        AudioFX.thump();
      }
    }
  },

  onGoal(scorer) {
    if (scorer === 'home') {
      this.scoreHome += 1;
      this.banner = 'GOAL!';
      this.bannerSub = 'Azure Rovers strike under the lights';
    } else {
      this.scoreAway += 1;
      this.banner = 'GOAL!';
      this.bannerSub = 'Ember Strikers find the net';
    }
    this.bannerAge = 0;
    this.crowdJump = 1;
    this.phase = 'goal';
    this.pauseTimer = CONFIG.goalPause;
    AudioFX.cheer();
    AudioFX.whistle(1);
  },
};
