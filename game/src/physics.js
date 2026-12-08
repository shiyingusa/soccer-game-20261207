// Harbor Lights Cup — ball and player physics.
// The ball rolls with friction, bounces off the walls, and goes in when it
// crosses a goal line inside the mouth. Players are soft circles: they push
// each other apart instead of passing through.

const Physics = {
  makeBall() {
    return {
      x: CONFIG.pitchWidth / 2,
      y: CONFIG.pitchHeight / 2,
      vx: 0,
      vy: 0,
      lastTouch: null, // the player object that last kicked it, or null
      lastTouchTeam: null,
    };
  },

  speed(ball) {
    return Math.hypot(ball.vx, ball.vy);
  },

  kick(ball, dirX, dirY, power, player) {
    const len = Math.hypot(dirX, dirY) || 1;
    ball.vx = (dirX / len) * power;
    ball.vy = (dirY / len) * power;
    ball.lastTouch = player;
    ball.lastTouchTeam = player ? player.team : null;
  },

  // One physics step. Returns 'home' or 'away' when a goal is scored.
  step(ball, players, dt) {
    // Roll with friction.
    const drag = Math.max(0, 1 - CONFIG.ballFriction * dt);
    ball.vx *= drag;
    ball.vy *= drag;
    const sp = this.speed(ball);
    if (sp > CONFIG.ballMaxSpeed) {
      ball.vx = (ball.vx / sp) * CONFIG.ballMaxSpeed;
      ball.vy = (ball.vy / sp) * CONFIG.ballMaxSpeed;
    }
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    const top = CONFIG.wallMargin;
    const bottom = CONFIG.pitchHeight - CONFIG.wallMargin;
    const left = CONFIG.wallMargin;
    const right = CONFIG.pitchWidth - CONFIG.wallMargin;
    const mouthTop = CONFIG.pitchHeight / 2 - CONFIG.goalMouth / 2;
    const mouthBottom = CONFIG.pitchHeight / 2 + CONFIG.goalMouth / 2;
    const r = CONFIG.ballRadius;

    // Top and bottom walls always bounce.
    if (ball.y < top + r) {
      ball.y = top + r;
      ball.vy = Math.abs(ball.vy) * CONFIG.ballBounce;
    } else if (ball.y > bottom - r) {
      ball.y = bottom - r;
      ball.vy = -Math.abs(ball.vy) * CONFIG.ballBounce;
    }

    // Side walls bounce unless the ball is inside a goal mouth. In the mouth
    // the ball rolls over the line and into the net: it is a goal the moment
    // its centre crosses the line. Once past the line the ball is in the net
    // and stays there until the kickoff; it is never bounced back out.
    const inMouth = ball.y > mouthTop && ball.y < mouthBottom;
    if (ball.x < left + r) {
      if (inMouth && ball.x < left) return 'away';
      if (!inMouth && ball.x >= left) {
        ball.x = left + r;
        ball.vx = Math.abs(ball.vx) * CONFIG.ballBounce;
      }
    } else if (ball.x > right - r) {
      if (inMouth && ball.x > right) return 'home';
      if (!inMouth && ball.x <= right) {
        ball.x = right - r;
        ball.vx = -Math.abs(ball.vx) * CONFIG.ballBounce;
      }
    }

    // Players push each other apart so nobody overlaps.
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        const a = players[i];
        const b = players[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const min = CONFIG.playerRadius * 2 - 2;
        if (dist > 0.01 && dist < min) {
          const push = (min - dist) / 2;
          const nx = dx / dist;
          const ny = dy / dist;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }

    // Keep every player inside the pitch.
    for (const p of players) {
      p.x = Math.max(left + CONFIG.playerRadius, Math.min(right - CONFIG.playerRadius, p.x));
      p.y = Math.max(top + CONFIG.playerRadius, Math.min(bottom - CONFIG.playerRadius, p.y));
    }
    return null;
  },

  // Distance from a player to the ball, centre to centre.
  distToBall(player, ball) {
    return Math.hypot(player.x - ball.x, player.y - ball.y);
  },
};
