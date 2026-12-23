const canvas = document.querySelector('#forge-canvas');
const context = canvas.getContext('2d');
const temperatureValue = document.querySelector('#temperature-value');
const heatStatus = document.querySelector('#heat-status');
const statusMark = document.querySelector('#status-mark');
const stokeButton = document.querySelector('#stoke-button');

const state = {
  temperature: 680,
  lastTime: 0,
  stokeUntil: 0,
  sparks: [],
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * pixelRatio);
  canvas.height = Math.round(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function drawForge(time) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const heat = clamp((state.temperature - 500) / 600, 0, 1);
  context.clearRect(0, 0, width, height);

  const wall = context.createLinearGradient(0, 0, 0, height);
  wall.addColorStop(0, '#282725');
  wall.addColorStop(0.62, '#191a18');
  wall.addColorStop(1, '#10110f');
  context.fillStyle = wall;
  context.fillRect(0, 0, width, height);

  drawBrickwork(width, height);
  drawHood(width, height);
  drawAnvil(width, height);
  drawCoalBed(width, height, heat, time);
  drawSparks(width, height, time);
}

function drawBrickwork(width, height) {
  context.strokeStyle = '#99908014';
  context.lineWidth = 1;
  const brickHeight = 38;
  for (let row = 0; row < height * 0.62 / brickHeight; row += 1) {
    const y = row * brickHeight + 12;
    const offset = row % 2 ? -42 : 0;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    for (let x = offset; x < width; x += 84) {
      context.moveTo(x, y - brickHeight);
      context.lineTo(x, y);
    }
    context.stroke();
  }
}

function drawHood(width, height) {
  const center = width * 0.5;
  context.fillStyle = '#111211';
  context.beginPath();
  context.moveTo(center - width * 0.23, 0);
  context.lineTo(center + width * 0.23, 0);
  context.lineTo(center + width * 0.17, height * 0.39);
  context.lineTo(center - width * 0.17, height * 0.39);
  context.closePath();
  context.fill();
  context.strokeStyle = '#8d79614a';
  context.stroke();
}

function drawAnvil(width, height) {
  const center = width * 0.5;
  const baseY = height * 0.78;
  const scale = Math.min(width / 650, 1.25);
  context.save();
  context.translate(center, baseY);
  context.scale(scale, scale);
  context.fillStyle = '#343835';
  context.strokeStyle = '#74756c';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-145, -25);
  context.lineTo(-95, -45);
  context.lineTo(88, -45);
  context.lineTo(154, -25);
  context.lineTo(148, -10);
  context.lineTo(72, -9);
  context.lineTo(48, 18);
  context.lineTo(55, 82);
  context.lineTo(95, 94);
  context.lineTo(-88, 94);
  context.lineTo(-49, 82);
  context.lineTo(-43, 18);
  context.lineTo(-72, -9);
  context.lineTo(-139, -9);
  context.closePath();
  context.fill();
  context.stroke();
  context.strokeStyle = '#c1beb259';
  context.beginPath();
  context.moveTo(-115, -35);
  context.lineTo(91, -35);
  context.stroke();
  context.restore();
}

function drawCoalBed(width, height, heat, time) {
  const center = width * 0.5;
  const glowY = height * 0.71;
  const pulse = Math.sin(time / 360) * 0.04;
  const glow = context.createRadialGradient(center, glowY, 2, center, glowY, width * 0.37);
  glow.addColorStop(0, `rgba(255, ${Math.round(102 + heat * 48)}, 37, ${0.16 + heat * 0.28 + pulse})`);
  glow.addColorStop(1, 'rgba(220, 67, 19, 0)');
  context.fillStyle = glow;
  context.fillRect(0, height * 0.36, width, height * 0.64);

  context.fillStyle = '#181715';
  context.beginPath();
  context.ellipse(center, height * 0.77, width * 0.28, height * 0.075, 0, 0, Math.PI * 2);
  context.fill();

  const coalCount = Math.floor(width / 18);
  for (let index = 0; index < coalCount; index += 1) {
    const seed = index * 47.3;
    const x = center - width * 0.25 + (index / Math.max(1, coalCount - 1)) * width * 0.5;
    const y = height * (0.745 + Math.sin(seed) * 0.027);
    const radius = 2 + ((Math.sin(seed * 2) + 1) * 2.4);
    const glowStrength = clamp(heat * 0.76 + 0.16 + Math.sin(time / 230 + seed) * 0.08, 0.05, 1);
    context.fillStyle = `rgba(255, ${Math.round(50 + glowStrength * 125)}, ${Math.round(18 + glowStrength * 35)}, ${glowStrength})`;
    context.beginPath();
    context.ellipse(x, y, radius * 1.7, radius, seed, 0, Math.PI * 2);
    context.fill();
  }
}

function drawSparks(width, height, time) {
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
    context.globalAlpha = clamp(spark.life, 0, 1);
    context.fillStyle = '#ffc06b';
    context.fillRect(spark.x, spark.y, 2, 3);
  }
  context.globalAlpha = 1;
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

function stokeFire() {
  state.stokeUntil = performance.now() + 900;
}

stokeButton.addEventListener('click', stokeFire);
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && event.target !== stokeButton) {
    event.preventDefault();
    stokeFire();
  }
});
window.addEventListener('resize', resizeCanvas);
document.querySelector('#year').textContent = new Date().getFullYear();

resizeCanvas();
window.requestAnimationFrame(gameLoop);