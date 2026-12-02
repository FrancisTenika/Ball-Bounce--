"use strict";

/*
 * BALL BOUNCE — Development Roadmap
 * Exactly 15 levels are planned across exactly 25 development phases.
 * Phase 1 canvas setup is preserved. Opening-screen work extends that core.
 *
 * Level groups:
 * 01–03 Neon Basics | 04–06 Momentum | 07–09 Obstacles
 * 10–12 Precision | 13–15 Master Arcade
 *
 * Phase roadmap:
 * 01 Core canvas setup            02 Ball physics
 * 03 Paddle controls             04 Collision detection
 * 05 Bounce mechanics            06 Level configuration
 * 07 Obstacles                   08 Collectibles
 * 09 Scoring                     10 Lives and checkpoints
 * 11 Start/pause flow            12 Level transitions
 * 13 Particle effects            14 Sound effects
 * 15 Combo system                16 Power-ups
 * 17 Difficulty scaling          18 Enemy hazards
 * 19 Moving platforms            20 Special goals
 * 21 Save progress               22 Achievements
 * 23 Responsive polish           24 Accessibility and QA
 * 25 Final release
 */

const GAME_CONFIG = Object.freeze({
  phase: 1,
  totalPhases: 25,
  level: 1,
  totalLevels: 15,
  targetWidth: 960,
  targetHeight: 540
});

const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const openingScreen = document.getElementById("openingScreen");
const guideModal = document.getElementById("guideModal");
const startButton = document.getElementById("startButton");
const guideStartButton = document.getElementById("guideStartButton");
const guideButton = document.getElementById("guideButton");
const closeGuide = document.getElementById("closeGuide");
const soundToggle = document.getElementById("soundToggle");
const soundLabel = document.getElementById("soundLabel");
const levelValue = document.getElementById("levelValue");
const phaseValue = document.getElementById("phaseValue");
const statusText = document.getElementById("statusText");

const openingParticles = [];
const gameplay = {
  started: false,
  soundEnabled: true,
  keys: new Set(),
  paddleX: 420,
  paddleWidth: 120,
  ballX: 480,
  ballY: 240,
  ballVX: 175,
  ballVY: 210,
  radius: 18,
  particles: []
};
let previousTime = 0;
let audioContext = null;

const palette = ["#35f2ff", "#ff4fd8", "#ffe66d", "#9a7cff"];

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * scale));
  canvas.height = Math.max(1, Math.round(rect.height * scale));
  context.setTransform(canvas.width / GAME_CONFIG.targetWidth, 0, 0, canvas.height / GAME_CONFIG.targetHeight, 0, 0);
}

function createOpeningParticles() {
  openingParticles.length = 0;
  for (let i = 0; i < 42; i += 1) {
    openingParticles.push({
      x: Math.random() * GAME_CONFIG.targetWidth,
      y: Math.random() * GAME_CONFIG.targetHeight,
      size: 1 + Math.random() * 2.5,
      speed: 8 + Math.random() * 22,
      color: palette[i % palette.length],
      phase: Math.random() * Math.PI * 2
    });
  }
}

