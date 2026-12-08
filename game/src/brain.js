// Harbor Lights Cup — the brains of every player the human does not control.
// The away side hunts the ball, presses, and shoots when it smells a goal.
// Home teammates hold their shape, offer passing lanes, and back the play up.
// Keepers guard the line and dive at fast shots.

const Brain = {
  // Which goal a team attacks: home attacks the right-hand goal.
  attackDir(team) {
    return team === 'home' ? 1 : -1;
  },

  goalX(team) {
    // The x of the goal a team defends.
    return team === 'home'
      ? CONFIG.wallMargin
      : CONFIG.pitchWidth - CONFIG.wallMargin;
  },

  targetGoalX(team) {
    return team === 'home'
      ? CONFIG.pitchWidth - CONFIG.wallMargin
      : CONFIG.wallMargin;
  },

  // Decide one AI player's movement and kicks for this frame.
  think(player, match, dt) {
    const ball = match.ball;
    const myTeam = player.team === 'home' ? match.home : match.away;
    const otherTeam = player.team === 'home' ? match.away : match.home;
    const attackX = this.targetGoalX(player.team);
    const defendX = this.goalX(player.team);
    const ballDir = this.attackDir(player.team);

    // The keeper never leaves the box: track the ball's height, dive at shots.
    if (player.role === 'GK') {
      const guardX = defendX + (player.team === 'home' ? 26 : -26);
      const guardY = CONFIG.pitchHeight / 2 + (ball.y - CONFIG.pitchHeight / 2) * 0.42;
      const shotComing =
        ball.lastTouchTeam !== player.team &&
        Math.abs(ball.vx) > 420 &&
        Math.sign(ball.vx) === -ballDir;
      if (shotComing && Math.abs(ball.x - defendX) < 320) {
        Teams.chase(player, ball.x, ball.y, dt, true);
      } else {
        Teams.chase(player, guardX, guardY, dt, false);
      }
      this.tryKick(player, match, dt, true);
      return;
    }

    const nearestMine = Teams.nearestToBall(myTeam, ball);
    const nearestTheirs = Teams.nearestToBall(otherTeam, ball);
    const iAmNearest = nearestMine === player;
    const ballLoose = ball.lastTouchTeam === null || Physics.distToBall(nearestTheirs, ball) > 60;

    if (iAmNearest && (ballLoose || ball.lastTouchTeam !== player.team)) {
      // Chase the ball down and press.
      const sprint = Physics.distToBall(player, ball) > 120;
      Teams.chase(player, ball.x, ball.y, dt, sprint);
      this.tryKick(player, match, dt, false);
      return;
    }

    if (ball.lastTouchTeam === player.team && iAmNearest) {
      // I have the ball: carry it forward, then pass or shoot.
      const aheadX = player.x + ballDir * 130;
      const aheadY = CONFIG.pitchHeight / 2 + (player.y - CONFIG.pitchHeight / 2) * 0.55;
      Teams.chase(player, aheadX, aheadY, dt, false);
      this.tryKick(player, match, dt, false);
      return;
    }

    // Off the ball: hold shape, drift toward the play, offer a lane.
    const anchorX = player.homeX + (ball.x - CONFIG.pitchWidth / 2) * 0.22;
    const anchorY = player.homeY + (ball.y - CONFIG.pitchHeight / 2) * 0.3;
    Teams.chase(player, anchorX, anchorY, dt, false);
  },

  // Kick the ball when it is at the player's feet.
  tryKick(player, match, dt, isKeeper) {
    const ball = match.ball;
    if (player.kickCooldown > 0) return;
    if (Physics.distToBall(player, ball) > CONFIG.kickRange + CONFIG.ballRadius) return;
    const dir = this.attackDir(player.team);
    const goalY = CONFIG.pitchHeight / 2;
    const distToGoal = Math.abs(this.targetGoalX(player.team) - player.x);

    if (isKeeper) {
      // Clear it long and safe, up the wing.
      const wing = player.y < CONFIG.pitchHeight / 2 ? -1 : 1;
      Physics.kick(ball, dir * 0.8, wing * 0.6, CONFIG.passSpeed * 1.1, player);
      player.kickCooldown = 0.45;
      AudioFX.thump();
      return;
    }

    if (distToGoal < 300) {
      // In range: shoot at the far post, power by distance.
      const aimY = goalY + (player.y < goalY ? -34 : 34);
      const power = CONFIG.shotMinSpeed + (1 - distToGoal / 300) * 240;
      Physics.kick(ball, this.targetGoalX(player.team) - player.x, aimY - player.y, power, player);
      player.kickCooldown = 0.6;
      AudioFX.thump();
      return;
    }

    // Further out: pass to the teammate furthest upfield, or dribble on.
    const mates = (player.team === 'home' ? match.home : match.away).filter((p) => p !== player);
    let bestMate = null;
    let bestScore = -Infinity;
    for (const mate of mates) {
      const forward = (mate.x - player.x) * dir;
      const score = forward - Math.abs(mate.y - player.y) * 0.4;
      if (forward > 30 && score > bestScore) {
        bestScore = score;
        bestMate = mate;
      }
    }
    if (bestMate && Math.random() < 0.6) {
      Physics.kick(ball, bestMate.x - player.x, bestMate.y - player.y, CONFIG.passSpeed, player);
      player.kickCooldown = 0.5;
      AudioFX.thump();
    } else {
      // Nudge it forward and keep running.
      Physics.kick(ball, dir, (Math.random() - 0.5) * 0.5, CONFIG.passSpeed * 0.7, player);
      player.kickCooldown = 0.35;
      AudioFX.thump();
    }
  },
};
