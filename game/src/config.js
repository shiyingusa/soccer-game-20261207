// Harbor Lights Cup — shared tuning numbers and team identity.
// One file holds every magic number so balancing the match means editing here.

const CONFIG = {
  // Pitch and canvas
  pitchWidth: 1000,
  pitchHeight: 640,
  goalMouth: 170, // vertical opening of each goal, centred on the pitch
  goalDepth: 26, // how far the net sticks out past the goal line
  wallMargin: 34, // green apron around the pitch inside the canvas

  // Match
  matchSeconds: 120, // a full match lasts two minutes
  kickoffPause: 0.9, // seconds frozen at kickoff before play resumes
  goalPause: 2.4, // seconds the GOAL banner stays up
  countdownSeconds: 3, // 3-2-1 before the opening kickoff

  // Players
  playerRadius: 14,
  walkSpeed: 205,
  sprintSpeed: 295,
  sprintDrain: 26, // stamina per second while sprinting
  staminaRegen: 14, // stamina per second while not sprinting
  staminaMinFactor: 0.72, // slowest a tired player moves, as a share of speed
  kickRange: 26, // how close a player must be to touch the ball
  passSpeed: 560,
  shotMinSpeed: 620,
  shotMaxSpeed: 980,
  shotChargeTime: 0.85, // seconds of holding to reach full power

  // Ball
  ballRadius: 7,
  ballFriction: 1.55, // velocity lost per second, as a share
  ballMaxSpeed: 1050,
  ballBounce: 0.62, // speed kept after a wall bounce

  // AI
  aiReaction: 0.12, // seconds between AI decisions
  keeperDiveSpeed: 420,
  tackleRange: 30,

  // Teams
  home: {
    name: 'Azure Rovers',
    short: 'AZR',
    shirt: '#2f7de1',
    shirtDark: '#1d5cb3',
    shorts: '#f4f6f8',
    skin: '#e8b98a',
  },
  away: {
    name: 'Ember Strikers',
    short: 'EMB',
    shirt: '#e14b32',
    shirtDark: '#b23420',
    shorts: '#20242a',
    skin: '#8a5a3b',
  },

  // Crowd
  crowdRows: 3,
  crowdCols: 46,
};
