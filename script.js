const canvas = document.querySelector('#forge-canvas');
const context = canvas.getContext('2d');
const titleCanvas = document.querySelector('#title-canvas');
const titleContext = titleCanvas.getContext('2d');
const titleScreen = document.querySelector('#title-screen');
const gameScreen = document.querySelector('#game-screen');
const startButton = document.querySelector('#start-button');
const levelSelect = document.querySelector('#level-select');
const endScreen = document.querySelector('#end-screen');
const endKicker = document.querySelector('#end-kicker');
const endTitle = document.querySelector('#end-title');
const endMessage = document.querySelector('#end-message');
const endRestartButton = document.querySelector('#end-restart-button');
const endLevelSelectButton = document.querySelector('#end-level-select-button');
const restartButton = document.querySelector('#restart-button');
const inGameLevelSelectButton = document.querySelector('#in-game-level-select-button');
const temperatureValue = document.querySelector('#temperature-value');
const meterTemperature = document.querySelector('#meter-temperature');
const kilnMeter = document.querySelector('#kiln-meter');
const kilnMeterFill = document.querySelector('#kiln-meter-fill');
const coreStabilityValue = document.querySelector('#core-stability-value');
const coreStabilityMeter = document.querySelector('#core-stability-meter');
const coreStabilityFill = document.querySelector('#core-stability-fill');
const coreStabilityStatus = document.querySelector('#core-stability-status');
const retryButton = document.querySelector('#retry-button');
const heatStatus = document.querySelector('#heat-status');
const gravityDirectionValue = document.querySelector('#gravity-direction');
const gravityActionCount = document.querySelector('#gravity-action-count');
const currentLevelValue = document.querySelector('#current-level-value');
const validActionValue = document.querySelector('#valid-action-value');
const statusMark = document.querySelector('#status-mark');
const stokeButton = document.querySelector('#stoke-button');
const matchFeedback = document.querySelector('#match-feedback');
const levelInstruction = document.querySelector('#level-instruction');
const filamentChoiceButtons = [...document.querySelectorAll('.filament-choice')];
const targetNodeElements = [...document.querySelectorAll('.target-node')];
const targetColorElements = [...document.querySelectorAll('.target-node-value strong')];
const targetColorMarks = [...document.querySelectorAll('.target-color-mark')];
const levelTargets = {
  1: [2, 0],
  2: [1, 3, 2],
  3: [0, 1, 2, 3],
  4: [3, 1, 0, 2, 1],
  5: [2, 0, 3, 1, 2, 0],
  6: [1, 3, 0, 2, 3, 1, 0],
  7: [0, 2, 1, 3, 0, 1, 2, 3],
  8: [3, 0, 2, 1, 3, 2, 0, 1, 2],
  9: [1, 3, 0, 2, 1, 0, 3, 2, 0, 1],
  10: [2, 0, 3, 1, 2, 1, 0, 3, 1, 2, 0, 3],
};
const levelInstructions = {
  1: 'LEVEL 1 · MATCH THE COLORS',
  2: 'LEVEL 2 · MATCH COLORS · GRAVITY ROTATES',
  3: 'LEVEL 3 · ACTIVATE PYROMETER FOR EACH READING',
  4: 'LEVEL 4 · ANNEX RUN · FIVE READINGS',
  5: 'LEVEL 5 · COOLING GALLERY · SIX READINGS',
  6: 'LEVEL 6 · UPPER FOUNDRY · SEVEN READINGS',
  7: 'LEVEL 7 · MASTER FORGE · STOKE BETWEEN READINGS',
  8: 'LEVEL 8 · SLAG VAULT · NINE READINGS',
  9: 'LEVEL 9 · TWIN-FURNACE HALL · TEN READINGS',
  10: 'LEVEL 10 · CROWN FORGE · TWELVE READINGS',
};
const levelRules = {
  1: { turnEvery: 0, draftCount: 0, pyrometerEachRead: false, stokeBetweenReads: false },
  2: { turnEvery: 5, draftCount: 2, pyrometerEachRead: false, stokeBetweenReads: false },
  3: { turnEvery: 5, draftCount: 3, pyrometerEachRead: true, stokeBetweenReads: false },
  4: { turnEvery: 4, draftCount: 3, pyrometerEachRead: true, stokeBetweenReads: false },
  5: { turnEvery: 4, draftCount: 4, pyrometerEachRead: true, stokeBetweenReads: false },
  6: { turnEvery: 3, draftCount: 5, pyrometerEachRead: true, stokeBetweenReads: false },
  7: { turnEvery: 2, draftCount: 5, pyrometerEachRead: true, stokeBetweenReads: true },
  8: { turnEvery: 2, draftCount: 6, pyrometerEachRead: true, stokeBetweenReads: false },
  9: { turnEvery: 2, draftCount: 7, pyrometerEachRead: true, stokeBetweenReads: true },
  10: { turnEvery: 1, draftCount: 8, pyrometerEachRead: true, stokeBetweenReads: true },
};
const pyrometerFilaments = [
  { name: 'RED', color: '#ff463d', glow: '#ff2d22' },
  { name: 'BLUE', color: '#52bdff', glow: '#188fff' },
  { name: 'YELLOW', color: '#ffd64a', glow: '#ffb51c' },
  { name: 'GREEN', color: '#70f09a', glow: '#30d86d' },
];
const MIN_KILN_TEMPERATURE = 350;
const MAX_KILN_TEMPERATURE = 1050;
const gravityDirections = [
  { label: 'DOWN', arrow: '↓', x: 0, y: 1 },
  { label: 'LEFT', arrow: '←', x: -1, y: 0 },
  { label: 'UP', arrow: '↑', x: 0, y: -1 },
  { label: 'RIGHT', arrow: '→', x: 1, y: 0 },
];
const charcoalDrafts = [
  { lane: 0.78, amplitude: 0.27, speed: 0.00048, phase: 0, radius: 18 },
  { lane: 0.9, amplitude: 0.3, speed: 0.00036, phase: 2.4, radius: 16 },
];

