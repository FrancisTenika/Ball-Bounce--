"use strict";

/*
 * BALL BOUNCE — Development Roadmap
 * Exactly 15 levels are planned across exactly 25 development phases.
 * This file currently implements Phase 1 only. Future phases must extend
 * the existing systems rather than replacing them.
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
const levelValue = document.getElementById("levelValue");
const phaseValue = document.getElementById("phaseValue");
const statusText = document.getElementById("statusText");

let lastTime = 0;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;

  canvas.width = Math.max(1, Math.round(rect.width * scale));
  canvas.height = Math.max(1, Math.round(rect.height * scale));
  context.setTransform(
    canvas.width / GAME_CONFIG.targetWidth,
    0,
    0,
    canvas.height / GAME_CONFIG.targetHeight,
    0,
    0
  );
}

function drawPhaseOne(timestamp = 0) {
  const width = GAME_CONFIG.targetWidth;
  const height = GAME_CONFIG.targetHeight;
  const glowTime = timestamp * 0.001;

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
  context.translate(width * 0.5, height * 0.47);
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
  context.restore();

  context.save();
  context.textAlign = "center";
  context.fillStyle = "rgba(255, 255, 255, 0.95)";
  context.font = "800 30px Trebuchet MS, Arial";
  context.shadowColor = "#35f2ff";
  context.shadowBlur = 18;
  context.fillText("BALL BOUNCE", width * 0.5, height * 0.78);
  context.fillStyle = "#a99ac5";
  context.shadowBlur = 0;
  context.font = "700 13px Trebuchet MS, Arial";
  context.fillText("CORE SYSTEM INITIALIZED", width * 0.5, height * 0.84);
  context.restore();

  lastTime = timestamp;
  requestAnimationFrame(drawPhaseOne);
}

function initializeGame() {
  levelValue.textContent = String(GAME_CONFIG.level).padStart(2, "0");
  phaseValue.textContent = String(GAME_CONFIG.phase).padStart(2, "0");
  statusText.textContent = "SYSTEM READY";

  resizeCanvas();
  drawPhaseOne();
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("DOMContentLoaded", initializeGame);
