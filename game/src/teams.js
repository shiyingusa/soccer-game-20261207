// Harbor Lights Cup — the two teams and their players.
// Each side fields five: a keeper, two defenders, a midfielder and a forward,
// lined up in a 1-2-1 formation. Players carry stamina: sprinting drains it,
// and a tired player runs slower.

const Teams = {
  // Formation spots as shares of the pitch (x from the team's own goal).
  formation: [
    { role: 'GK', x: 0.05, y: 0.5 },
    { role: 'DF', x: 0.24, y: 0.28 },
    { role: 'DF', x: 0.24, y: 0.72 },
    { role: 'MF', x: 0.48, y: 0.5 },
    { role: 'FW', x: 0.68, y: 0.5 },
  ],

  makePlayer(team, index, number) {
    const spot = this.formation[index];
    const homeSide = team === 'home';
    const xShare = homeSide ? spot.x : 1 - spot.x;
    return {
      team,
      role: spot.role,
      number,
      x: CONFIG.wallMargin + xShare * (CONFIG.pitchWidth - 2 * CONFIG.wallMargin),
      y: CONFIG.wallMargin + spot.y * (CONFIG.pitchHeight - 2 * CONFIG.wallMargin),
      vx: 0,
      vy: 0,
      faceX: homeSide ? 1 : -1, // which way the player is looking
      faceY: 0,
      stamina: 100,
      sprinting: false,
      homeX: 0, // formation anchor, filled in by makeTeam
      homeY: 0,
      kickCooldown: 0,
    };
  },

  makeTeam(team) {
    const players = [];
    for (let i = 0; i < 5; i++) {
      const p = this.makePlayer(team, i, i + 1);
      p.homeX = p.x;
      p.homeY = p.y;
      players.push(p);
    }
    return players;
  },

  // Move a player toward a target point at a capped speed, spending stamina
  // when sprinting. Returns true when the target is reached.
  chase(player, tx, ty, dt, sprint) {
    const dx = tx - player.x;
    const dy = ty - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) {
      player.vx = 0;
      player.vy = 0;
      return true;
    }
    let top = CONFIG.walkSpeed;
    player.sprinting = false;
    if (sprint && player.stamina > 1) {
      top = CONFIG.sprintSpeed;
      player.sprinting = true;
      player.stamina = Math.max(0, player.stamina - CONFIG.sprintDrain * dt);
    } else {
      player.stamina = Math.min(100, player.stamina + CONFIG.staminaRegen * dt);
    }
    const tired = CONFIG.staminaMinFactor + (1 - CONFIG.staminaMinFactor) * (player.stamina / 100);
    top *= tired;
    const step = Math.min(dist, top * dt);
    player.vx = (dx / dist) * top;
    player.vy = (dy / dist) * top;
    player.x += (dx / dist) * step;
    player.y += (dy / dist) * step;
    player.faceX = dx / dist;
    player.faceY = dy / dist;
    return false;
  },

  // A player directly steering with a move vector (the human's player).
  steer(player, mx, my, dt, sprint) {
    if (mx === 0 && my === 0) {
      player.vx = 0;
      player.vy = 0;
      player.stamina = Math.min(100, player.stamina + CONFIG.staminaRegen * dt);
      player.sprinting = false;
      return;
    }
    let top = CONFIG.walkSpeed;
    player.sprinting = false;
    if (sprint && player.stamina > 1) {
      top = CONFIG.sprintSpeed;
      player.sprinting = true;
      player.stamina = Math.max(0, player.stamina - CONFIG.sprintDrain * dt);
    } else {
      player.stamina = Math.min(100, player.stamina + CONFIG.staminaRegen * dt);
    }
    const tired = CONFIG.staminaMinFactor + (1 - CONFIG.staminaMinFactor) * (player.stamina / 100);
    top *= tired;
    player.vx = mx * top;
    player.vy = my * top;
    player.x += mx * top * dt;
    player.y += my * top * dt;
    player.faceX = mx;
    player.faceY = my;
  },

  // The player on a team closest to the ball.
  nearestToBall(players, ball) {
    let best = players[0];
    let bestD = Infinity;
    for (const p of players) {
      const d = Physics.distToBall(p, ball);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  },

  // The keeper of a team.
  keeper(players) {
    return players[0];
  },
};