const state = {
  temperature: 680,
  lastTime: 0,
  stokeUntil: 0,
  sparks: [],
  gameStarted: false,
  pyrometerActive: false,
  selectedFilament: 0,
  targetFilaments: [...levelTargets[1]],
  matchedNodes: [false, false],
  kilnRegulated: false,
  coreStability: 100,
  coresFailed: false,
  gameWon: false,
  validActions: 0,
  gravityDirection: 0,
  level: 1,
  levelStartedAt: 0,
  matchScore: 0,
  matchFeedback: 'MATCH THE COLORS IN ORDER',
  matchResult: '',
  needsStoke: false,
  player: {
    x: 0.77,
    y: 0.93,
    velocityX: 0,
    velocityY: 0,
    facing: 1,
    keys: new Set(),
  },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
let gameLoopFrame = 0;
let titleLoopFrame = 0;
let titleHideTimer = 0;

function updateGravityHud() {
  const direction = gravityDirections[state.gravityDirection];
  const turnEvery = levelRules[state.level].turnEvery;
  const actionsUntilTurn = turnEvery ? turnEvery - (state.validActions % turnEvery) : 0;
  gravityDirectionValue.textContent = `${direction.arrow} ${direction.label}`;
  gravityActionCount.textContent = turnEvery ? `TURN IN ${actionsUntilTurn}` : 'ROTATION OFF';
  validActionValue.textContent = String(state.validActions);
  currentLevelValue.textContent = String(state.level).padStart(2, '0');
}

function registerPlayerAction() {
  if (!state.gameStarted || state.coresFailed) return;

  state.validActions += 1;
  const turnEvery = levelRules[state.level].turnEvery;
  if (turnEvery && state.validActions % turnEvery === 0) {
    state.gravityDirection = (state.gravityDirection + 1) % gravityDirections.length;
    state.player.velocityX = 0;
    state.player.velocityY = 0;
  }
  updateGravityHud();
}

function resizeCanvas(targetCanvas = canvas, targetContext = context) {
  const bounds = targetCanvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  targetCanvas.width = Math.round(bounds.width * pixelRatio);
  targetCanvas.height = Math.round(bounds.height * pixelRatio);
  targetContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function drawForge(time, targetCanvas = canvas, drawingContext = context) {
  const width = targetCanvas.clientWidth;
  const height = targetCanvas.clientHeight;
  const heat = clamp((state.temperature - 500) / 600, 0, 1);
  drawingContext.clearRect(0, 0, width, height);

  const wall = drawingContext.createLinearGradient(0, 0, 0, height);
  wall.addColorStop(0, '#282725');
  wall.addColorStop(0.62, '#191a18');
  wall.addColorStop(1, '#10110f');
  drawingContext.fillStyle = wall;
  drawingContext.fillRect(0, 0, width, height);

  drawBrickwork(width, height, drawingContext);
  drawWallDecor(width, height, drawingContext);
  drawRoomVariant(width, height, drawingContext);
  drawRoomFloor(width, height, drawingContext);
  drawHood(width, height, drawingContext);
  drawPyrometer(width, height, time, drawingContext);
  drawCoalBed(width, height, heat, time, drawingContext);
  drawKilnCores(width, height, time, drawingContext);
  drawBellows(width, height, drawingContext);
  drawAnvil(width, height, drawingContext);
  drawCharcoalDrafts(width, height, time, drawingContext);
  drawBlacksmith(width, height, time, drawingContext);
  drawSparks(width, height, time, drawingContext);
}

function drawRoomVariant(width, height, drawingContext) {
  if (state.level < 4) return;

  drawingContext.save();
  drawingContext.lineWidth = Math.max(3, width * 0.008);
  if (state.level === 4) {
    drawingContext.fillStyle = '#10191d';
    drawingContext.fillRect(width * 0.08, height * 0.18, width * 0.84, height * 0.45);
    drawingContext.fillStyle = '#31434a';
    drawingContext.fillRect(width * 0.1, height * 0.2, width * 0.8, height * 0.42);
    drawingContext.fillStyle = '#1b272a';
    drawingContext.fillRect(width * 0.13, height * 0.23, width * 0.74, height * 0.37);
    drawingContext.strokeStyle = '#78909b88';
    drawingContext.beginPath();
    drawingContext.moveTo(width * 0.08, height * 0.04);
    drawingContext.lineTo(width * 0.08, height * 0.62);
    drawingContext.lineTo(width * 0.92, height * 0.62);
    drawingContext.lineTo(width * 0.92, height * 0.04);
    drawingContext.moveTo(width * 0.08, height * 0.24);
    drawingContext.lineTo(width * 0.92, height * 0.24);
    drawingContext.stroke();
    for (const x of [0.16, 0.84]) {
      drawingContext.fillStyle = '#39474a';
      drawingContext.fillRect(width * x - 9, height * 0.27, 18, height * 0.35);
    }
  } else if (state.level === 5) {
    drawingContext.fillStyle = '#102b30';
    drawingContext.fillRect(width * 0.08, height * 0.18, width * 0.84, height * 0.45);
    drawingContext.fillStyle = '#37646a';
    drawingContext.fillRect(width * 0.1, height * 0.2, width * 0.8, height * 0.42);
    drawingContext.fillStyle = '#14272b';
    drawingContext.fillRect(width * 0.13, height * 0.23, width * 0.74, height * 0.37);
    drawingContext.fillStyle = '#183c42';
    drawingContext.fillRect(0, height * 0.62, width, height * 0.06);
    drawingContext.fillStyle = '#43949a55';
    for (let index = 0; index < 8; index += 1) {
      const x = width * index / 8;
      drawingContext.fillRect(x, height * 0.63, width / 16, height * 0.035);
    }
    drawingContext.fillStyle = '#263a3b';
    for (const x of [0.1, 0.9]) {
      drawingContext.fillRect(width * x, height * 0.2, width * 0.035, height * 0.44);
      drawingContext.fillRect(width * (x - 0.025), height * 0.2, width * 0.085, height * 0.035);
    }
  } else if (state.level === 6) {
    drawingContext.fillStyle = '#161716';
    drawingContext.fillRect(width * 0.08, 0, width * 0.84, height * 0.62);
    drawingContext.strokeStyle = '#8e775a99';
    drawingContext.beginPath();
    drawingContext.moveTo(width * 0.12, 0);
    drawingContext.lineTo(width * 0.12, height * 0.35);
    drawingContext.lineTo(width * 0.88, height * 0.35);
    drawingContext.lineTo(width * 0.88, 0);
    drawingContext.moveTo(width * 0.12, height * 0.35);
    drawingContext.lineTo(width * 0.2, height * 0.53);
    drawingContext.moveTo(width * 0.88, height * 0.35);
    drawingContext.lineTo(width * 0.8, height * 0.53);
    drawingContext.stroke();
    drawingContext.fillStyle = '#202423';
    drawingContext.fillRect(width * 0.06, height * 0.52, width * 0.12, height * 0.11);
    drawingContext.fillRect(width * 0.82, height * 0.52, width * 0.12, height * 0.11);
    for (const x of [0.24, 0.76]) {
      drawingContext.strokeStyle = '#b0956d';
      drawingContext.lineWidth = 2;
      drawingContext.beginPath();
      drawingContext.moveTo(width * x, 0);
      drawingContext.lineTo(width * x, height * 0.22);
      drawingContext.stroke();
      drawingContext.fillStyle = '#7a776c';
      drawingContext.fillRect(width * x - 14, height * 0.2, 28, 7);
    }
  } else if (state.level === 7) {
    drawingContext.fillStyle = '#1b1611';
    drawingContext.fillRect(width * 0.1, 0, width * 0.8, height * 0.66);
    drawingContext.strokeStyle = '#ba976a99';
    drawingContext.lineWidth = Math.max(5, width * 0.012);
    drawingContext.beginPath();
    drawingContext.moveTo(width * 0.13, height * 0.64);
    drawingContext.lineTo(width * 0.13, height * 0.27);
    drawingContext.quadraticCurveTo(width * 0.5, -height * 0.15, width * 0.87, height * 0.27);
    drawingContext.lineTo(width * 0.87, height * 0.64);
    drawingContext.stroke();
    drawingContext.fillStyle = '#25201a';
    drawingContext.fillRect(width * 0.08, height * 0.58, width * 0.84, height * 0.055);
    drawingContext.fillStyle = '#d5a767';
    for (let index = 0; index < 7; index += 1) {
      const x = width * (0.2 + index * 0.1);
      drawingContext.fillRect(x, height * 0.11, 3, height * 0.14);
    }
  } else if (state.level === 8) {
    drawingContext.fillStyle = '#20191b';
    drawingContext.fillRect(width * 0.08, height * 0.16, width * 0.84, height * 0.49);
    drawingContext.fillStyle = '#493638';
    drawingContext.fillRect(width * 0.1, height * 0.18, width * 0.8, height * 0.45);
    drawingContext.fillStyle = '#201b1b';
    drawingContext.fillRect(width * 0.13, height * 0.22, width * 0.74, height * 0.39);
    drawingContext.fillStyle = '#59413a';
    for (let index = 0; index < 6; index += 1) {
      const x = width * (0.16 + index * 0.125);
      drawingContext.beginPath();
      drawingContext.moveTo(x, height * 0.63);
      drawingContext.lineTo(x + width * 0.08, height * 0.45);
      drawingContext.lineTo(x + width * 0.15, height * 0.63);
      drawingContext.fill();
    }
    drawingContext.strokeStyle = '#d27a4b99';
    drawingContext.beginPath();
    drawingContext.moveTo(width * 0.16, height * 0.2);
    drawingContext.lineTo(width * 0.16, height * 0.5);
    drawingContext.moveTo(width * 0.84, height * 0.2);
    drawingContext.lineTo(width * 0.84, height * 0.5);
    drawingContext.stroke();
  } else if (state.level === 9) {
    drawingContext.fillStyle = '#182322';
    drawingContext.fillRect(width * 0.08, height * 0.16, width * 0.84, height * 0.49);
    drawingContext.fillStyle = '#45605a';
    drawingContext.fillRect(width * 0.1, height * 0.18, width * 0.8, height * 0.45);
    drawingContext.fillStyle = '#15201f';
    drawingContext.fillRect(width * 0.13, height * 0.22, width * 0.74, height * 0.39);
    drawingContext.fillStyle = '#263330';
    for (const x of [0.27, 0.73]) {
      drawingContext.beginPath();
      drawingContext.arc(width * x, height * 0.46, height * 0.19, Math.PI, 0);
      drawingContext.lineTo(width * (x + 0.16), height * 0.63);
      drawingContext.lineTo(width * (x - 0.16), height * 0.63);
      drawingContext.closePath();
      drawingContext.fill();
    }
    drawingContext.strokeStyle = '#9dc4ad88';
    drawingContext.beginPath();
    drawingContext.moveTo(width * 0.5, height * 0.19);
    drawingContext.lineTo(width * 0.5, height * 0.63);
    drawingContext.stroke();
  } else {
    drawingContext.fillStyle = '#211c16';
    drawingContext.fillRect(width * 0.06, height * 0.13, width * 0.88, height * 0.52);
    drawingContext.fillStyle = '#654d30';
    drawingContext.fillRect(width * 0.08, height * 0.16, width * 0.84, height * 0.48);
    drawingContext.fillStyle = '#1b1813';
    drawingContext.fillRect(width * 0.12, height * 0.2, width * 0.76, height * 0.43);
    drawingContext.strokeStyle = '#e2bb7f';
    drawingContext.lineWidth = Math.max(5, width * 0.012);
    drawingContext.beginPath();
    drawingContext.moveTo(width * 0.1, height * 0.61);
    drawingContext.lineTo(width * 0.1, height * 0.31);
    drawingContext.quadraticCurveTo(width * 0.5, -height * 0.22, width * 0.9, height * 0.31);
    drawingContext.lineTo(width * 0.9, height * 0.61);
    drawingContext.stroke();
    drawingContext.fillStyle = '#f3bb69';
    for (let index = 0; index < 9; index += 1) {
      const x = width * (0.12 + index * 0.095);
      drawingContext.fillRect(x, height * 0.15, 3, height * 0.13);
    }
  }
  drawingContext.restore();
}

function drawBrickwork(width, height, drawingContext) {
  const wallHeight = height * 0.66;
  const brickHeight = Math.max(22, height * 0.075);
  const brickWidth = Math.max(48, width * 0.085);
  const brickTones = state.level >= 4
    ? {
      4: ['#344247', '#435359'],
      5: ['#294347', '#365a5d'],
      6: ['#3f3930', '#554b3c'],
      7: ['#493a2b', '#655039'],
      8: ['#443536', '#644b45'],
      9: ['#354244', '#4f625d'],
      10: ['#493d2d', '#765d3b'],
    }[state.level]
    : ['#5a493a', '#604c3b'];
  const mortar = drawingContext.createLinearGradient(0, 0, width, wallHeight);
  mortar.addColorStop(0, '#443a32');
  mortar.addColorStop(0.5, '#51443a');
  mortar.addColorStop(1, '#302c27');
  drawingContext.fillStyle = mortar;
  drawingContext.fillRect(0, 0, width, wallHeight);

  for (let row = 0; row < Math.ceil(wallHeight / brickHeight); row += 1) {
    const y = row * brickHeight;
    const offset = row % 2 ? -brickWidth / 2 : 0;
    drawingContext.fillStyle = brickTones[row % 2];
    drawingContext.fillRect(0, y + 1, width, brickHeight - 2);
    drawingContext.strokeStyle = '#17171578';
    drawingContext.lineWidth = 1;
    drawingContext.beginPath();
    drawingContext.moveTo(0, y);
    drawingContext.lineTo(width, y);
    for (let x = offset; x < width + brickWidth; x += brickWidth) {
      drawingContext.moveTo(x, y);
      drawingContext.lineTo(x, y + brickHeight);
    }
    drawingContext.stroke();
  }

  const soot = drawingContext.createRadialGradient(width * 0.5, wallHeight * 0.53, 0, width * 0.5, wallHeight * 0.53, width * 0.48);
  soot.addColorStop(0, '#10110f99');
  soot.addColorStop(1, '#10110f00');
  drawingContext.fillStyle = soot;
  drawingContext.fillRect(0, 0, width, wallHeight);
}

function drawWallDecor(width, height, drawingContext) {
  const wallHeight = height * 0.66;
  const beam = drawingContext.createLinearGradient(0, 0, 0, wallHeight);
  beam.addColorStop(0, '#211e1a');
  beam.addColorStop(0.5, '#342920');
  beam.addColorStop(1, '#1b1916');
  drawingContext.fillStyle = beam;
  drawingContext.fillRect(width * 0.035, 0, width * 0.025, wallHeight);
  drawingContext.fillRect(width * 0.94, 0, width * 0.025, wallHeight);
  drawingContext.fillRect(0, height * 0.12, width, Math.max(7, height * 0.018));
  drawingContext.fillStyle = '#a67b4c55';
  drawingContext.fillRect(width * 0.06, height * 0.14, width * 0.88, 2);

  const toolsX = width * 0.82;
  drawingContext.strokeStyle = '#171817';
  drawingContext.lineWidth = Math.max(3, width * 0.006);
  drawingContext.lineCap = 'round';
  drawingContext.beginPath();
  drawingContext.moveTo(toolsX, height * 0.2);
  drawingContext.lineTo(toolsX - width * 0.04, height * 0.49);
  drawingContext.moveTo(toolsX + width * 0.055, height * 0.2);
  drawingContext.lineTo(toolsX + width * 0.075, height * 0.47);
  drawingContext.stroke();
  drawingContext.strokeStyle = '#9c8a70';
  drawingContext.lineWidth = Math.max(1, width * 0.002);
  drawingContext.beginPath();
  drawingContext.moveTo(toolsX - width * 0.055, height * 0.49);
  drawingContext.lineTo(toolsX - width * 0.04, height * 0.43);
  drawingContext.lineTo(toolsX - width * 0.025, height * 0.49);
  drawingContext.moveTo(toolsX + width * 0.06, height * 0.46);
  drawingContext.lineTo(toolsX + width * 0.075, height * 0.4);
  drawingContext.lineTo(toolsX + width * 0.09, height * 0.46);
  drawingContext.stroke();
  drawingContext.lineCap = 'butt';

  for (const hookX of [toolsX, toolsX + width * 0.055]) {
    drawingContext.fillStyle = '#c39a62';
    drawingContext.beginPath();
    drawingContext.arc(hookX, height * 0.19, Math.max(2, width * 0.004), 0, Math.PI * 2);
    drawingContext.fill();
  }
}

function drawRoomFloor(width, height, drawingContext) {
  const horizon = height * 0.66;
  const floor = drawingContext.createLinearGradient(0, horizon, 0, height);
  floor.addColorStop(0, '#292521');
  floor.addColorStop(0.24, '#211e1a');
  floor.addColorStop(1, '#111210');
  drawingContext.fillStyle = floor;
  drawingContext.fillRect(0, horizon, width, height - horizon);

  drawingContext.strokeStyle = '#a5845a24';
  drawingContext.lineWidth = 1;
  drawingContext.beginPath();
  drawingContext.moveTo(0, horizon);
  drawingContext.lineTo(width, horizon);
  for (let index = -5; index <= 5; index += 1) {
    drawingContext.moveTo(width * 0.5 + index * width * 0.045, horizon);
    drawingContext.lineTo(width * 0.5 + index * width * 0.22, height);
  }
  for (let row = 1; row <= 4; row += 1) {
    const progress = row / 5;
    const y = horizon + (height - horizon) * progress * progress;
    drawingContext.moveTo(0, y);
    drawingContext.lineTo(width, y);
  }
  drawingContext.stroke();

  const firelight = drawingContext.createRadialGradient(width * 0.5, height * 0.75, 0, width * 0.5, height * 0.75, width * 0.42);
  firelight.addColorStop(0, '#f27b2919');
  firelight.addColorStop(1, '#f27b2900');
  drawingContext.fillStyle = firelight;
  drawingContext.fillRect(0, horizon, width, height - horizon);
}

function drawHood(width, height, drawingContext) {
  const center = width * 0.5;
  drawingContext.fillStyle = '#111211';
  drawingContext.beginPath();
  drawingContext.moveTo(center - width * 0.23, 0);
  drawingContext.lineTo(center + width * 0.23, 0);
  drawingContext.lineTo(center + width * 0.17, height * 0.39);
  drawingContext.lineTo(center - width * 0.17, height * 0.39);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.strokeStyle = '#8d79614a';
  drawingContext.stroke();

  const furnaceBase = height * 0.77;
  const furnaceTop = height * 0.39;
  const furnaceWidth = width * 0.3;
  const masonry = drawingContext.createLinearGradient(center - furnaceWidth, furnaceTop, center + furnaceWidth, furnaceBase);
  masonry.addColorStop(0, '#4a382a');
  masonry.addColorStop(0.5, '#79583d');
  masonry.addColorStop(1, '#443428');
  drawingContext.fillStyle = masonry;
  drawingContext.strokeStyle = '#b28b5d';
  drawingContext.lineWidth = 2;
  drawingContext.beginPath();
  drawingContext.moveTo(center - furnaceWidth, furnaceBase);
  drawingContext.lineTo(center - furnaceWidth, furnaceTop + height * 0.1);
  drawingContext.quadraticCurveTo(center, furnaceTop - height * 0.04, center + furnaceWidth, furnaceTop + height * 0.1);
  drawingContext.lineTo(center + furnaceWidth, furnaceBase);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();

  drawingContext.fillStyle = '#100f0e';
  drawingContext.beginPath();
  drawingContext.moveTo(center - furnaceWidth * 0.79, furnaceBase);
  drawingContext.lineTo(center - furnaceWidth * 0.79, furnaceTop + height * 0.17);
  drawingContext.quadraticCurveTo(center, furnaceTop + height * 0.035, center + furnaceWidth * 0.79, furnaceTop + height * 0.17);
  drawingContext.lineTo(center + furnaceWidth * 0.79, furnaceBase);
  drawingContext.closePath();
  drawingContext.fill();

  drawingContext.strokeStyle = '#c39a68a6';
  drawingContext.lineWidth = 1;
  for (let joint = -2; joint <= 2; joint += 1) {
    const jointX = center + joint * furnaceWidth * 0.32;
    drawingContext.beginPath();
    drawingContext.moveTo(jointX, furnaceTop + height * 0.12);
    drawingContext.lineTo(jointX, furnaceTop + height * 0.16);
    drawingContext.stroke();
  }
}

function getPyrometerLayout(width, height) {
  return {
    x: width * 0.875,
    y: height * 0.53,
    scale: clamp(height / 480, 0.52, 1.25),
  };
}

function drawPyrometer(width, height, time, drawingContext) {
  const { x, y, scale } = getPyrometerLayout(width, height);
  const heat = clamp((state.temperature - 350) / 900, 0, 1);
  const active = state.pyrometerActive;
  const pulse = 0.72 + Math.sin(time / 190) * 0.18;
  const frameWidth = 112 * scale;
  const frameHeight = 158 * scale;

  drawingContext.save();
  drawingContext.translate(x, y);

  drawingContext.strokeStyle = '#101211';
  drawingContext.lineWidth = 8 * scale;
  drawingContext.beginPath();
  drawingContext.moveTo(-frameWidth * 0.34, -frameHeight * 0.34);
  drawingContext.lineTo(-frameWidth * 1.02, -frameHeight * 0.48);
  drawingContext.moveTo(-frameWidth * 0.34, frameHeight * 0.34);
  drawingContext.lineTo(-frameWidth * 1.04, frameHeight * 0.48);
  drawingContext.stroke();

  const iron = drawingContext.createLinearGradient(-frameWidth / 2, 0, frameWidth / 2, 0);
  iron.addColorStop(0, '#343b3d');
  iron.addColorStop(0.22, '#a5a69b');
  iron.addColorStop(0.46, '#4c5555');
  iron.addColorStop(0.72, '#262d2e');
  iron.addColorStop(1, '#80837b');
  drawingContext.fillStyle = '#121514';
  drawingContext.fillRect(-frameWidth / 2 - 3 * scale, -frameHeight / 2 - 3 * scale, frameWidth + 6 * scale, frameHeight + 6 * scale);
  drawingContext.fillStyle = iron;
  drawingContext.fillRect(-frameWidth / 2, -frameHeight / 2, frameWidth, frameHeight);

  drawingContext.fillStyle = '#191e1e';
  drawingContext.fillRect(-frameWidth / 2 + 7 * scale, -frameHeight / 2 + 7 * scale, frameWidth - 14 * scale, frameHeight - 14 * scale);
  drawingContext.strokeStyle = '#c1b89b';
  drawingContext.lineWidth = 1.5 * scale;
  drawingContext.strokeRect(-frameWidth / 2 + 9 * scale, -frameHeight / 2 + 9 * scale, frameWidth - 18 * scale, frameHeight - 18 * scale);

  const glass = drawingContext.createLinearGradient(0, -frameHeight * 0.4, 0, frameHeight * 0.15);
  glass.addColorStop(0, '#101817');
  glass.addColorStop(0.5, '#25302c');
  glass.addColorStop(1, '#111615');
  drawingContext.fillStyle = glass;
  drawingContext.fillRect(-frameWidth * 0.31, -frameHeight * 0.39, frameWidth * 0.62, frameHeight * 0.46);

  drawingContext.strokeStyle = '#a7a99d';
  drawingContext.lineWidth = 2 * scale;
  drawingContext.strokeRect(-frameWidth * 0.31, -frameHeight * 0.39, frameWidth * 0.62, frameHeight * 0.46);

  const filamentY = -frameHeight * 0.18;
  const filamentXs = pyrometerFilaments.map((filament, index) => -frameWidth * 0.225 + index * frameWidth * 0.15);
  for (let index = 0; index < pyrometerFilaments.length - 1; index += 1) {
    drawingContext.strokeStyle = pyrometerFilaments[index].color;
    drawingContext.globalAlpha = (active ? 0.86 : 0.5) * pulse;
    drawingContext.lineWidth = (index === state.selectedFilament ? 3 : 1.8) * scale;
    drawingContext.shadowColor = pyrometerFilaments[index].glow;
    drawingContext.shadowBlur = (active ? 12 : 6) * scale;
    drawingContext.beginPath();
    drawingContext.moveTo(filamentXs[index], filamentY);
    drawingContext.lineTo(filamentXs[index + 1], filamentY);
    drawingContext.stroke();
  }
  drawingContext.globalAlpha = 1;
  drawingContext.shadowBlur = 0;
  pyrometerFilaments.forEach((filament, index) => {
    const nodeHeat = clamp(heat * 0.76 + 0.18 + Math.sin(time / 240 + index * 1.8) * 0.1, 0.06, 1);
    const selected = index === state.selectedFilament;
    const nodeX = filamentXs[index];
    drawingContext.fillStyle = filament.color;
    drawingContext.shadowColor = filament.glow;
    drawingContext.shadowBlur = (active ? 20 : 13) * scale * nodeHeat;
    drawingContext.beginPath();
    drawingContext.arc(nodeX, filamentY, (selected ? 5.5 : 4.5) * scale, 0, Math.PI * 2);
    drawingContext.fill();
    drawingContext.shadowBlur = 0;
    if (selected) {
      drawingContext.strokeStyle = '#fff4db';
      drawingContext.lineWidth = 1.4 * scale;
      drawingContext.beginPath();
      drawingContext.arc(nodeX, filamentY, 8.5 * scale, 0, Math.PI * 2);
      drawingContext.stroke();
    }
    drawingContext.fillStyle = '#fff0ce';
    drawingContext.beginPath();
    drawingContext.arc(nodeX - scale, filamentY - scale, 1.5 * scale, 0, Math.PI * 2);
    drawingContext.fill();
  });

  drawingContext.fillStyle = '#2a2d2b';
  drawingContext.fillRect(-frameWidth * 0.39, -frameHeight * 0.01, frameWidth * 0.78, frameHeight * 0.11);
  drawingContext.fillStyle = active ? '#e4a25d' : '#8b8a7b';
  drawingContext.font = `bold ${8 * scale}px 'DM Mono', monospace`;
  drawingContext.textAlign = 'center';
  drawingContext.textBaseline = 'middle';
  drawingContext.fillText(`${pyrometerFilaments[state.selectedFilament].name} · ${active ? 'LIVE' : 'FILAMENT'}`, 0, frameHeight * 0.045);

  const dialY = frameHeight * 0.28;
  const dialRadius = 23 * scale;
  drawingContext.fillStyle = '#080a09';
  drawingContext.beginPath();
  drawingContext.arc(0, dialY, dialRadius + 3 * scale, 0, Math.PI * 2);
  drawingContext.fill();
  drawingContext.fillStyle = '#343a39';
  drawingContext.beginPath();
  drawingContext.arc(0, dialY, dialRadius, 0, Math.PI * 2);
  drawingContext.fill();
  drawingContext.strokeStyle = '#c2b89e';
  drawingContext.lineWidth = 1.3 * scale;
  drawingContext.beginPath();
  drawingContext.arc(0, dialY, dialRadius - 3 * scale, Math.PI * 1.12, Math.PI * 1.88);
  drawingContext.stroke();

  for (let tick = 0; tick <= 6; tick += 1) {
    const angle = Math.PI * 1.12 + tick * (Math.PI * 0.76 / 6);
    drawingContext.strokeStyle = tick <= Math.round(heat * 6) ? '#f5a45d' : '#9ca098';
    drawingContext.lineWidth = 1.4 * scale;
    drawingContext.beginPath();
    drawingContext.moveTo(Math.cos(angle) * dialRadius * 0.69, dialY + Math.sin(angle) * dialRadius * 0.69);
    drawingContext.lineTo(Math.cos(angle) * dialRadius * 0.86, dialY + Math.sin(angle) * dialRadius * 0.86);
    drawingContext.stroke();
  }

  const needleAngle = Math.PI * 1.12 + heat * Math.PI * 0.76;
  drawingContext.strokeStyle = '#ffb66d';
  drawingContext.lineWidth = 2 * scale;
  drawingContext.beginPath();
  drawingContext.moveTo(0, dialY);
  drawingContext.lineTo(Math.cos(needleAngle) * dialRadius * 0.66, dialY + Math.sin(needleAngle) * dialRadius * 0.66);
  drawingContext.stroke();
  drawingContext.fillStyle = '#e2d7bc';
  drawingContext.beginPath();
  drawingContext.arc(0, dialY, 2.6 * scale, 0, Math.PI * 2);
  drawingContext.fill();

  if (active) {
    const scanY = -frameHeight * 0.35 + ((time / 500) % 1) * frameHeight * 0.37;
    drawingContext.fillStyle = '#ffb56355';
    drawingContext.fillRect(-frameWidth * 0.29, scanY, frameWidth * 0.58, 2 * scale);
  }

  for (const bolt of [
    [-frameWidth * 0.39, -frameHeight * 0.43],
    [frameWidth * 0.39, -frameHeight * 0.43],
    [-frameWidth * 0.39, frameHeight * 0.43],
    [frameWidth * 0.39, frameHeight * 0.43],
  ]) {
    drawingContext.fillStyle = '#d0c5a6';
    drawingContext.beginPath();
    drawingContext.arc(bolt[0], bolt[1], 2.6 * scale, 0, Math.PI * 2);
    drawingContext.fill();
    drawingContext.strokeStyle = '#444b49';
    drawingContext.lineWidth = 1 * scale;
    drawingContext.beginPath();
    drawingContext.moveTo(bolt[0] - scale, bolt[1]);
    drawingContext.lineTo(bolt[0] + scale, bolt[1]);
    drawingContext.stroke();
  }

  if (state.gameStarted && isPlayerNearPyrometer(width, height)) {
    drawingContext.fillStyle = '#f3d5ae';
    drawingContext.font = `bold ${9 * scale}px 'DM Mono', monospace`;
    drawingContext.fillText(active ? 'E · RELEASE' : 'E · READ', 0, frameHeight * 0.63);
  }

  drawingContext.restore();
}

function isPlayerNearPyrometer(width, height) {
  const { x, y, scale } = getPyrometerLayout(width, height);
  const player = getPlayerSpriteBounds(state.player.x * width, state.player.y * height, width, height);
  const frameWidth = 112 * scale;
  const frameHeight = 158 * scale;
  const horizontalGap = Math.max(0, Math.abs(player.x - x) - player.width / 2 - frameWidth / 2);
  const verticalGap = Math.max(0, Math.abs(player.y - y) - player.height / 2 - frameHeight / 2);
  return Math.hypot(horizontalGap, verticalGap) <= 14 * scale;
}

function getFilamentAt(x, y, width, height) {
  const layout = getPyrometerLayout(width, height);
  const frameWidth = 112 * layout.scale;
  const frameHeight = 158 * layout.scale;
  const filamentY = layout.y - frameHeight * 0.18;
  const relativeY = y - filamentY;
  const relativeX = x - layout.x;
  if (Math.abs(relativeY) > 12 * layout.scale || Math.abs(relativeX) > frameWidth * 0.3) return -1;

  const firstFilamentX = -frameWidth * 0.225;
  const spacing = frameWidth * 0.15;
  return clamp(Math.round((relativeX - firstFilamentX) / spacing), 0, pyrometerFilaments.length - 1);
}

function togglePyrometer() {
  if (state.coresFailed) return;
  state.pyrometerActive = !state.pyrometerActive;
  registerPlayerAction();
}

function updateMatchDisplay() {
  const currentNode = state.matchedNodes.findIndex((matched) => !matched);
  targetNodeElements.forEach((node, index) => {
    const visible = index < state.targetFilaments.length;
    node.hidden = !visible;
    if (!visible) return;
    const filamentIndex = state.targetFilaments[index];
    const target = pyrometerFilaments[filamentIndex];
    targetColorElements[index].textContent = target.name;
    targetColorMarks[index].style.setProperty('--filament-color', target.color);
    targetColorMarks[index].style.setProperty('--filament-glow', target.glow);
    node.classList.toggle('is-current', index === currentNode && !state.kilnRegulated);
    node.classList.toggle('is-matched', state.matchedNodes[index]);
  });
  matchFeedback.textContent = state.matchFeedback;
  matchFeedback.classList.toggle('is-correct', state.matchResult === 'correct');
  matchFeedback.classList.toggle('is-incorrect', state.matchResult === 'incorrect');
  filamentChoiceButtons.forEach((button, index) => {
    button.classList.toggle('is-selected', index === state.selectedFilament);
    button.setAttribute('aria-pressed', String(index === state.selectedFilament));
    button.disabled = state.kilnRegulated || state.coresFailed;
  });
  retryButton.textContent = `Retry Level ${state.level}`;
  stokeButton.disabled = state.kilnRegulated || state.coresFailed || state.temperature >= MAX_KILN_TEMPERATURE;
  retryButton.hidden = !state.coresFailed;
}

function selectFilament(index, focusButton = false) {
  if (state.kilnRegulated || state.coresFailed) return;
  registerPlayerAction();
  const rules = levelRules[state.level];
  if (rules.pyrometerEachRead && !state.pyrometerActive) {
    state.matchResult = 'incorrect';
    state.matchFeedback = 'ACTIVATE THE PYROMETER BEFORE EACH READING';
    updateMatchDisplay();
    return;
  }
  if (rules.stokeBetweenReads && state.needsStoke) {
    state.matchResult = 'incorrect';
    state.matchFeedback = 'STOKE THE FIRE BEFORE THE NEXT READING';
    updateMatchDisplay();
    return;
  }

  state.selectedFilament = index;
  const nodeIndex = state.matchedNodes.findIndex((matched) => !matched);
  if (index === state.targetFilaments[nodeIndex]) {
    state.matchedNodes[nodeIndex] = true;
    state.matchScore += 1;
    const heatGain = state.level === 1
      ? (nodeIndex === 0 ? 75 : 110)
      : state.level <= 3
      ? 20
      : state.level === 4
      ? 8
      : state.level === 5
      ? 6
      : state.level === 6
      ? 4
      : state.level <= 8
      ? 2
      : 1;
    state.temperature = clamp(state.temperature + heatGain, MIN_KILN_TEMPERATURE, MAX_KILN_TEMPERATURE);
    state.matchResult = 'correct';
    const levelComplete = state.matchedNodes.every(Boolean);
    if (rules.pyrometerEachRead && !levelComplete) state.pyrometerActive = false;
    if (rules.stokeBetweenReads && !levelComplete) state.needsStoke = true;
    state.matchFeedback = levelComplete
      ? `LEVEL ${state.level} COMPLETE`
      : rules.stokeBetweenReads
      ? `NODE ${nodeIndex + 1} LOCKED · STOKE THE FIRE`
      : rules.pyrometerEachRead
      ? `NODE ${nodeIndex + 1} LOCKED · REACTIVATE PYROMETER`
      : `NODE ${nodeIndex + 1} LOCKED · +${heatGain}°C`;
    if (levelComplete) completeLevel();
  } else {
    state.temperature = clamp(state.temperature - 40, MIN_KILN_TEMPERATURE, MAX_KILN_TEMPERATURE);
    state.matchResult = 'incorrect';
    state.matchFeedback = `NODE ${nodeIndex + 1} WRONG · -40°C · NEED ${pyrometerFilaments[state.targetFilaments[nodeIndex]].name}`;
  }
  updateCoreStability(0);
  updateMatchDisplay();
  if (focusButton) {
    filamentChoiceButtons[index].focus({ preventScroll: true });
  } else if (document.activeElement?.classList.contains('filament-choice')
    && Number(document.activeElement.dataset.filament) !== index) {
    document.activeElement.blur();
  }
}

function beginLevel(level) {
  state.level = level;
  state.targetFilaments = [...levelTargets[level]];
  state.matchedNodes = state.targetFilaments.map(() => false);
  state.kilnRegulated = false;
  state.pyrometerActive = level === 2;
  if (level > 1) state.temperature = 900;
  state.validActions = 0;
  state.gravityDirection = 0;
  state.levelStartedAt = performance.now();
  state.needsStoke = false;
  levelInstruction.textContent = levelInstructions[level];
  state.matchFeedback = level === 1
    ? 'MATCH THE COLORS IN ORDER'
    : level === 2
    ? 'GRAVITY ROTATES EVERY 5 ACTIONS · DODGE DRAFTS'
    : levelRules[level].stokeBetweenReads
    ? 'ACTIVATE PYROMETER · MATCH · STOKE BEFORE NEXT READING'
    : levelRules[level].pyrometerEachRead
    ? 'TURN ON THE PYROMETER BEFORE EACH READING'
    : 'MATCH THE COLORS IN ORDER';
  state.matchResult = '';
  updateGravityHud();
  updateMatchDisplay();
  if (level > 1) updateCoreStability(0);
}

function completeLevel() {
  if (state.level < 10) {
    const nextLevel = state.level + 1;
    beginLevel(nextLevel);
    state.matchFeedback = `LEVEL ${nextLevel} · ${nextLevel === 2 ? 'GRAVITY ROTATION ENABLED' : levelRules[nextLevel].stokeBetweenReads ? 'STOKE BETWEEN READINGS' : `${levelTargets[nextLevel].length} NODE CHALLENGE`}`;
    updateMatchDisplay();
    return;
  }

  state.kilnRegulated = true;
  state.gameWon = true;
  state.pyrometerActive = true;
  state.matchFeedback = 'FORGE MASTERED · ALL LEVELS COMPLETE';
  state.matchResult = 'correct';
  levelInstruction.textContent = 'LEVEL 10 COMPLETE · FORGE MASTERED';
  updateMatchDisplay();
  showEndScreen(true);
}

function showEndScreen(isVictory) {
  state.player.keys.clear();
  endKicker.textContent = isVictory ? 'FOUNDRY REPORT · ALL TEN LEVELS' : `FOUNDRY REPORT · LEVEL ${state.level}`;
  endTitle.textContent = isVictory ? 'Forge mastered' : 'Shift over';
  endMessage.textContent = isVictory
    ? `All ten levels complete. ${state.validActions} actions logged.`
    : `${state.matchFeedback}. Retry Level ${state.level} or choose another stage.`;
  endRestartButton.textContent = isVictory ? 'Play Again' : 'Retry Level';
  endScreen.hidden = false;
  endRestartButton.focus({ preventScroll: true });
}

function showLevelSelect() {
  window.clearTimeout(titleHideTimer);
  titleHideTimer = 0;
  if (gameLoopFrame) window.cancelAnimationFrame(gameLoopFrame);
  gameLoopFrame = 0;
  if (titleLoopFrame) window.cancelAnimationFrame(titleLoopFrame);
  titleLoopFrame = 0;
  state.gameStarted = false;
  state.coresFailed = false;
  state.gameWon = false;
  endScreen.hidden = true;
  gameScreen.hidden = true;
  titleScreen.hidden = false;
  titleScreen.classList.remove('is-leaving');
  titleScreen.setAttribute('aria-hidden', 'false');
  levelSelect.value = String(state.level);
  startButton.disabled = false;
  startButton.focus({ preventScroll: true });
  window.requestAnimationFrame(titleLoop);
}

function drawBellows(width, height, drawingContext) {
  const scale = clamp(width / 1000, 0.48, 1.12);
  drawingContext.save();
  drawingContext.translate(width * 0.17, height * 0.68);
  drawingContext.scale(scale, scale);

  drawingContext.fillStyle = '#100f0d';
  drawingContext.beginPath();
  drawingContext.ellipse(0, 24, 103, 13, 0, 0, Math.PI * 2);
  drawingContext.fill();

  const leather = drawingContext.createLinearGradient(-74, 0, 72, 0);
  leather.addColorStop(0, '#4a3023');
  leather.addColorStop(0.5, '#956344');
  leather.addColorStop(1, '#38271e');
  drawingContext.fillStyle = leather;
  drawingContext.strokeStyle = '#bd9662';
  drawingContext.lineWidth = 3;
  drawingContext.beginPath();
  drawingContext.moveTo(-78, -4);
  drawingContext.lineTo(-62, -39);
  drawingContext.quadraticCurveTo(0, -71, 63, -37);
  drawingContext.lineTo(79, -4);
  drawingContext.lineTo(62, 14);
  drawingContext.lineTo(-62, 14);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();

  drawingContext.strokeStyle = '#281c16';
  drawingContext.lineWidth = 8;
  for (let fold = -2; fold <= 2; fold += 1) {
    const foldX = fold * 24;
    drawingContext.beginPath();
    drawingContext.moveTo(foldX - 8, -38 + Math.abs(fold) * 4);
    drawingContext.quadraticCurveTo(foldX, -10, foldX + 8, 10);
    drawingContext.stroke();
  }

  drawingContext.fillStyle = '#7a5737';
  drawingContext.strokeStyle = '#c3a06c';
  drawingContext.lineWidth = 4;
  drawingContext.beginPath();
  drawingContext.moveTo(-90, -8);
  drawingContext.lineTo(-70, -53);
  drawingContext.lineTo(-57, -49);
  drawingContext.lineTo(-70, 8);
  drawingContext.lineTo(-93, 8);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();
  drawingContext.beginPath();
  drawingContext.moveTo(90, -8);
  drawingContext.lineTo(70, -53);
  drawingContext.lineTo(57, -49);
  drawingContext.lineTo(70, 8);
  drawingContext.lineTo(93, 8);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();

  drawingContext.strokeStyle = '#99764d';
  drawingContext.lineWidth = 6;
  drawingContext.beginPath();
  drawingContext.moveTo(-78, -9);
  drawingContext.lineTo(-122, 25);
  drawingContext.lineTo(-71, 39);
  drawingContext.moveTo(78, -9);
  drawingContext.lineTo(122, 25);
  drawingContext.lineTo(71, 39);
  drawingContext.stroke();

  drawingContext.fillStyle = '#a9a39a';
  drawingContext.beginPath();
  drawingContext.moveTo(79, -7);
  drawingContext.lineTo(139, -15);
  drawingContext.lineTo(143, -7);
  drawingContext.lineTo(80, 2);
  drawingContext.closePath();
  drawingContext.fill();

  drawingContext.fillStyle = '#e1b87a';
  for (const rivetX of [-69, 69]) {
    drawingContext.beginPath();
    drawingContext.arc(rivetX, -1, 3, 0, Math.PI * 2);
    drawingContext.fill();
  }
  drawingContext.restore();
}

function drawAnvil(width, height, drawingContext) {
  const center = width * 0.5;
  const baseY = height * 0.78;
  const scale = Math.min(width / 650, 1.25);
  drawingContext.save();
  drawingContext.translate(center, baseY);
  drawingContext.scale(scale, scale);
  drawingContext.fillStyle = '#343835';
  drawingContext.strokeStyle = '#74756c';
  drawingContext.lineWidth = 2;
  drawingContext.beginPath();
  drawingContext.moveTo(-145, -25);
  drawingContext.lineTo(-95, -45);
  drawingContext.lineTo(88, -45);
  drawingContext.lineTo(154, -25);
  drawingContext.lineTo(148, -10);
  drawingContext.lineTo(72, -9);
  drawingContext.lineTo(48, 18);
  drawingContext.lineTo(55, 82);
  drawingContext.lineTo(95, 94);
  drawingContext.lineTo(-88, 94);
  drawingContext.lineTo(-49, 82);
  drawingContext.lineTo(-43, 18);
  drawingContext.lineTo(-72, -9);
  drawingContext.lineTo(-139, -9);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();
  drawingContext.strokeStyle = '#c1beb259';
  drawingContext.beginPath();
  drawingContext.moveTo(-115, -35);
  drawingContext.lineTo(91, -35);
  drawingContext.stroke();
  drawingContext.restore();
}

function drawBlacksmith(width, height, time, drawingContext) {
  const scale = clamp(height / 440, 0.5, 0.92);
  const breathing = Math.sin(time / 720) * 1.5;
  const stance = Math.sin(time / 1100) * 1.2;

  drawingContext.save();
  drawingContext.translate(width * state.player.x, height * state.player.y + breathing);
  drawingContext.scale(scale * state.player.facing, scale);

  drawingContext.fillStyle = '#090a09a8';
  drawingContext.beginPath();
  drawingContext.ellipse(0, 1, 48, 9, 0, 0, Math.PI * 2);
  drawingContext.fill();

  drawingContext.lineCap = 'round';
  drawingContext.lineJoin = 'round';

  drawingContext.fillStyle = '#242625';
  drawingContext.strokeStyle = '#111312';
  drawingContext.lineWidth = 5;
  drawingContext.beginPath();
  drawingContext.moveTo(-20, -54);
  drawingContext.lineTo(-17 + stance, -29);
  drawingContext.lineTo(-23 + stance, -8);
  drawingContext.lineTo(-7 + stance, -8);
  drawingContext.lineTo(1, -31);
  drawingContext.lineTo(5, -52);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();
  drawingContext.beginPath();
  drawingContext.moveTo(4, -53);
  drawingContext.lineTo(9 - stance, -30);
  drawingContext.lineTo(20 - stance, -9);
  drawingContext.lineTo(36 - stance, -9);
  drawingContext.lineTo(24, -34);
  drawingContext.lineTo(23, -55);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();

  drawingContext.fillStyle = '#171817';
  drawingContext.beginPath();
  drawingContext.moveTo(-25 + stance, -10);
  drawingContext.lineTo(-5 + stance, -10);
  drawingContext.lineTo(-5 + stance, -4);
  drawingContext.quadraticCurveTo(-18 + stance, 2, -38 + stance, 0);
  drawingContext.lineTo(-41 + stance, -3);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.beginPath();
  drawingContext.moveTo(18 - stance, -10);
  drawingContext.lineTo(36 - stance, -10);
  drawingContext.lineTo(48 - stance, -2);
  drawingContext.lineTo(47 - stance, 1);
  drawingContext.lineTo(19 - stance, 0);
  drawingContext.closePath();
  drawingContext.fill();

  const coat = drawingContext.createLinearGradient(-26, -119, 28, -49);
  coat.addColorStop(0, '#6b4832');
  coat.addColorStop(0.55, '#48362c');
  coat.addColorStop(1, '#292622');
  drawingContext.fillStyle = coat;
  drawingContext.strokeStyle = '#241f1b';
  drawingContext.lineWidth = 4;
  drawingContext.beginPath();
  drawingContext.moveTo(-13, -119);
  drawingContext.lineTo(12, -117);
  drawingContext.quadraticCurveTo(28, -109, 27, -90);
  drawingContext.lineTo(22, -53);
  drawingContext.lineTo(-23, -52);
  drawingContext.lineTo(-28, -91);
  drawingContext.quadraticCurveTo(-29, -111, -13, -119);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();

  drawingContext.fillStyle = '#322920';
  drawingContext.beginPath();
  drawingContext.moveTo(-11, -116);
  drawingContext.lineTo(8, -115);
  drawingContext.lineTo(14, -51);
  drawingContext.lineTo(-18, -51);
  drawingContext.closePath();
  drawingContext.fill();

  drawingContext.fillStyle = '#9a7148';
  drawingContext.fillRect(-19, -91, 39, 4);
  drawingContext.fillStyle = '#d0a160';
  drawingContext.fillRect(3, -93, 7, 8);

  drawingContext.fillStyle = '#25292a';
  drawingContext.beginPath();
  drawingContext.moveTo(-17, -88);
  drawingContext.lineTo(17, -88);
  drawingContext.lineTo(23, -52);
  drawingContext.lineTo(13, -43);
  drawingContext.lineTo(-13, -43);
  drawingContext.lineTo(-24, -52);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.strokeStyle = '#9a7148';
  drawingContext.lineWidth = 2;
  drawingContext.stroke();
  drawingContext.strokeStyle = '#a88a68';
  drawingContext.lineWidth = 1;
  drawingContext.beginPath();
  drawingContext.moveTo(-10, -80);
  drawingContext.lineTo(-14, -54);
  drawingContext.moveTo(10, -80);
  drawingContext.lineTo(15, -54);
  drawingContext.stroke();

  drawingContext.strokeStyle = '#9a7148';
  drawingContext.lineWidth = 11;
  drawingContext.beginPath();
  drawingContext.moveTo(-23, -106);
  drawingContext.lineTo(-35, -87);
  drawingContext.lineTo(-44, -79);
  drawingContext.stroke();
  drawingContext.beginPath();
  drawingContext.moveTo(20, -105);
  drawingContext.lineTo(30, -91);
  drawingContext.lineTo(23, -80);
  drawingContext.stroke();

  drawingContext.fillStyle = '#c48d5c';
  drawingContext.beginPath();
  drawingContext.arc(-45, -78, 6, 0, Math.PI * 2);
  drawingContext.arc(22, -79, 6, 0, Math.PI * 2);
  drawingContext.fill();

  drawingContext.save();
  drawingContext.translate(-46, -80);
  drawingContext.rotate(-0.65 + Math.sin(time / 900) * 0.018);
  drawingContext.strokeStyle = '#563a29';
  drawingContext.lineWidth = 5;
  drawingContext.beginPath();
  drawingContext.moveTo(0, 0);
  drawingContext.lineTo(0, -38);
  drawingContext.stroke();
  drawingContext.fillStyle = '#77756e';
  drawingContext.strokeStyle = '#b6a98d';
  drawingContext.lineWidth = 2;
  drawingContext.beginPath();
  drawingContext.moveTo(-13, -41);
  drawingContext.lineTo(-11, -50);
  drawingContext.lineTo(10, -50);
  drawingContext.lineTo(13, -41);
  drawingContext.lineTo(8, -36);
  drawingContext.lineTo(-8, -36);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.stroke();
  drawingContext.restore();

  drawingContext.fillStyle = '#c48d5c';
  drawingContext.beginPath();
  drawingContext.ellipse(-1, -132, 17, 21, -0.08, 0, Math.PI * 2);
  drawingContext.fill();

  drawingContext.fillStyle = '#33271f';
  drawingContext.beginPath();
  drawingContext.arc(-5, -139, 17, Math.PI, Math.PI * 2);
  drawingContext.lineTo(14, -132);
  drawingContext.lineTo(7, -123);
  drawingContext.lineTo(-12, -125);
  drawingContext.closePath();
  drawingContext.fill();
  drawingContext.fillStyle = '#1b1b18';
  drawingContext.beginPath();
  drawingContext.moveTo(-17, -137);
  drawingContext.quadraticCurveTo(-3, -157, 13, -142);
  drawingContext.lineTo(17, -137);
  drawingContext.quadraticCurveTo(-2, -144, -18, -134);
  drawingContext.closePath();
  drawingContext.fill();

  drawingContext.fillStyle = '#eac68a';
  drawingContext.beginPath();
  drawingContext.arc(7, -132, 1.8, 0, Math.PI * 2);
  drawingContext.fill();

  drawingContext.strokeStyle = '#f3a04d52';
  drawingContext.lineWidth = 2;
  drawingContext.beginPath();
  drawingContext.arc(0, -100, 34 + Math.sin(time / 480) * 1.2, 1.08, 2.08);
  drawingContext.stroke();
  drawingContext.restore();
}

function drawCoalBed(width, height, heat, time, drawingContext) {
  const center = width * 0.5;
  const glowY = height * 0.71;
  const pulse = Math.sin(time / 360) * 0.04;
  const glow = drawingContext.createRadialGradient(center, glowY, 2, center, glowY, width * 0.37);
  glow.addColorStop(0, `rgba(255, ${Math.round(102 + heat * 48)}, 37, ${0.16 + heat * 0.28 + pulse})`);
  glow.addColorStop(1, 'rgba(220, 67, 19, 0)');
  drawingContext.fillStyle = glow;
  drawingContext.fillRect(0, height * 0.36, width, height * 0.64);

  drawingContext.fillStyle = '#181715';
  drawingContext.beginPath();
  drawingContext.ellipse(center, height * 0.77, width * 0.28, height * 0.075, 0, 0, Math.PI * 2);
  drawingContext.fill();

  const coalCount = Math.floor(width / 18);
  for (let index = 0; index < coalCount; index += 1) {
    const seed = index * 47.3;
    const x = center - width * 0.25 + (index / Math.max(1, coalCount - 1)) * width * 0.5;
    const y = height * (0.745 + Math.sin(seed) * 0.027);
    const radius = 2 + ((Math.sin(seed * 2) + 1) * 2.4);
    const glowStrength = clamp(heat * 0.76 + 0.16 + Math.sin(time / 230 + seed) * 0.08, 0.05, 1);
    drawingContext.fillStyle = `rgba(255, ${Math.round(50 + glowStrength * 125)}, ${Math.round(18 + glowStrength * 35)}, ${glowStrength})`;
    drawingContext.beginPath();
    drawingContext.ellipse(x, y, radius * 1.7, radius, seed, 0, Math.PI * 2);
    drawingContext.fill();
  }
}

function drawKilnCores(width, height, time, drawingContext) {
  const centerX = width * 0.5;
  const centerY = height * 0.62;
  const spacing = Math.min(width * 0.055, 48);
  const integrity = state.coreStability / 100;
  const pulse = 0.78 + Math.sin(time / 310) * 0.16;

  drawingContext.save();
  for (let index = 0; index < 3; index += 1) {
    const x = centerX + (index - 1) * spacing;
    const y = centerY + Math.sin(time / 520 + index * 1.7) * 2;
    const radius = Math.max(5, Math.min(width * 0.012, 10));
    const glowAlpha = state.coresFailed ? 0.08 : (0.24 + integrity * 0.48) * pulse;
    const halo = drawingContext.createRadialGradient(x, y, 1, x, y, radius * 3.5);
    halo.addColorStop(0, `rgba(255, 156, 70, ${glowAlpha})`);
    halo.addColorStop(1, 'rgba(255, 75, 32, 0)');
    drawingContext.fillStyle = halo;
    drawingContext.beginPath();
    drawingContext.arc(x, y, radius * 3.5, 0, Math.PI * 2);
    drawingContext.fill();

    drawingContext.fillStyle = state.coresFailed ? '#4b4b45' : `rgba(255, ${Math.round(102 + integrity * 95)}, ${Math.round(42 + integrity * 25)}, ${0.55 + integrity * 0.4})`;
    drawingContext.strokeStyle = state.coresFailed ? '#77766d' : '#ffd18b';
    drawingContext.lineWidth = 1.5;
    drawingContext.beginPath();
    drawingContext.moveTo(x, y - radius * 1.35);
    drawingContext.lineTo(x + radius * 0.82, y - radius * 0.25);
    drawingContext.lineTo(x + radius * 0.58, y + radius * 1.05);
    drawingContext.lineTo(x, y + radius * 1.38);
    drawingContext.lineTo(x - radius * 0.72, y + radius * 0.55);
    drawingContext.lineTo(x - radius * 0.9, y - radius * 0.48);
    drawingContext.closePath();
    drawingContext.fill();
    drawingContext.stroke();

    drawingContext.strokeStyle = state.coresFailed ? '#251e1b' : '#fff0c4';
    drawingContext.lineWidth = 1;
    drawingContext.beginPath();
    drawingContext.moveTo(x, y - radius * 0.8);
    drawingContext.lineTo(x - radius * 0.12, y + radius * 0.15);
    drawingContext.lineTo(x + radius * 0.28, y + radius * 0.72);
    drawingContext.stroke();
  }
  drawingContext.restore();
}

function drawSparks(width, height, time, drawingContext) {
  if (time > state.stokeUntil && Math.random() < 0.08) {
    state.sparks.push({
      x: width * (0.35 + Math.random() * 0.3),
      y: height * 0.72,
      drift: (Math.random() - 0.5) * 0.8,
      life: 0.7 + Math.random() * 0.7,
    });
  }

  state.sparks = state.sparks.filter((spark) => spark.life > 0);
  for (const spark of state.sparks) {
    spark.life -= 0.012;
    spark.x += spark.drift;
    spark.y -= 0.8;
    drawingContext.globalAlpha = clamp(spark.life, 0, 1);
    drawingContext.fillStyle = '#ffc06b';
    drawingContext.fillRect(spark.x, spark.y, 2, 3);
  }
  drawingContext.globalAlpha = 1;
}

function getCharcoalDraftPositions(width, height, time) {
  if (state.level < 2) return [];

  const elapsed = Math.max(0, time - state.levelStartedAt);
  const scale = clamp(width / 1000, 0.48, 1.12);
  const additionalDrafts = [
    { lane: 0.83, amplitude: 0.36, speed: 0.00059, phase: 4.1, radius: 15 },
    { lane: 0.74, amplitude: 0.23, speed: 0.0007, phase: 1.2, radius: 14 },
    { lane: 0.86, amplitude: 0.4, speed: 0.00082, phase: 3.3, radius: 13 },
    { lane: 0.8, amplitude: 0.18, speed: 0.00091, phase: 2.7, radius: 12 },
    { lane: 0.92, amplitude: 0.2, speed: 0.00076, phase: 5.2, radius: 13 },
    { lane: 0.7, amplitude: 0.32, speed: 0.00098, phase: 0.8, radius: 12 },
  ];
  const drafts = [...charcoalDrafts, ...additionalDrafts].slice(0, levelRules[state.level].draftCount);
  const speedScale = 1 + Math.max(0, state.level - 2) * 0.12;
  return drafts.map((draft) => {
    const phase = elapsed * draft.speed * speedScale + draft.phase;
    return {
      x: width * (0.5 + Math.sin(phase) * draft.amplitude),
      y: height * (draft.lane + Math.sin(phase * 0.55) * 0.007),
      radius: draft.radius * scale,
      direction: Math.cos(phase) >= 0 ? 1 : -1,
    };
  });
}

function drawCharcoalDrafts(width, height, time, drawingContext) {
  for (const draft of getCharcoalDraftPositions(width, height, time)) {
    const { x, y, radius, direction } = draft;
    drawingContext.save();
    drawingContext.translate(x, y);
    drawingContext.scale(direction, 1);

    const glow = drawingContext.createRadialGradient(-radius * 0.15, 0, radius * 0.1, 0, 0, radius * 2.1);
    glow.addColorStop(0, 'rgba(242, 100, 43, 0.62)');
    glow.addColorStop(0.42, 'rgba(120, 46, 25, 0.34)');
    glow.addColorStop(1, 'rgba(37, 30, 25, 0)');
    drawingContext.fillStyle = glow;
    drawingContext.fillRect(-radius * 2.2, -radius * 1.2, radius * 4.4, radius * 2.4);

    drawingContext.fillStyle = 'rgba(30, 27, 24, 0.88)';
    drawingContext.beginPath();
    drawingContext.ellipse(-radius * 0.12, 0, radius * 1.35, radius * 0.62, -0.08, 0, Math.PI * 2);
    drawingContext.fill();
    drawingContext.beginPath();
    drawingContext.ellipse(-radius * 0.82, -radius * 0.3, radius * 0.68, radius * 0.35, -0.3, 0, Math.PI * 2);
    drawingContext.fill();

    drawingContext.strokeStyle = `rgba(255, 156, 83, ${0.76 + Math.sin(time * 0.012) * 0.18})`;
    drawingContext.lineWidth = Math.max(1.2, radius * 0.1);
    drawingContext.setLineDash([radius * 0.34, radius * 0.24]);
    drawingContext.lineDashOffset = -time * 0.012;
    drawingContext.beginPath();
    drawingContext.ellipse(0, 0, radius * 1.62, radius * 0.9, 0, 0, Math.PI * 2);
    drawingContext.stroke();
    drawingContext.setLineDash([]);

    drawingContext.strokeStyle = 'rgba(255, 156, 83, 0.96)';
    drawingContext.lineWidth = Math.max(1, radius * 0.08);
    drawingContext.beginPath();
    drawingContext.moveTo(-radius * 1.3, 0);
    drawingContext.lineTo(radius * 0.95, 0);
    drawingContext.stroke();

    drawingContext.fillStyle = '#f18a4d';
    drawingContext.beginPath();
    drawingContext.arc(radius * 0.5, -radius * 0.05, radius * 0.17, 0, Math.PI * 2);
    drawingContext.fill();
    drawingContext.restore();
  }
}

function updateTemperature(delta, time) {
  if (state.level >= 4 && time < state.stokeUntil) {
    state.temperature += delta * 0.01;
  } else if (state.level >= 4 || state.kilnRegulated) {
    state.temperature += (900 - state.temperature) * Math.min(delta / 1800, 1);
  } else if (state.level === 1) {
    state.temperature += (900 - state.temperature) * Math.min(delta / 3200, 1);
  } else if (time < state.stokeUntil) {
    state.temperature += delta * 0.025;
  } else {
    state.temperature -= delta * 0.004;
  }
  state.temperature = clamp(state.temperature, MIN_KILN_TEMPERATURE, MAX_KILN_TEMPERATURE);
  updateCoreStability(delta);
  const roundedTemperature = Math.round(state.temperature);
  temperatureValue.innerHTML = `${roundedTemperature}<span>°C</span>`;
  meterTemperature.textContent = `${roundedTemperature}°C`;
  kilnMeter.setAttribute('aria-valuenow', String(roundedTemperature));
  kilnMeter.setAttribute('aria-valuetext', `${roundedTemperature} degrees Celsius`);
  kilnMeterFill.style.width = `${((state.temperature - MIN_KILN_TEMPERATURE) / (MAX_KILN_TEMPERATURE - MIN_KILN_TEMPERATURE)) * 100}%`;

  const isTempering = state.temperature >= 800 && state.temperature <= 1000;
  heatStatus.textContent = state.coresFailed
    ? 'FRAGILE CORES LOST'
    : state.kilnRegulated
    ? 'KILN ZONE REGULATED'
    : state.temperature >= 1040 ? 'OVERHEAT GUARD'
    : state.pyrometerActive
    ? `${pyrometerFilaments[state.selectedFilament].name} · ${Math.round(state.temperature)}°C`
    : isTempering ? 'TEMPERING RANGE' : state.temperature > 1000 ? 'TOO HOT' : 'BANKED COALS';
  statusMark.classList.toggle('is-tempering', isTempering || state.kilnRegulated);
  statusMark.classList.toggle('is-reading', state.pyrometerActive);
  statusMark.classList.toggle('is-overheat', state.temperature >= 1040 && !state.kilnRegulated);
  kilnMeterFill.classList.toggle('is-working', isTempering || state.kilnRegulated);
  kilnMeterFill.classList.toggle('is-warning', state.temperature > 1000 && state.temperature < 1040);
  kilnMeterFill.classList.toggle('is-overheat', state.temperature >= 1040 && !state.kilnRegulated);
  stokeButton.disabled = state.kilnRegulated || state.coresFailed || state.temperature >= MAX_KILN_TEMPERATURE;
}

function updateCoreStability(delta) {
  if (state.coresFailed) return;

  const overheated = state.temperature > 1000;
  if (overheated) {
    state.coreStability = 0;
  } else {
    const elapsed = Math.min(delta, 50) / 1000;
    let rate;
    if (state.temperature < 800) {
      rate = -(2 + (800 - state.temperature) / 100);
    } else {
      rate = 4.5;
    }
    state.coreStability = clamp(state.coreStability + rate * elapsed, 0, 100);
  }

  const roundedStability = Math.round(state.coreStability);
  coreStabilityValue.textContent = `${roundedStability}%`;
  coreStabilityMeter.setAttribute('aria-valuenow', String(roundedStability));
  coreStabilityMeter.setAttribute('aria-valuetext', `${roundedStability}% core stability`);
  coreStabilityFill.style.width = `${state.coreStability}%`;
  coreStabilityFill.classList.toggle('is-warning', state.coreStability <= 55 && state.coreStability > 25);
  coreStabilityFill.classList.toggle('is-critical', state.coreStability <= 25);

  if (state.coresFailed) {
    coreStabilityStatus.textContent = 'CORE FAILURE · RETRY TO RESTART';
  } else if (state.coreStability <= 25) {
    coreStabilityStatus.textContent = 'CRITICAL · RESTORE SAFE HEAT NOW';
  } else if (state.temperature > 1000) {
    coreStabilityStatus.textContent = 'OVERHEATING · CORES FRACTURING';
  } else if (state.temperature < 800) {
    coreStabilityStatus.textContent = 'TOO COLD · CORES LOSING STABILITY';
  } else {
    coreStabilityStatus.textContent = state.kilnRegulated
      ? 'CORES STABLE · REGULATION HOLDING'
      : 'CORES STABLE · HOLD 800–1,000°C';
  }
  coreStabilityStatus.classList.toggle('is-critical', state.coreStability <= 25);

  if (state.coreStability === 0 && !state.coresFailed) {
    state.coresFailed = true;
    state.player.keys.clear();
    state.matchResult = 'incorrect';
    state.matchFeedback = overheated ? 'GAME OVER · CORE OVERHEATED' : `CORES FRACTURED · RETRY LEVEL ${state.level}`;
    coreStabilityStatus.textContent = overheated
      ? 'GAME OVER · CORE OVERHEATED · RETRY'
      : 'CORE FAILURE · RETRY TO RESTART';
    coreStabilityStatus.classList.add('is-critical');
    updateMatchDisplay();
    showEndScreen(false);
  }
  statusMark.classList.toggle('is-core-failed', state.coresFailed);
}

function retryLevel() {
  state.gameWon = false;
  state.temperature = state.level > 1 ? 900 : 850;
  state.stokeUntil = 0;
  state.lastTime = 0;
  state.coresFailed = false;
  state.coreStability = 100;
  state.matchScore = 0;
  state.sparks = [];
  state.player.x = 0.7;
  state.player.y = 0.74;
  state.player.velocityX = 0;
  state.player.velocityY = 0;
  state.player.keys.clear();
  state.player.facing = 1;
  retryButton.textContent = `Retry Level ${state.level}`;
  beginLevel(state.level);
  updateCoreStability(0);
  endScreen.hidden = true;
  state.gameStarted = true;
  gameScreen.hidden = false;
  titleScreen.classList.add('is-leaving');
  titleScreen.setAttribute('aria-hidden', 'true');
  window.clearTimeout(titleHideTimer);
  titleHideTimer = window.setTimeout(() => { titleScreen.hidden = true; }, 520);
  startGameLoop();
}

function playerCollides(x, y, width, height, radius) {
  const player = getPlayerSpriteBounds(x, y, width, height);
  const anvilScale = Math.min(width / 650, 1.25);
  const bellowsScale = clamp(width / 1000, 0.48, 1.12);
  const centerX = width * 0.5;
  const anvilY = height * 0.78;
  const obstacles = [
    {
      left: centerX - 145 * anvilScale,
      right: centerX + 154 * anvilScale,
      top: anvilY - 9 * anvilScale,
      bottom: anvilY - 9 * anvilScale,
    },
    {
      left: centerX - 56 * anvilScale,
      right: centerX + 56 * anvilScale,
      top: anvilY - 9 * anvilScale,
      bottom: anvilY + 82 * anvilScale,
    },
    {
      left: width * 0.17 - 93 * bellowsScale,
      right: width * 0.17 + 93 * bellowsScale,
      top: height * 0.68 - 53 * bellowsScale,
      bottom: height * 0.68 + 39 * bellowsScale,
    },
  ];

  const spriteBounds = {
    left: player.x - player.width / 2,
    right: player.x + player.width / 2,
    top: player.y - player.height / 2,
    bottom: player.y + player.height / 2,
  };
  const { x: pyrometerX, y: pyrometerY, scale: pyrometerScale } = getPyrometerLayout(width, height);
  obstacles.push({
    left: pyrometerX - 56 * pyrometerScale,
    right: pyrometerX + 56 * pyrometerScale,
    top: pyrometerY - 79 * pyrometerScale,
    bottom: pyrometerY + 79 * pyrometerScale,
  });

  return obstacles.some((obstacle) => spriteBounds.left < obstacle.right
    && spriteBounds.right > obstacle.left
    && spriteBounds.top < obstacle.bottom
    && spriteBounds.bottom > obstacle.top);
}

function getPlayerSpriteBounds(x, y, width, height) {
  const scale = clamp(height / 440, 0.5, 0.92);
  return { x, y: y - 78 * scale, width: 96 * scale, height: 162 * scale };
}

function charcoalDraftOverlap(x, y, width, height, radius, time) {
  const player = getPlayerSpriteBounds(x, y, width, height);
  const left = player.x - player.width / 2;
  const right = player.x + player.width / 2;
  const top = player.y - player.height / 2;
  const bottom = player.y + player.height / 2;
  return getCharcoalDraftPositions(width, height, time).reduce((overlap, draft) => {
    const nearestX = clamp(draft.x, left, right);
    const nearestY = clamp(draft.y, top, bottom);
    const normalizedX = (nearestX - draft.x) / (draft.radius * 1.35);
    const normalizedY = (nearestY - draft.y) / (draft.radius * 0.62);
    return normalizedX * normalizedX + normalizedY * normalizedY < 1 ? 1 : overlap;
  }, 0);
}

function canMovePlayerTo(x, y, currentX, currentY, width, height, radius, time) {
  if (playerCollides(x, y, width, height, radius)) return false;

  const currentOverlap = charcoalDraftOverlap(currentX, currentY, width, height, radius, time);
  const nextOverlap = charcoalDraftOverlap(x, y, width, height, radius, time);
  return nextOverlap <= 0 || nextOverlap < currentOverlap;
}

function updatePlayer(delta, width, height, time) {
  if (state.coresFailed) return;

  const keys = state.player.keys;
  const horizontal = Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'));
  const vertical = Number(keys.has('ArrowDown') || keys.has('KeyS')) - Number(keys.has('ArrowUp') || keys.has('KeyW'));
  let movementX = horizontal;
  let movementY = vertical;
  for (let turn = 0; turn < state.gravityDirection; turn += 1) {
    const previousX = movementX;
    movementX = -movementY;
    movementY = previousX;
  }
  const elapsed = Math.min(delta, 50) / 1000;
  const gravity = gravityDirections[state.gravityDirection];
  const gravityAcceleration = 600;
  const terminalSpeed = 170;
  state.player.velocityX = clamp(state.player.velocityX + gravity.x * gravityAcceleration * elapsed, -terminalSpeed, terminalSpeed);
  state.player.velocityY = clamp(state.player.velocityY + gravity.y * gravityAcceleration * elapsed, -terminalSpeed, terminalSpeed);
  const scale = clamp(height / 440, 0.5, 0.92);
  const radius = 12 * scale;
  const margin = 50 * scale;
  const minX = margin / width;
  const maxX = 1 - margin / width;
  const minY = 0.7 + radius / height;
  const maxY = 0.97 - radius / height;
  const inputMagnitude = Math.hypot(movementX, movementY);
  const movementSpeed = inputMagnitude === 0 ? 0 : 240 / inputMagnitude;
  const deltaX = (movementX * movementSpeed + state.player.velocityX) * elapsed;
  const deltaY = (movementY * movementSpeed + state.player.velocityY) * elapsed;

  if (movementX !== 0) state.player.facing = Math.sign(movementX);
  else if (state.player.velocityX !== 0) state.player.facing = Math.sign(state.player.velocityX);

  const requestedX = state.player.x + deltaX / width;
  const nextX = clamp(requestedX, minX, maxX);
  if (requestedX !== nextX || !canMovePlayerTo(nextX * width, state.player.y * height, state.player.x * width, state.player.y * height, width, height, radius, time)) {
    state.player.velocityX = 0;
  } else {
    state.player.x = nextX;
  }

  const requestedY = state.player.y + deltaY / height;
  const nextY = clamp(requestedY, minY, maxY);
  if (requestedY !== nextY || !canMovePlayerTo(state.player.x * width, nextY * height, state.player.x * width, state.player.y * height, width, height, radius, time)) {
    state.player.velocityY = 0;
  } else {
    state.player.y = nextY;
  }
}

function gameLoop(time) {
  gameLoopFrame = 0;
  if (!state.gameStarted || state.coresFailed || state.gameWon) return;
  const delta = Math.min(time - state.lastTime || 0, 50);
  state.lastTime = time;
  updatePlayer(delta, canvas.clientWidth, canvas.clientHeight, time);
  updateTemperature(delta, time);
  drawForge(time);
  gameLoopFrame = window.requestAnimationFrame(gameLoop);
}

function startGameLoop() {
  if (gameLoopFrame) window.cancelAnimationFrame(gameLoopFrame);
  gameLoopFrame = window.requestAnimationFrame(gameLoop);
}

function titleLoop(time) {
  titleLoopFrame = 0;
  if (state.gameStarted) return;
  drawForge(time, titleCanvas, titleContext);
  titleLoopFrame = window.requestAnimationFrame(titleLoop);
}

function startTitleLoop() {
  if (titleLoopFrame) window.cancelAnimationFrame(titleLoopFrame);
  titleLoopFrame = window.requestAnimationFrame(titleLoop);
}

function startGame() {
  if (state.gameStarted && !state.coresFailed && !state.gameWon) return;
  state.gameStarted = true;
  state.level = Number(levelSelect.value);
  state.coresFailed = false;
  state.gameWon = false;
  state.temperature = state.level > 1 ? 900 : 850;
  state.coreStability = 100;
  state.sparks = [];
  state.stokeUntil = 0;
  state.player.x = 0.7;
  state.player.y = 0.74;
  state.player.velocityX = 0;
  state.player.velocityY = 0;
  state.player.keys.clear();
  state.player.facing = 1;
  beginLevel(state.level);
  state.gameStarted = true;
  state.lastTime = 0;
  endScreen.hidden = true;
  startButton.disabled = true;
  gameScreen.hidden = false;
  resizeCanvas();
  startGameLoop();
  titleScreen.classList.add('is-leaving');
  titleScreen.setAttribute('aria-hidden', 'true');
  window.clearTimeout(titleHideTimer);
  titleHideTimer = window.setTimeout(() => {
    titleScreen.hidden = true;
  }, 520);
}

function stokeFire() {
  if (state.coresFailed || state.kilnRegulated || state.temperature >= MAX_KILN_TEMPERATURE) return;
  state.stokeUntil = performance.now() + (state.level >= 4 ? 300 : 900);
  registerPlayerAction();
  if (levelRules[state.level].stokeBetweenReads && state.needsStoke) {
    state.needsStoke = false;
    state.matchFeedback = 'FIRE RESTORED · MAKE THE NEXT READING';
    state.matchResult = '';
    updateMatchDisplay();
  }
}

stokeButton.addEventListener('click', stokeFire);
const movementCodes = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
window.addEventListener('keydown', (event) => {
  if (state.gameStarted && (state.coresFailed || state.gameWon)) return;
  if (state.gameStarted && !event.repeat && /^Digit[1-4]$/.test(event.code)) {
    selectFilament(Number(event.code.slice(-1)) - 1, true);
  }
  if (state.gameStarted && event.code === 'KeyE' && !event.repeat && isPlayerNearPyrometer(canvas.clientWidth, canvas.clientHeight)) {
    event.preventDefault();
    togglePyrometer();
  }
  if (state.gameStarted && !state.coresFailed && movementCodes.has(event.code)) {
    event.preventDefault();
    if (!event.repeat && !state.player.keys.has(event.code)) registerPlayerAction();
    state.player.keys.add(event.code);
  }
  if (state.gameStarted && !event.repeat && event.code === 'Space' && event.target !== stokeButton) {
    event.preventDefault();
    stokeFire();
  }
});
canvas.addEventListener('click', (event) => {
  if (!state.gameStarted || state.coresFailed || state.gameWon) return;
  const bounds = canvas.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  const layout = getPyrometerLayout(bounds.width, bounds.height);
  const selected = getFilamentAt(x, y, bounds.width, bounds.height);
  if (selected !== -1) {
    selectFilament(selected);
  } else if (Math.abs(x - layout.x) <= 70 * layout.scale && Math.abs(y - layout.y) <= 92 * layout.scale) {
    togglePyrometer();
  }
});
filamentChoiceButtons.forEach((button) => {
  button.addEventListener('click', () => {
    selectFilament(Number(button.dataset.filament));
  });
});
canvas.addEventListener('pointermove', (event) => {
  if (!state.gameStarted) return;
  const bounds = canvas.getBoundingClientRect();
  const layout = getPyrometerLayout(bounds.width, bounds.height);
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  const overInstrument = Math.abs(x - layout.x) <= 70 * layout.scale && Math.abs(y - layout.y) <= 92 * layout.scale;
  canvas.style.cursor = getFilamentAt(x, y, bounds.width, bounds.height) !== -1 || overInstrument
    ? 'pointer'
    : 'default';
});
canvas.addEventListener('pointerleave', () => {
  canvas.style.cursor = 'default';
});
window.addEventListener('keyup', (event) => {
  state.player.keys.delete(event.code);
});
window.addEventListener('blur', () => {
  state.player.keys.clear();
});
window.addEventListener('resize', () => {
  resizeCanvas();
  resizeCanvas(titleCanvas, titleContext);
});
document.querySelector('#year').textContent = new Date().getFullYear();

startButton.addEventListener('click', startGame);
retryButton.addEventListener('click', retryLevel);
restartButton.addEventListener('click', retryLevel);
endRestartButton.addEventListener('click', () => {
  if (state.gameWon) {
    state.level = 1;
    levelSelect.value = '1';
  }
  retryLevel();
});
endLevelSelectButton.addEventListener('click', showLevelSelect);
inGameLevelSelectButton.addEventListener('click', showLevelSelect);
updateGravityHud();
updateMatchDisplay();
updateCoreStability(0);
resizeCanvas(titleCanvas, titleContext);
startTitleLoop();