// Harbor Lights Cup — everything the eye sees.
// A striped green pitch with marked areas, two goals with nets, a crowd that
// jumps when a goal goes in, readable kits, a ball that stays visible at
// speed, and the scoreboard, clock and banners drawn on the canvas.

const Render = {
  crowd: [],

  initCrowd() {
    this.crowd = [];
    const cols = CONFIG.crowdCols;
    for (let row = 0; row < CONFIG.crowdRows; row++) {
      for (let i = 0; i < cols; i++) {
        const palette = ['#f2c14e', '#e2574c', '#4e9af2', '#f2f2f2', '#7bc96f', '#c86fd1'];
        this.crowd.push({
          x: 30 + (i + 0.5) * ((CONFIG.pitchWidth - 60) / cols),
          topRow: row,
          bottomRow: row,
          color: palette[(row * cols + i) % palette.length],
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  },

  draw(ctx, match) {
    this.drawStands(ctx, match);
    this.drawPitch(ctx);
    this.drawGoals(ctx);
    for (const p of [...match.home, ...match.away]) this.drawPlayer(ctx, p, match);
    this.drawBall(ctx, match.ball, match);
    this.drawHud(ctx, match);
    if (match.banner) this.drawBanner(ctx, match);
    if (match.phase === 'title') this.drawTitle(ctx, match);
    if (match.phase === 'countdown') this.drawCountdown(ctx, match);
    if (match.phase === 'fulltime') this.drawFullTime(ctx, match);
  },

  drawStands(ctx, match) {
    ctx.fillStyle = '#1d2733';
    ctx.fillRect(0, 0, CONFIG.pitchWidth, CONFIG.pitchHeight);
    const excitement = match.crowdJump > 0 ? match.crowdJump : 0;
    for (const fan of this.crowd) {
      const jump = excitement > 0 ? Math.abs(Math.sin(fan.phase + performance.now() / 90)) * 9 * excitement : 0;
      ctx.fillStyle = fan.color;
      // Top stand.
      ctx.beginPath();
      ctx.arc(fan.x, 12 + fan.topRow * 9 - jump, 3.4, 0, Math.PI * 2);
      ctx.fill();
      // Bottom stand.
      ctx.beginPath();
      ctx.arc(fan.x, CONFIG.pitchHeight - 12 - fan.bottomRow * 9 - jump, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stand boards.
    ctx.fillStyle = '#28323f';
    ctx.fillRect(0, 30, CONFIG.pitchWidth, 4);
    ctx.fillRect(0, CONFIG.pitchHeight - 34, CONFIG.pitchWidth, 4);
  },

  drawPitch(ctx) {
    const m = CONFIG.wallMargin;
    const w = CONFIG.pitchWidth - 2 * m;
    const h = CONFIG.pitchHeight - 2 * m;
    // Mow stripes.
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#3d9e4d' : '#379347';
      ctx.fillRect(m + (i * w) / 10, m, w / 10, h);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.5;
    // Boundary.
    ctx.strokeRect(m, m, w, h);
    // Halfway line and centre circle.
    ctx.beginPath();
    ctx.moveTo(CONFIG.pitchWidth / 2, m);
    ctx.lineTo(CONFIG.pitchWidth / 2, m + h);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(CONFIG.pitchWidth / 2, CONFIG.pitchHeight / 2, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(CONFIG.pitchWidth / 2, CONFIG.pitchHeight / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Penalty boxes and six-yard boxes, both ends.
    for (const side of [0, 1]) {
      const x0 = side === 0 ? m : CONFIG.pitchWidth - m;
      const dir = side === 0 ? 1 : -1;
      ctx.strokeRect(side === 0 ? x0 : x0 - 118, CONFIG.pitchHeight / 2 - 118, 118, 236);
      ctx.strokeRect(side === 0 ? x0 : x0 - 52, CONFIG.pitchHeight / 2 - 62, 52, 124);
      // Penalty spot.
      ctx.beginPath();
      ctx.arc(x0 + dir * 82, CONFIG.pitchHeight / 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
      // Corner arcs: quarter circles inside the pitch only.
      const corners = [
        { x: m, y: m, from: 0, to: Math.PI / 2 },
        { x: CONFIG.pitchWidth - m, y: m, from: Math.PI / 2, to: Math.PI },
        { x: m, y: m + h, from: -Math.PI / 2, to: 0 },
        { x: CONFIG.pitchWidth - m, y: m + h, from: Math.PI, to: Math.PI * 1.5 },
      ];
      for (const c of corners) {
        ctx.beginPath();
        ctx.arc(c.x, c.y, 14, c.from, c.to);
        ctx.stroke();
      }
    }
  },

  drawGoals(ctx) {
    const m = CONFIG.wallMargin;
    const top = CONFIG.pitchHeight / 2 - CONFIG.goalMouth / 2;
    const d = CONFIG.goalDepth;
    for (const side of [0, 1]) {
      const x = side === 0 ? m : CONFIG.pitchWidth - m;
      const out = side === 0 ? -d : d;
      // Net.
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(Math.min(x, x + out), top, d, CONFIG.goalMouth);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x + (out * i) / 4, top);
        ctx.lineTo(x + (out * i) / 4, top + CONFIG.goalMouth);
        ctx.stroke();
      }
      // Posts and crossbar.
      ctx.fillStyle = '#f8f8f8';
      ctx.fillRect(x - 3, top - 4, 6, CONFIG.goalMouth + 8);
    }
  },

  drawPlayer(ctx, p, match) {
    const team = p.team === 'home' ? CONFIG.home : CONFIG.away;
    const controlled = match.controlled === p;
    // Ring under the human's player so it is always findable.
    if (controlled) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, CONFIG.playerRadius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(p.x + 3, p.y + 9, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body: shirt circle with a darker band, then head.
    ctx.fillStyle = team.shirt;
    ctx.beginPath();
    ctx.arc(p.x, p.y, CONFIG.playerRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = team.shirtDark;
    ctx.beginPath();
    ctx.arc(p.x, p.y + 5, CONFIG.playerRadius - 1, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = team.skin;
    ctx.beginPath();
    ctx.arc(p.x + p.faceX * 3, p.y + p.faceY * 3 - 4, 6.5, 0, Math.PI * 2);
    ctx.fill();
    // Number.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(p.number), p.x, p.y + 4);
    // Stamina tick above a sprinting player.
    if (p.sprinting) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(p.x - 12, p.y - CONFIG.playerRadius - 9, 24, 4);
      ctx.fillStyle = p.stamina > 30 ? '#ffd94d' : '#ff5a3c';
      ctx.fillRect(p.x - 12, p.y - CONFIG.playerRadius - 9, 24 * (p.stamina / 100), 4);
    }
  },

  drawBall(ctx, ball, match) {
    // Motion trail so the ball reads at speed.
    const sp = Physics.speed(ball);
    if (sp > 200) {
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ball.x - (ball.vx / sp) * 26, ball.y - (ball.vy / sp) * 26);
      ctx.lineTo(ball.x, ball.y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(ball.x + 2, ball.y + 6, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fdfdfd';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, CONFIG.ballRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(ball.x - 1.5, ball.y - 1, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ball.x + 2.5, ball.y + 2.5, 1.6, 0, Math.PI * 2);
    ctx.fill();
  },

  drawHud(ctx, match) {
    const cx = CONFIG.pitchWidth / 2;
    // Scoreboard pill.
    ctx.fillStyle = 'rgba(10,16,24,0.88)';
    this.roundRect(ctx, cx - 190, 44, 380, 44, 10);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = CONFIG.home.shirt;
    ctx.fillText('AZR', cx - 128, 66);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${match.scoreHome}  :  ${match.scoreAway}`, cx - 42, 66);
    ctx.fillStyle = CONFIG.away.shirt;
    ctx.fillText('EMB', cx + 128, 66);
    // Clock.
    ctx.font = 'bold 17px monospace';
    ctx.fillStyle = '#ffd94d';
    const left = Math.max(0, Math.ceil(match.timeLeft));
    const mm = String(Math.floor(left / 60)).padStart(2, '0');
    const ss = String(left % 60).padStart(2, '0');
    ctx.fillText(`${mm}:${ss}`, cx + 58, 66);
    // Shot-charge bar under the scoreboard while the player winds up.
    if (match.charge > 0.02) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(cx - 80, 94, 160, 9);
      ctx.fillStyle = match.charge > 0.75 ? '#ff5a3c' : '#ffd94d';
      ctx.fillRect(cx - 80, 94, 160 * match.charge, 9);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('SHOT POWER', cx, 112);
    }
    // Bottom hint bar.
    ctx.fillStyle = 'rgba(10,16,24,0.7)';
    this.roundRect(ctx, cx - 260, CONFIG.pitchHeight - 52, 520, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#dfe6ee';
    ctx.font = '13px sans-serif';
    ctx.fillText('Move: WASD / Arrows    Pass: X or click    Shoot: hold SPACE    Sprint: SHIFT    Switch: TAB', cx, CONFIG.pitchHeight - 39);
  },

  drawBanner(ctx, match) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, match.bannerAge * 4);
    ctx.fillStyle = 'rgba(10,16,24,0.82)';
    this.roundRect(ctx, CONFIG.pitchWidth / 2 - 230, CONFIG.pitchHeight / 2 - 52, 460, 88, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(match.banner, CONFIG.pitchWidth / 2, CONFIG.pitchHeight / 2 - 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px sans-serif';
    ctx.fillText(match.bannerSub || '', CONFIG.pitchWidth / 2, CONFIG.pitchHeight / 2 + 28);
    ctx.restore();
  },

  drawTitle(ctx, match) {
    ctx.fillStyle = 'rgba(8,14,22,0.72)';
    ctx.fillRect(0, 0, CONFIG.pitchWidth, CONFIG.pitchHeight);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('HARBOR LIGHTS CUP', CONFIG.pitchWidth / 2, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px sans-serif';
    ctx.fillText('Azure Rovers  vs  Ember Strikers', CONFIG.pitchWidth / 2, 258);
    ctx.font = '17px sans-serif';
    ctx.fillStyle = '#c9d4e0';
    ctx.fillText('Five-a-side arcade soccer. Two minutes, one cup. Outscore the Ember Strikers.', CONFIG.pitchWidth / 2, 296);
    ctx.fillText('You play the ringed Rover in blue. Pass with X or a click, shoot by holding SPACE.', CONFIG.pitchWidth / 2, 322);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Press ENTER or click to kick off', CONFIG.pitchWidth / 2, 400);
    ctx.fillStyle = '#8fa3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Sprint with SHIFT — watch the stamina bar. TAB switches to another Rover.', CONFIG.pitchWidth / 2, 436);
  },

  drawCountdown(ctx, match) {
    const n = Math.ceil(match.countdown);
    ctx.fillStyle = 'rgba(8,14,22,0.45)';
    ctx.fillRect(0, 0, CONFIG.pitchWidth, CONFIG.pitchHeight);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 110px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), CONFIG.pitchWidth / 2, CONFIG.pitchHeight / 2 - 10);
  },

  drawFullTime(ctx, match) {
    ctx.fillStyle = 'rgba(8,14,22,0.78)';
    ctx.fillRect(0, 0, CONFIG.pitchWidth, CONFIG.pitchHeight);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 58px sans-serif';
    ctx.fillText('FULL TIME', CONFIG.pitchWidth / 2, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(`Azure Rovers  ${match.scoreHome} — ${match.scoreAway}  Ember Strikers`, CONFIG.pitchWidth / 2, 272);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = match.scoreHome > match.scoreAway ? '#8fe388' : match.scoreHome < match.scoreAway ? '#ff8a70' : '#c9d4e0';
    const verdict =
      match.scoreHome > match.scoreAway
        ? 'The Rovers lift the Harbor Lights Cup!'
        : match.scoreHome < match.scoreAway
          ? 'The Strikers take the cup this time.'
          : 'Dead level — a draw under the lights.';
    ctx.fillText(verdict, CONFIG.pitchWidth / 2, 322);
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press ENTER to play again', CONFIG.pitchWidth / 2, 400);
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
};
