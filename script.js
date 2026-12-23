const canvas = document.querySelector('#forge-canvas');
const context = canvas.getContext('2d');
const titleCanvas = document.querySelector('#title-canvas');
const titleContext = titleCanvas.getContext('2d');
const titleScreen = document.querySelector('#title-screen');
const gameScreen = document.querySelector('#game-screen');
const startButton = document.querySelector('#start-button');
const temperatureValue = document.querySelector('#temperature-value');
const heatStatus = document.querySelector('#heat-status');
const statusMark = document.querySelector('#status-mark');
const stokeButton = document.querySelector('#stoke-button');

const state = {
  temperature: 680,
  lastTime: 0,
  stokeUntil: 0,
  sparks: [],
  gameStarted: false,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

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
  drawHood(width, height, drawingContext);
  drawAnvil(width, height, drawingContext);
  drawCoalBed(width, height, heat, time, drawingContext);
  drawSparks(width, height, time, drawingContext);
}

function drawBrickwork(width, height, drawingContext) {
  drawingContext.strokeStyle = '#99908014';
  drawingContext.lineWidth = 1;
  const brickHeight = 38;
  for (let row = 0; row < height * 0.62 / brickHeight; row += 1) {
    const y = row * brickHeight + 12;
    const offset = row % 2 ? -42 : 0;
    drawingContext.beginPath();
    drawingContext.moveTo(0, y);
    drawingContext.lineTo(width, y);
    for (let x = offset; x < width; x += 84) {
      drawingContext.moveTo(x, y - brickHeight);
      drawingContext.lineTo(x, y);
    }
    drawingContext.stroke();
  }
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

function updateTemperature(delta, time) {
  if (time < state.stokeUntil) {
    state.temperature += delta * 0.025;
  } else {
    state.temperature -= delta * 0.004;
  }
  state.temperature = clamp(state.temperature, 350, 1250);
  temperatureValue.innerHTML = `${Math.round(state.temperature)}<span>°C</span>`;

  const isTempering = state.temperature >= 800 && state.temperature <= 1000;
  heatStatus.textContent = isTempering ? 'TEMPERING RANGE' : state.temperature > 1000 ? 'TOO HOT' : 'BANKED COALS';
  statusMark.classList.toggle('is-tempering', isTempering);
}

function gameLoop(time) {
  const delta = Math.min(time - state.lastTime || 0, 50);
  state.lastTime = time;
  updateTemperature(delta, time);
  drawForge(time);
  window.requestAnimationFrame(gameLoop);
}

function titleLoop(time) {
  if (state.gameStarted) return;
  drawForge(time, titleCanvas, titleContext);
  window.requestAnimationFrame(titleLoop);
}

function startGame() {
  if (state.gameStarted) return;
  state.gameStarted = true;
  state.lastTime = 0;
  startButton.disabled = true;
  gameScreen.hidden = false;
  resizeCanvas();
  window.requestAnimationFrame(gameLoop);
  titleScreen.classList.add('is-leaving');
  titleScreen.setAttribute('aria-hidden', 'true');
  window.setTimeout(() => {
    titleScreen.hidden = true;
  }, 520);
}

function stokeFire() {
  state.stokeUntil = performance.now() + 900;
}

stokeButton.addEventListener('click', stokeFire);
window.addEventListener('keydown', (event) => {
  if (state.gameStarted && event.code === 'Space' && event.target !== stokeButton) {
    event.preventDefault();
    stokeFire();
  }
});
window.addEventListener('resize', () => {
  resizeCanvas();
  resizeCanvas(titleCanvas, titleContext);
});
document.querySelector('#year').textContent = new Date().getFullYear();

startButton.addEventListener('click', startGame);
resizeCanvas(titleCanvas, titleContext);
window.requestAnimationFrame(titleLoop);