function playTone(frequency = 440, duration = 0.08) {
  if (!gameplay.soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (_error) {
    gameplay.soundEnabled = false;
  }
}

function drawBackground(time) {
  const width = GAME_CONFIG.targetWidth;
  const height = GAME_CONFIG.targetHeight;
  const glowTime = time * 0.001;

  context.clearRect(0, 0, width, height);
  const background = context.createRadialGradient(width * 0.5, height * 0.52, 20, width * 0.5, height * 0.52, 430);
  background.addColorStop(0, "rgba(39, 18, 96, 0.95)");
  background.addColorStop(0.55, "rgba(16, 7, 52, 0.96)");
  background.addColorStop(1, "#070219");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.save();
  context.strokeStyle = "rgba(53, 242, 255, 0.09)";
  context.lineWidth = 1;
  for (let x = 40; x < width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 40; y < height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  context.restore();

  context.save();
  for (const particle of openingParticles) {
    particle.y -= particle.speed * 0.012;
    if (particle.y < -8) particle.y = height + 8;
    const twinkle = 0.35 + (Math.sin(glowTime * 3 + particle.phase) + 1) * 0.32;
    context.globalAlpha = twinkle;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 12;
    context.beginPath();
    context.arc(particle.x + Math.sin(glowTime + particle.phase) * 5, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawOpeningBall(time) {
  const width = GAME_CONFIG.targetWidth;
  const height = GAME_CONFIG.targetHeight;
  const glowTime = time * 0.001;
  const ballY = height * 0.43 + Math.abs(Math.sin(glowTime * 1.8)) * 58;

  context.save();
  context.translate(width * 0.5, ballY);
  context.beginPath();
  context.arc(0, 0, 78, 0, Math.PI * 2);
  context.strokeStyle = "rgba(255, 79, 216, 0.16)";
  context.lineWidth = 18;
  context.stroke();

  const pulse = 1 + Math.sin(glowTime * 2) * 0.035;
  context.scale(pulse, pulse);
  const ballGradient = context.createRadialGradient(-18, -22, 4, 0, 0, 54);
  ballGradient.addColorStop(0, "#fff9af");
  ballGradient.addColorStop(0.22, "#ffe66d");
  ballGradient.addColorStop(0.65, "#ff8b5c");
  ballGradient.addColorStop(1, "#ff4fd8");
  context.shadowColor = "#ff70dd";
  context.shadowBlur = 32;
  context.fillStyle = ballGradient;
  context.beginPath();
  context.arc(0, 0, 52, 0, Math.PI * 2);
  context.fill();

  context.globalAlpha = 0.24;
  context.fillStyle = "#35f2ff";
  context.beginPath();
  context.ellipse(0, 78, 34, 7, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function emitGlow(x, y, color = "#35f2ff") {
  for (let i = 0; i < 6; i += 1) {
    gameplay.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 180,
      vy: (Math.random() - 0.5) * 180,
      life: 1,
      size: 2 + Math.random() * 4,
      color
    });
  }
}

function updateGameplay(delta) {
  if (gameplay.keys.has("ArrowLeft") || gameplay.keys.has("a")) gameplay.paddleX -= 430 * delta;
  if (gameplay.keys.has("ArrowRight") || gameplay.keys.has("d")) gameplay.paddleX += 430 * delta;
  gameplay.paddleX = Math.max(20, Math.min(GAME_CONFIG.targetWidth - gameplay.paddleWidth - 20, gameplay.paddleX));

  gameplay.ballX += gameplay.ballVX * delta;
  gameplay.ballY += gameplay.ballVY * delta;

  if (gameplay.ballX - gameplay.radius < 0 || gameplay.ballX + gameplay.radius > GAME_CONFIG.targetWidth) {
    gameplay.ballVX *= -1;
    gameplay.ballX = Math.max(gameplay.radius, Math.min(GAME_CONFIG.targetWidth - gameplay.radius, gameplay.ballX));
    playTone(330);
  }
  if (gameplay.ballY - gameplay.radius < 0) {
    gameplay.ballVY = Math.abs(gameplay.ballVY);
    playTone(410);
  }

  const paddleY = 480;
  if (gameplay.ballVY > 0 && gameplay.ballY + gameplay.radius >= paddleY && gameplay.ballY - gameplay.radius <= paddleY + 16 &&
      gameplay.ballX >= gameplay.paddleX && gameplay.ballX <= gameplay.paddleX + gameplay.paddleWidth) {
    gameplay.ballVY = -Math.abs(gameplay.ballVY);
    const offset = (gameplay.ballX - (gameplay.paddleX + gameplay.paddleWidth / 2)) / (gameplay.paddleWidth / 2);
    gameplay.ballVX += offset * 70;
    emitGlow(gameplay.ballX, paddleY, "#35f2ff");
    playTone(520 + Math.abs(offset) * 180);
  }

  if (gameplay.ballY - gameplay.radius > GAME_CONFIG.targetHeight) {
    gameplay.ballX = 480;
    gameplay.ballY = 240;
    gameplay.ballVX = 175;
    gameplay.ballVY = 210;
    statusText.textContent = "BALL RESTORE // TRY AGAIN";
  }

  for (const particle of gameplay.particles) {
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.life -= 1.8 * delta;
  }
  gameplay.particles = gameplay.particles.filter((particle) => particle.life > 0);
}

function drawGameplay() {
  const paddleY = 480;

  context.save();
  context.shadowColor = "#35f2ff";
  context.shadowBlur = 22;
  context.fillStyle = "#35f2ff";
  context.fillRect(gameplay.paddleX, paddleY, gameplay.paddleWidth, 12);
  context.fillStyle = "#d9feff";
  context.fillRect(gameplay.paddleX + 12, paddleY + 2, gameplay.paddleWidth - 24, 3);
  context.restore();

  context.save();
  context.shadowColor = "#ff70dd";
  context.shadowBlur = 28;
  const gradient = context.createRadialGradient(gameplay.ballX - 5, gameplay.ballY - 7, 2, gameplay.ballX, gameplay.ballY, gameplay.radius);
  gradient.addColorStop(0, "#fff9af");
  gradient.addColorStop(0.3, "#ffe66d");
  gradient.addColorStop(1, "#ff4fd8");
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(gameplay.ballX, gameplay.ballY, gameplay.radius, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.save();
  for (const particle of gameplay.particles) {
    context.globalAlpha = particle.life;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 10;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function animate(time) {
  const delta = Math.min((time - previousTime) / 1000 || 0, 0.033);
  previousTime = time;
  drawBackground(time);

  if (!gameplay.started) {
    drawOpeningBall(time);
  } else {
    updateGameplay(delta);
    drawGameplay();
  }

  requestAnimationFrame(animate);
}

function closeGuideModal() {
  guideModal.hidden = true;
  guideButton.focus();
}

function startGame() {
  if (gameplay.started) return;
  gameplay.started = true;
  openingScreen.classList.add("hidden");
  guideModal.hidden = true;
  statusText.textContent = "GAME ACTIVE";
  playTone(620, 0.12);
  canvas.focus?.();
}

function toggleSound() {
  gameplay.soundEnabled = !gameplay.soundEnabled;
  soundToggle.setAttribute("aria-pressed", String(gameplay.soundEnabled));
  soundToggle.setAttribute("aria-label", gameplay.soundEnabled ? "Turn sound off" : "Turn sound on");
  soundLabel.textContent = gameplay.soundEnabled ? "SOUND ON" : "SOUND OFF";
  if (gameplay.soundEnabled) playTone(660);
}

function initializeGame() {
  levelValue.textContent = String(GAME_CONFIG.level).padStart(2, "0");
  phaseValue.textContent = String(GAME_CONFIG.phase).padStart(2, "0");
  statusText.textContent = "SYSTEM READY";
  createOpeningParticles();
  resizeCanvas();
  requestAnimationFrame(animate);
}

startButton.addEventListener("click", startGame);
guideStartButton.addEventListener("click", startGame);
guideButton.addEventListener("click", () => {
  guideModal.hidden = false;
  closeGuide.focus();
  playTone(480, 0.06);
});
closeGuide.addEventListener("click", closeGuideModal);
guideModal.addEventListener("click", (event) => {
  if (event.target === guideModal) closeGuideModal();
});
soundToggle.addEventListener("click", toggleSound);
window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  gameplay.keys.add(key);
  if (event.key === "Escape" && !guideModal.hidden) closeGuideModal();
});
window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  gameplay.keys.delete(key);
});
canvas.addEventListener("pointermove", (event) => {
  if (!gameplay.started) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * GAME_CONFIG.targetWidth;
  gameplay.paddleX = Math.max(20, Math.min(GAME_CONFIG.targetWidth - gameplay.paddleWidth - 20, x - gameplay.paddleWidth / 2));
});
window.addEventListener("resize", resizeCanvas);
window.addEventListener("DOMContentLoaded", initializeGame);
