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

const DIFFICULTY_CURVE = Object.freeze(
  Array.from({ length: 15 }, (_, index) => ({
    ballSpeed: 182 + index * 9,
    paddleWidth: Math.max(58, 124 - index * 5),
    gravity: 410 + index * 16,
    platformSpeedScale: 0.78 + index * 0.025,
    platformRangeScale: 0.86 + index * 0.012,
    speedRamp: index >= 3 ? Math.min(10 + index - 3, 20) : 0,
    hazardInterval: Math.max(580, 2200 - index * 110)
  }))
);

const LEVELS = Object.freeze([
  {
    name: "Two-Step Signal",
    objective: "Activate the neon target",
    paddleWidth: 124,
    gravity: 410,
    ballSpeed: 182,
    platforms: [
      { x: 230, y: 410, width: 210, height: 12, moving: false },
      { x: 520, y: 330, width: 210, height: 12, moving: false },
      { x: 720, y: 250, width: 170, height: 12, moving: true, range: 28, rangeY: 18, speed: 0.001 }
    ],
    obstacles: [{ x: 445, y: 235, width: 34, height: 34, shape: "diamond" }],
    targets: [{ x: 605, y: 292, radius: 22, active: true }],
    hazards: []
  },
  {
    name: "Twin Pulse",
    objective: "Activate both targets",
    paddleWidth: 112,
    gravity: 430,
    ballSpeed: 194,
    platforms: [
      { x: 120, y: 390, width: 150, height: 12, moving: true, range: 50, rangeY: 12, speed: 0.0015 },
      { x: 405, y: 330, width: 150, height: 12, moving: true, range: 45, rangeY: 10, speed: 0.0018 },
      { x: 690, y: 390, width: 150, height: 12, moving: true, range: 50, rangeY: 16, speed: 0.0013 }
    ],
    obstacles: [{ x: 456, y: 210, width: 48, height: 48, shape: "square" }],
    targets: [
      { x: 195, y: 352, radius: 20, active: true },
      { x: 765, y: 352, radius: 20, active: true }
    ],
    hazards: [
      { x: 120, y: 175, width: 720, height: 10, direction: 1, timed: false },
      { x: 300, y: 465, width: 360, height: 10, direction: -1, timed: false }
    ]
  },
  {
    name: "Shifting Rift",
    objective: "Hit the split targets before the rift closes",
    paddleWidth: 104,
    gravity: 445,
    ballSpeed: 205,
    platforms: [
      { x: 95, y: 400, width: 170, height: 12, moving: true, range: 85, rangeY: 28, speed: 0.0019, phase: 0.2 },
      { x: 370, y: 335, width: 125, height: 12, moving: true, range: 105, rangeY: 38, speed: 0.0023, phase: 1.7 },
      { x: 690, y: 270, width: 165, height: 12, moving: true, range: 70, rangeY: 32, speed: 0.0016, phase: 3.1 }
    ],
    obstacles: [
      { x: 310, y: 220, width: 38, height: 38, shape: "diamond" },
      { x: 610, y: 410, width: 42, height: 42, shape: "square" }
    ],
    targets: [
      { x: 185, y: 260, radius: 20, active: true },
      { x: 790, y: 220, radius: 20, active: true }
    ],
    hazards: [{ x: 150, y: 160, width: 660, height: 9, direction: 1, timed: true, interval: 2200, phase: 300 }]
  },
  {
    name: "Velocity Lock",
    objective: "Survive the speed surge and activate both cores",
    paddleWidth: 92,
    gravity: 470,
    ballSpeed: 220,
    platforms: [
      { x: 120, y: 405, width: 112, height: 11, moving: true, range: 42, rangeY: 18, speed: 0.0022 },
      { x: 420, y: 340, width: 105, height: 11, moving: true, range: 38, rangeY: 24, speed: 0.0026 },
      { x: 728, y: 405, width: 112, height: 11, moving: true, range: 42, rangeY: 18, speed: 0.0021 }
    ],
    obstacles: [
      { x: 260, y: 250, width: 34, height: 34, shape: "diamond" },
      { x: 665, y: 250, width: 34, height: 34, shape: "diamond" }
    ],
    targets: [
      { x: 300, y: 190, radius: 18, active: true },
      { x: 660, y: 190, radius: 18, active: true }
    ],
    hazards: [
      { x: 180, y: 290, width: 210, height: 9, direction: 1, timed: true, interval: 1800, phase: 0 },
      { x: 570, y: 290, width: 210, height: 9, direction: -1, timed: true, interval: 1500, phase: 700 }
    ],
    speedRamp: 7
  },
  {
    name: "Vanishing Ascent",
    objective: "Make three precise jumps and activate the summit core",
    paddleWidth: 88,
    gravity: 485,
    ballSpeed: 228,
    platforms: [
      { x: 115, y: 420, width: 125, height: 11, moving: false, disappearing: true, cycle: 2300, phase: 0 },
      { x: 330, y: 365, width: 105, height: 11, moving: false, disappearing: true, cycle: 1900, phase: 600 },
      { x: 525, y: 305, width: 105, height: 11, moving: true, range: 55, rangeY: 16, speed: 0.0024, disappearing: true, cycle: 2200, phase: 1100 },
      { x: 735, y: 240, width: 120, height: 11, moving: true, range: 38, rangeY: 12, speed: 0.0021, disappearing: true, cycle: 1700, phase: 400 }
    ],
    obstacles: [{ x: 455, y: 205, width: 36, height: 36, shape: "diamond" }],
    targets: [{ x: 790, y: 200, radius: 20, active: true }],
    hazards: [{ x: 145, y: 310, width: 670, height: 8, direction: 1, timed: true, interval: 1250, phase: 300 }],
    preciseJump: true
  },
  {
    name: "Gravity Reversal",
    objective: "Control the reversed gravity and activate both polarity cores",
    paddleWidth: 96,
    gravity: 505,
    ballSpeed: 238,
    platforms: [
      { x: 150, y: 420, width: 145, height: 11, moving: true, range: 50, rangeY: 20, speed: 0.0021 },
      { x: 405, y: 335, width: 150, height: 11, moving: true, range: 75, rangeY: 35, speed: 0.0028 },
      { x: 690, y: 250, width: 145, height: 11, moving: true, range: 45, rangeY: 18, speed: 0.0023 }
    ],
    obstacles: [
      { x: 280, y: 170, width: 42, height: 42, moving: true, range: 110, speed: 0.0018, shape: "diamond" },
      { x: 600, y: 390, width: 42, height: 42, moving: true, range: 95, speed: 0.0022, shape: "square" }
    ],
    targets: [
      { x: 220, y: 135, radius: 20, active: true },
      { x: 740, y: 210, radius: 20, active: true }
    ],
    hazards: [{ x: 120, y: 300, width: 720, height: 9, direction: -1, timed: true, interval: 1600, phase: 900 }],
    gravityShift: 2400,
    directionShift: 2600,
    speedRamp: 8
  },
  {
    name: "Spike Meridian",
    objective: "Cross the spike gates and activate the timing core",
    paddleWidth: 84,
    gravity: 520,
    ballSpeed: 246,
    platforms: [
      { x: 105, y: 410, width: 118, height: 10, moving: false, dangerous: true },
      { x: 335, y: 350, width: 108, height: 10, moving: true, range: 72, rangeY: 22, speed: 0.0026 },
      { x: 555, y: 285, width: 100, height: 10, moving: true, range: 82, rangeY: 28, speed: 0.0031 },
      { x: 760, y: 215, width: 118, height: 10, moving: true, range: 35, rangeY: 12, speed: 0.0024 }
    ],
    obstacles: [{ x: 430, y: 220, width: 38, height: 38, shape: "spike", moving: true, range: 130, speed: 0.0028 }],
    targets: [{ x: 820, y: 175, radius: 20, active: true }],
    hazards: [
      { x: 210, y: 330, width: 180, height: 12, direction: 1, timed: true, interval: 1450, phase: 200, spikes: true },
      { x: 575, y: 390, width: 190, height: 12, direction: -1, timed: true, interval: 1250, phase: 600, spikes: true }
    ],
    speedRamp: 9
  },
  {
    name: "Split Nova",
    objective: "Use all three paths to activate both nova targets",
    paddleWidth: 80,
    gravity: 535,
    ballSpeed: 252,
    platforms: [
      { x: 95, y: 410, width: 150, height: 10, moving: true, range: 38, rangeY: 24, speed: 0.0026, phase: 0.2 },
      { x: 405, y: 350, width: 150, height: 10, moving: true, range: 58, rangeY: 30, speed: 0.003, phase: 1.8 },
      { x: 715, y: 410, width: 150, height: 10, moving: true, range: 38, rangeY: 24, speed: 0.0025, phase: 3.2 }
    ],
    obstacles: [
      { x: 270, y: 260, width: 36, height: 36, shape: "diamond", moving: true, range: 70, speed: 0.0022 },
      { x: 650, y: 260, width: 36, height: 36, shape: "diamond", moving: true, range: 70, speed: 0.0025 }
    ],
    targets: [
      { x: 180, y: 180, radius: 20, active: true },
      { x: 780, y: 180, radius: 20, active: true }
    ],
    hazards: [
      { x: 340, y: 240, width: 280, height: 10, direction: 1, timed: true, interval: 1200, phase: 350, spikes: true }
    ],
    multipleBalls: 2,
    speedRamp: 10
  },
  {
    name: "Vanishing Maze",
    objective: "Ride the surprise gaps and activate the escape core",
    paddleWidth: 78,
    gravity: 550,
    ballSpeed: 260,
    platforms: [
      { x: 90, y: 405, width: 135, height: 11, moving: false, disappearing: true, cycle: 2100, phase: 100, surpriseGap: true },
      { x: 300, y: 350, width: 125, height: 11, moving: true, range: 52, rangeY: 22, speed: 0.003, disappearing: true, cycle: 1700, phase: 750 },
      { x: 525, y: 290, width: 118, height: 11, moving: true, range: 68, rangeY: 30, speed: 0.0034, disappearing: true, cycle: 1900, phase: 420, surpriseGap: true },
      { x: 735, y: 225, width: 145, height: 11, moving: true, range: 40, rangeY: 18, speed: 0.0028, disappearing: true, cycle: 1500, phase: 900 }
    ],
    obstacles: [{ x: 430, y: 205, width: 42, height: 42, moving: true, range: 125, speed: 0.0031, shape: "spike" }],
    targets: [{ x: 805, y: 185, radius: 19, active: true }],
    hazards: [
      { x: 195, y: 285, width: 150, height: 8, direction: 1, timed: true, interval: 1150, phase: 300 },
      { x: 615, y: 355, width: 150, height: 8, direction: -1, timed: true, interval: 1050, phase: 700 }
    ],
    speedRamp: 11,
    preciseJump: true
  },
  {
    name: "Laser Crucible",
    objective: "Weave through moving lasers and activate both precision cores",
    paddleWidth: 74,
    gravity: 565,
    ballSpeed: 268,
    platforms: [
      { x: 105, y: 410, width: 115, height: 10, moving: true, range: 32, rangeY: 18, speed: 0.0033 },
      { x: 410, y: 335, width: 140, height: 10, moving: true, range: 70, rangeY: 28, speed: 0.0036 },
      { x: 720, y: 410, width: 115, height: 10, moving: true, range: 32, rangeY: 18, speed: 0.0032 }
    ],
    obstacles: [
      { x: 270, y: 210, width: 38, height: 38, moving: true, range: 80, speed: 0.0034, shape: "diamond" },
      { x: 650, y: 210, width: 38, height: 38, moving: true, range: 80, speed: 0.0037, shape: "diamond" }
    ],
    targets: [
      { x: 180, y: 175, radius: 18, active: true },
      { x: 780, y: 175, radius: 18, active: true }
    ],
    hazards: [
      { x: 270, y: 155, width: 10, height: 310, direction: 1, timed: true, interval: 1050, phase: 200, laser: true },
      { x: 680, y: 155, width: 10, height: 310, direction: -1, timed: true, interval: 950, phase: 600, laser: true }
    ],
    speedRamp: 12,
    directionShift: 2800
  },
  {
    name: "Magnetic Horizon",
    objective: "Balance attraction and repel fields; activate both magnetic cores",
    paddleWidth: 70,
    gravity: 575,
    ballSpeed: 276,
    platforms: [
      { x: 100, y: 410, width: 112, height: 10, moving: true, range: 45, rangeY: 20, speed: 0.0034 },
      { x: 380, y: 335, width: 200, height: 10, moving: true, range: 65, rangeY: 35, speed: 0.0038 },
      { x: 720, y: 410, width: 112, height: 10, moving: true, range: 45, rangeY: 20, speed: 0.0033 }
    ],
    obstacles: [{ x: 455, y: 205, width: 50, height: 50, moving: true, range: 120, speed: 0.0035, shape: "diamond" }],
    targets: [
      { x: 170, y: 180, radius: 18, active: true },
      { x: 790, y: 180, radius: 18, active: true }
    ],
    hazards: [{ x: 120, y: 300, width: 720, height: 8, direction: 1, timed: true, interval: 900, phase: 250, laser: true }],
    speedRamp: 13
  },
  {
    name: "Gyro Gravity",
    objective: "Master the rotating field and activate both gyro targets",
    paddleWidth: 68,
    gravity: 590,
    ballSpeed: 284,
    platforms: [
      { x: 120, y: 420, width: 105, height: 10, moving: true, range: 55, rangeY: 32, speed: 0.0041, phase: 0.3 },
      { x: 405, y: 340, width: 150, height: 10, moving: true, range: 90, rangeY: 48, speed: 0.0044, phase: 1.9 },
      { x: 710, y: 420, width: 105, height: 10, moving: true, range: 55, rangeY: 32, speed: 0.0039, phase: 3.4 }
    ],
    obstacles: [
      { x: 300, y: 210, width: 42, height: 42, moving: true, range: 95, speed: 0.0042, shape: "spike" },
      { x: 620, y: 210, width: 42, height: 42, moving: true, range: 95, speed: 0.0045, shape: "spike" }
    ],
    targets: [
      { x: 200, y: 160, radius: 18, active: true },
      { x: 760, y: 160, radius: 18, active: true }
    ],
    hazards: [
      { x: 180, y: 290, width: 600, height: 9, direction: 1, timed: true, interval: 820, phase: 400, laser: true }
    ],
    rotatingField: true,
    gravityShift: 2200,
    directionShift: 2400,
    speedRamp: 14
  },
  {
    name: "Chaos Reactor",
    objective: "Survive the unstable arena and activate three chaos cores",
    paddleWidth: 64,
    gravity: 610,
    ballSpeed: 292,
    platforms: [
      { x: 80, y: 405, width: 105, height: 10, moving: true, range: 90, rangeY: 45, speed: 0.0047, disappearing: true, cycle: 1450, phase: 100 },
      { x: 285, y: 330, width: 95, height: 10, moving: true, range: 120, rangeY: 55, speed: 0.0052, disappearing: true, cycle: 1250, phase: 600 },
      { x: 480, y: 250, width: 95, height: 10, moving: true, range: 130, rangeY: 60, speed: 0.0055, disappearing: true, cycle: 1350, phase: 900 },
      { x: 720, y: 405, width: 105, height: 10, moving: true, range: 90, rangeY: 45, speed: 0.0049, disappearing: true, cycle: 1150, phase: 300 }
    ],
    obstacles: [
      { x: 220, y: 220, width: 38, height: 38, moving: true, range: 140, speed: 0.0048, shape: "spike" },
      { x: 620, y: 220, width: 38, height: 38, moving: true, range: 140, speed: 0.0051, shape: "spike" }
    ],
    targets: [
      { x: 170, y: 145, radius: 17, active: true },
      { x: 480, y: 145, radius: 17, active: true },
      { x: 790, y: 145, radius: 17, active: true }
    ],
    hazards: [
      { x: 170, y: 290, width: 620, height: 8, direction: 1, timed: true, interval: 760, phase: 200, laser: true }
    ],
    rotatingField: true,
    gravityShift: 1800,
    directionShift: 2000,
    speedRamp: 16
  },
  {
    name: "Velocity Zenith",
    objective: "Clear four targets at maximum velocity",
    paddleWidth: 60,
    gravity: 625,
    ballSpeed: 310,
    platforms: [
      { x: 70, y: 420, width: 88, height: 9, moving: true, range: 35, rangeY: 20, speed: 0.0058 },
      { x: 260, y: 345, width: 82, height: 9, moving: true, range: 55, rangeY: 28, speed: 0.0061 },
      { x: 440, y: 270, width: 80, height: 9, moving: true, range: 65, rangeY: 32, speed: 0.0064 },
      { x: 620, y: 345, width: 82, height: 9, moving: true, range: 55, rangeY: 28, speed: 0.0061 },
      { x: 800, y: 420, width: 88, height: 9, moving: true, range: 35, rangeY: 20, speed: 0.0058 }
    ],
    obstacles: [
      { x: 350, y: 190, width: 34, height: 34, moving: true, range: 110, speed: 0.006, shape: "spike" },
      { x: 575, y: 190, width: 34, height: 34, moving: true, range: 110, speed: 0.0063, shape: "diamond" }
    ],
    targets: [
      { x: 130, y: 155, radius: 16, active: true },
      { x: 350, y: 120, radius: 16, active: true },
      { x: 610, y: 120, radius: 16, active: true },
      { x: 830, y: 155, radius: 16, active: true }
    ],
    hazards: [
      { x: 220, y: 230, width: 520, height: 8, direction: 1, timed: true, interval: 650, phase: 150, laser: true }
    ],
    magneticFields: [{ x: 480, y: 235, radius: 170, force: 250, mode: "repel" }],
    speedRamp: 18,
    directionShift: 1600
  },
  {
    name: "The Neon Omega",
    objective: "Master every system and complete the ultimate five-core challenge",
    paddleWidth: 58,
    gravity: 640,
    ballSpeed: 318,
    platforms: [
      { x: 70, y: 410, width: 96, height: 9, moving: true, range: 70, rangeY: 38, speed: 0.0065, disappearing: true, cycle: 1250, phase: 100 },
      { x: 260, y: 335, width: 92, height: 9, moving: true, range: 95, rangeY: 46, speed: 0.0068, disappearing: true, cycle: 1150, phase: 500 },
      { x: 445, y: 260, width: 90, height: 9, moving: true, range: 110, rangeY: 50, speed: 0.0071, disappearing: true, cycle: 1050, phase: 900 },
      { x: 620, y: 335, width: 92, height: 9, moving: true, range: 95, rangeY: 46, speed: 0.0068, disappearing: true, cycle: 1150, phase: 700 },
      { x: 790, y: 410, width: 96, height: 9, moving: true, range: 70, rangeY: 38, speed: 0.0065, disappearing: true, cycle: 1250, phase: 300 }
    ],
    obstacles: [
      { x: 220, y: 205, width: 34, height: 34, moving: true, range: 120, speed: 0.0066, shape: "spike" },
      { x: 440, y: 180, width: 34, height: 34, moving: true, range: 120, speed: 0.0069, shape: "diamond" },
      { x: 660, y: 205, width: 34, height: 34, moving: true, range: 120, speed: 0.0066, shape: "spike" }
    ],
    targets: [
      { x: 120, y: 125, radius: 15, active: true },
      { x: 300, y: 105, radius: 15, active: true },
      { x: 480, y: 100, radius: 15, active: true },
      { x: 660, y: 105, radius: 15, active: true },
      { x: 840, y: 125, radius: 15, active: true }
    ],
    hazards: [
      { x: 150, y: 250, width: 660, height: 8, direction: 1, timed: true, interval: 580, phase: 100, laser: true },
      { x: 270, y: 155, width: 420, height: 8, direction: -1, timed: true, interval: 640, phase: 500, spikes: true }
    ],
    magneticFields: [
      { x: 300, y: 230, radius: 130, force: 360, mode: "attract" },
      { x: 660, y: 230, radius: 130, force: 380, mode: "repel" }
    ],
    rotatingField: true,
    gravityShift: 1500,
    directionShift: 1800,
    multipleBalls: 2,
    speedRamp: 20,
    finalLevel: true
  }
]);

const LEVEL_VISUALS = Object.freeze([
  { name: "Signal", colors: ["#35f2ff", "#ff4fd8", "#713cff"], detail: "waves", accent: "#ffe66d" },
  { name: "Pulse", colors: ["#ff4fd8", "#9a7cff", "#35f2ff"], detail: "orbits", accent: "#ffe66d" },
  { name: "Rift", colors: ["#ff355e", "#ff9f43", "#713cff"], detail: "rift", accent: "#35f2ff" },
  { name: "Velocity", colors: ["#ffe66d", "#ff7a45", "#ff4fd8"], detail: "speed", accent: "#35f2ff" },
  { name: "Ascent", colors: ["#35f2ff", "#4fffb0", "#9a7cff"], detail: "stair", accent: "#ffe66d" },
  { name: "Gravity", colors: ["#9a7cff", "#35f2ff", "#ff4fd8"], detail: "inverse", accent: "#ffe66d" },
  { name: "Spikes", colors: ["#ff355e", "#ff7a45", "#ffe66d"], detail: "spikes", accent: "#35f2ff" },
  { name: "Nova", colors: ["#35f2ff", "#ff4fd8", "#ffe66d"], detail: "nova", accent: "#fff" },
  { name: "Maze", colors: ["#4fffb0", "#35f2ff", "#713cff"], detail: "maze", accent: "#ff4fd8" },
  { name: "Laser", colors: ["#ff355e", "#ff4fd8", "#35f2ff"], detail: "lasers", accent: "#fff" },
  { name: "Magnetic", colors: ["#35f2ff", "#ff4fd8", "#9a7cff"], detail: "magnetic", accent: "#ffe66d" },
  { name: "Gyro", colors: ["#9a7cff", "#4fffb0", "#35f2ff"], detail: "gyro", accent: "#ff4fd8" },
  { name: "Chaos", colors: ["#ff355e", "#ff4fd8", "#ffe66d"], detail: "chaos", accent: "#35f2ff" },
  { name: "Zenith", colors: ["#ffe66d", "#ff355e", "#35f2ff"], detail: "zenith", accent: "#fff" },
  { name: "Omega", colors: ["#35f2ff", "#ff4fd8", "#ffe66d"], detail: "omega", accent: "#fff" }
]);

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
const gameHud = document.getElementById("gameHud");
const scoreValue = document.getElementById("scoreValue");
const livesValue = document.getElementById("livesValue");
const restartButton = document.getElementById("restartButton");
const gameOverModal = document.getElementById("gameOverModal");
const finalScore = document.getElementById("finalScore");
const restartGameButton = document.getElementById("restartGameButton");
const objectiveValue = document.getElementById("objectiveValue");
const levelCompleteModal = document.getElementById("levelCompleteModal");
const completeLevelValue = document.getElementById("completeLevelValue");
const nextLevelButton = document.getElementById("nextLevelButton");
const completedLevelName = document.getElementById("completedLevelName");
const completedLevelScore = document.getElementById("completedLevelScore");
const levelStartTransition = document.getElementById("levelStartTransition");
const levelStartNumber = document.getElementById("levelStartNumber");
const levelStartTitle = document.getElementById("levelStartTitle");
const levelStartObjective = document.getElementById("levelStartObjective");
const pauseButton = document.getElementById("pauseButton");
const pauseModal = document.getElementById("pauseModal");
const resumeButton = document.getElementById("resumeButton");
const pauseRestartButton = document.getElementById("pauseRestartButton");
const levelMapModal = document.getElementById("levelMapModal");
const levelGrid = document.getElementById("levelGrid");
const levelMapButton = document.getElementById("levelMapButton");
const closeLevelMap = document.getElementById("closeLevelMap");
const bestScoreValue = document.getElementById("bestScoreValue");
const victoryModal = document.getElementById("victoryModal");
const victoryScore = document.getElementById("victoryScore");
const victoryRestartButton = document.getElementById("victoryRestartButton");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const touchLeft = document.getElementById("touchLeft");
const touchRight = document.getElementById("touchRight");

const objectiveLabel = document.getElementById("objectiveLabel");
const targetProgressFill = document.getElementById("targetProgressFill");
const targetProgressText = document.getElementById("targetProgressText");
const targetProgress = document.querySelector(".target-progress");
const levelProgressText = document.getElementById("levelProgressText");
const levelProgressFill = document.getElementById("levelProgressFill");
const hudFeedback = document.getElementById("hudFeedback");

const openingParticles = [];
const gameplay = {
  started: false,
  paused: false,
  gameOver: false,
  soundEnabled: true,
  musicEnabled: true,
  keys: new Set(),
  paddleX: 420,
  paddleWidth: 120,
  ballX: 480,
  ballY: 210,
  ballVX: 175,
  ballVY: 210,
  radius: 22,
  particles: [],
  scorePopups: [],
  impactRings: [],
  ballTrail: [],
  auroraPhase: Math.random() * Math.PI * 2,
  score: 0,
  lives: 3,
  platforms: [],
  obstacles: [],
  targets: [],
  hazards: [],
  extraBalls: [],
  currentLevel: 0,
  unlockedLevel: 0,
  completedLevels: []
};

const palette = ["#35f2ff", "#ff4fd8", "#ffe66d", "#9a7cff"];

try {
  gameplay.unlockedLevel = Math.min(14, Math.max(0, Number(localStorage.getItem("ballBounceUnlocked") || 0)));
} catch (_error) {
  gameplay.unlockedLevel = 0;
}

try {
  const savedCompleted = JSON.parse(localStorage.getItem("ballBounceCompleted") || "[]");
  gameplay.completedLevels = Array.isArray(savedCompleted)
    ? savedCompleted.map(Number).filter((level) => Number.isInteger(level) && level >= 0 && level < 15)
    : [];
} catch (_error) {
  gameplay.completedLevels = [];
}

let previousTime = 0;
let audioContext = null;
let feedbackTimer = 0;
let musicTimer = 0;
let effectsGain = null;
let musicGain = null;

function ensureAudioContext() {
  if (!audioContext) {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return null;
    audioContext = new AudioEngine();
    effectsGain = audioContext.createGain();
    musicGain = audioContext.createGain();
    effectsGain.gain.value = 0.72;
    musicGain.gain.value = 0.28;
    effectsGain.connect(audioContext.destination);
    musicGain.connect(audioContext.destination);
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function playTone(frequency = 440, duration = 0.08, type = "sine", volume = 0.08) {
  if (!gameplay.soundEnabled) return;
  try {
    const engine = ensureAudioContext();
    if (!engine) return;
    const now = engine.currentTime;
    const oscillator = engine.createOscillator();
    const gain = engine.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(Math.max(0.001, volume), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(effectsGain || engine.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  } catch (_error) {
    gameplay.soundEnabled = false;
  }
}

function playMusicNote(frequency = 110, duration = 0.42, volume = 0.018) {
  if (!gameplay.musicEnabled) return;
  try {
    const engine = ensureAudioContext();
    if (!engine) return;
    const now = engine.currentTime;
    const oscillator = engine.createOscillator();
    const overtone = engine.createOscillator();
    const gain = engine.createGain();
    oscillator.type = "triangle";
    overtone.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    overtone.frequency.setValueAtTime(frequency * 2, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    overtone.connect(gain);
    gain.connect(musicGain || engine.destination);
    oscillator.start(now);
    overtone.start(now);
    oscillator.stop(now + duration);
    overtone.stop(now + duration);
  } catch (_error) {
    gameplay.musicEnabled = false;
  }
}

function playBounceSound(intensity = 1) {
  playTone(260 + intensity * 110, 0.09, "triangle", 0.065);
  window.setTimeout(() => playTone(520 + intensity * 90, 0.045, "sine", 0.035), 22);
}

function playCollisionSound() {
  playTone(145, 0.13, "square", 0.048);
  window.setTimeout(() => playTone(82.41, 0.28, "triangle", 0.065), 70);
}

function playTargetSound() {
  playTone(660, 0.12, "triangle", 0.07);
  window.setTimeout(() => playTone(880, 0.14, "sine", 0.055), 55);
  window.setTimeout(() => playTone(1108.73, 0.18, "sine", 0.045), 110);
}

function startMusicLoop() {
  window.clearInterval(musicTimer);
  if (!gameplay.musicEnabled) return;
  ensureAudioContext();
  const progression = [
    [110, 164.81, 220],
    [130.81, 196, 261.63],
    [146.83, 220, 293.66],
    [164.81, 246.94, 329.63],
    [146.83, 220, 293.66],
    [130.81, 196, 261.63],
    [123.47, 185, 246.94],
    [110, 164.81, 220]
  ];
  let step = 0;
  const tick = () => {
    if (!gameplay.musicEnabled || gameplay.paused) return;
    const chord = progression[step % progression.length];
    playMusicNote(chord[0], 0.58, 0.018);
    window.setTimeout(() => playMusicNote(chord[1], 0.38, 0.012), 210);
    if (step % 2 === 0) window.setTimeout(() => playMusicNote(chord[2], 0.28, 0.008), 420);
    step += 1;
  };
  tick();
  musicTimer = window.setInterval(tick, 620);
}

function drawBackground(time) {
  const width = GAME_CONFIG.targetWidth;
  const height = GAME_CONFIG.targetHeight;
  const glowTime = time * 0.001;
  const levelIndex = gameplay.currentLevel;
  const visual = LEVEL_VISUALS[levelIndex] || LEVEL_VISUALS[0];
  const [a, b, c] = visual.colors;

  context.clearRect(0, 0, width, height);

  const background = context.createRadialGradient(
    width * (0.5 + Math.sin(glowTime * 0.35 + gameplay.auroraPhase) * 0.12),
    height * (0.48 + Math.cos(glowTime * 0.28) * 0.08),
    18,
    width * 0.5,
    height * 0.52,
    520
  );
  background.addColorStop(0, `${c}66`);
  background.addColorStop(0.32, `${b}2c`);
  background.addColorStop(0.68, "rgba(14, 6, 46, 0.96)");
  background.addColorStop(1, "#050115");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.save();
  context.globalCompositeOperation = "lighter";
  context.globalAlpha = 0.12;
  for (let ribbon = 0; ribbon < 4; ribbon += 1) {
    context.beginPath();
    context.moveTo(-30, height * (0.18 + ribbon * 0.19));
    for (let x = -30; x <= width + 40; x += 28) {
      const y = height * (0.18 + ribbon * 0.19)
        + Math.sin(x * 0.012 + glowTime * (0.45 + ribbon * 0.08) + ribbon * 1.7) * (28 + ribbon * 7);
      context.lineTo(x, y);
    }
    context.strokeStyle = visual.colors[ribbon % visual.colors.length];
    context.lineWidth = 18 + ribbon * 5;
    context.shadowColor = context.strokeStyle;
    context.shadowBlur = 24;
    context.stroke();
  }
  context.restore();

  context.save();
  context.globalAlpha = 0.11;
  context.strokeStyle = a;
  context.lineWidth = 1;
  const offset = (time * 0.012) % 40;
  for (let x = offset - 40; x < width + 40; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = offset - 40; y < height + 40; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  context.restore();

  context.save();
  context.globalCompositeOperation = "lighter";
  for (let i = 0; i < 48; i += 1) {
    const seed = i * 91.7;
    const x = (seed * 7.13 + Math.sin(glowTime * (0.15 + (i % 5) * 0.03) + i) * 28) % (width + 40);
    const y = (seed + time * (0.018 + (i % 4) * 0.006)) % (height + 30);
    const color = visual.colors[i % visual.colors.length];
    context.globalAlpha = 0.25 + (Math.sin(glowTime * 2 + i) + 1) * 0.25;
    context.fillStyle = color;
    context.shadowColor = color;
    context.shadowBlur = 8 + (i % 4) * 4;
    context.beginPath();
    context.arc((x + width + 40) % (width + 40) - 20, (y + height + 30) % (height + 30) - 15, 1 + (i % 3) * 0.65, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.save();
  context.globalAlpha = 0.16;
  context.strokeStyle = visual.accent;
  context.lineWidth = 2;
  context.setLineDash([10, 18]);
  context.lineDashOffset = -glowTime * 18;
  context.shadowColor = visual.accent;
  context.shadowBlur = 12;

  if (visual.detail === "orbits" || visual.detail === "nova" || visual.detail === "gyro" || visual.detail === "omega") {
    for (let ring = 0; ring < 4; ring += 1) {
      context.save();
      context.translate(width * 0.5, height * 0.5);
      context.rotate(glowTime * (ring % 2 ? -0.08 : 0.08));
      context.beginPath();
      context.ellipse(0, 0, 85 + ring * 72 + Math.sin(glowTime + ring) * 8, 42 + ring * 28, ring * 0.45, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }
  } else if (visual.detail === "rift" || visual.detail === "chaos") {
    context.beginPath();
    context.moveTo(width * 0.08, height * 0.72);
    for (let x = width * 0.08; x < width * 0.92; x += 16) {
      context.lineTo(x, height * 0.52 + Math.sin(x * 0.035 + glowTime * 4) * 58);
    }
    context.stroke();
  } else if (visual.detail === "maze" || visual.detail === "magnetic") {
    for (let i = 0; i < 6; i += 1) {
      context.strokeRect(70 + i * 155, 70 + (i % 2) * 76, 190 - i * 12, 220);
    }
  } else if (visual.detail === "lasers" || visual.detail === "spikes") {
    for (let i = 0; i < 9; i += 1) {
      const x = i * (width / 8);
      context.beginPath();
      context.moveTo(x, height);
      context.lineTo(x + 80 * Math.sin(glowTime + i), height * 0.28);
      context.stroke();
    }
  } else {
    for (let i = 0; i < 8; i += 1) {
      context.beginPath();
      context.moveTo(i * 145 - 40, height);
      context.lineTo(i * 145 + 70 + Math.sin(glowTime + i) * 25, height * 0.35);
      context.stroke();
    }
  }
  context.setLineDash([]);
  context.restore();

  context.save();
  for (const particle of openingParticles) {
    particle.y -= particle.speed * 0.012;
    if (particle.y < -8) particle.y = height + 8;
    const twinkle = 0.35 + (Math.sin(glowTime * 3 + particle.phase) + 1) * 0.32;
    context.globalAlpha = twinkle;
    context.fillStyle = visual.colors[Math.floor(particle.phase * 10) % visual.colors.length];
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 14;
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

  context.lineWidth = 3;
  context.strokeStyle = "#ffffff";
  context.globalAlpha = 0.92;
  context.beginPath();
  context.arc(0, 0, 53, 0, Math.PI * 2);
  context.stroke();

  context.globalAlpha = 0.9;
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(-18.3, -18.8, 4.5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function addScorePopup(text, x, y, color = "#ffe66d") {
  gameplay.scorePopups.push({ text, x, y, life: 1, color });
  if (gameplay.scorePopups.length > 12) gameplay.scorePopups.shift();
}

function addImpactRing(x, y, color = "#35f2ff", size = 20) {
  gameplay.impactRings.push({ x, y, color, size, life: 1 });
  if (gameplay.impactRings.length > 10) gameplay.impactRings.shift();
}

function emitGlow(x, y, color = "#35f2ff") {
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.18;
    const speed = 70 + Math.random() * 210;
    gameplay.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      size: 2 + Math.random() * 5,
      color
    });
  }
}

function showHudFeedback(message, type = "") {
  if (!hudFeedback) return;
  window.clearTimeout(feedbackTimer);
  hudFeedback.textContent = message;
  hudFeedback.className = `hud-feedback visible ${type}`.trim();
  feedbackTimer = window.setTimeout(() => {
    hudFeedback.className = "hud-feedback";
  }, 1100);
}

function updateHud() {
  scoreValue.textContent = String(gameplay.score).padStart(4, "0");
  livesValue.textContent = Array.from({ length: 3 }, (_, index) => index < gameplay.lives ? "●" : "○").join("  ");

  const total = gameplay.targets.length;
  const collected = gameplay.targets.filter((target) => !target.active).length;
  const remaining = total - collected;
  const progress = total > 0 ? collected / total : 0;

  if (objectiveValue) {
    objectiveValue.textContent = remaining > 0
      ? `${remaining} TARGET${remaining === 1 ? "" : "S"} LEFT`
      : "OBJECTIVE COMPLETE";
  }
  if (objectiveLabel) objectiveLabel.textContent = `LEVEL ${String(gameplay.currentLevel + 1).padStart(2, "0")} OBJECTIVE`;
  if (targetProgressFill) targetProgressFill.style.width = `${progress * 100}%`;
  if (targetProgressText) targetProgressText.textContent = `${collected} / ${total} TARGET${total === 1 ? "" : "S"}`;
  if (targetProgress) {
    targetProgress.setAttribute("aria-valuemax", String(total));
    targetProgress.setAttribute("aria-valuenow", String(collected));
  }
  if (levelProgressText) levelProgressText.textContent = `LEVEL ${String(gameplay.currentLevel + 1).padStart(2, "0")} / ${GAME_CONFIG.totalLevels}`;
  if (levelProgressFill) levelProgressFill.style.width = `${((gameplay.currentLevel + 1) / GAME_CONFIG.totalLevels) * 100}%`;
}

function completeLevel() {
  if (gameplay.levelComplete) return;
  gameplay.levelComplete = true;
  gameplay.started = false;
  gameplay.score += 500;
  updateHud();
  showHudFeedback("LEVEL COMPLETE // +500", "success");
  saveCompletedLevel(gameplay.currentLevel);

  if (gameplay.currentLevel === LEVELS.length - 1) {
    gameplay.unlockedLevel = 14;
    try { localStorage.setItem("ballBounceUnlocked", "14"); } catch (_error) {}
    window.setTimeout(() => {
      victoryScore.textContent = String(gameplay.score).padStart(4, "0");
      victoryModal.hidden = false;
    }, 420);
    levelCompleteModal.hidden = true;
    restartButton.hidden = true;
    statusText.textContent = "VICTORY // NEON MASTER";
    playVictoryChord();
    return;
  }

  if (gameplay.currentLevel < 14) {
    gameplay.unlockedLevel = Math.max(gameplay.unlockedLevel, gameplay.currentLevel + 1);
    try { localStorage.setItem("ballBounceUnlocked", String(gameplay.unlockedLevel)); } catch (_error) {}
  }

  completeLevelValue.textContent = String(gameplay.currentLevel + 2).padStart(2, "0");
  if (completedLevelName) completedLevelName.textContent = `LEVEL ${String(gameplay.currentLevel + 1).padStart(2, "0")} // ${LEVELS[gameplay.currentLevel].name.toUpperCase()}`;
  if (completedLevelScore) completedLevelScore.textContent = String(gameplay.score).padStart(4, "0");
  nextLevelButton.querySelector("span").textContent = "NEXT LEVEL";
  window.setTimeout(() => {
    levelCompleteModal.hidden = false;
  }, 430);
  restartButton.hidden = true;
  statusText.textContent = `LEVEL ${String(gameplay.currentLevel + 1).padStart(2, "0")} COMPLETE`;
  playSuccessChord();
  saveCompletedLevel(gameplay.currentLevel);
}

function hitTarget(target) {
  if (!target.active) return;
  target.active = false;
  gameplay.score += 250;
  emitGlow(target.x, target.y, "#ffe66d");
  addImpactRing(target.x, target.y, "#ffe66d", 34);
  addScorePopup("+250 TARGET", target.x, target.y - 28, "#ffe66d");
  showHudFeedback("TARGET COLLECTED // +250", "success");
  updateHud();
  if (gameplay.targets.every((item) => !item.active)) completeLevel();
}

function movingPlatformX(platform, time) {
  const phase = platform.phase || platform.y;
  return platform.x + (platform.moving
    ? Math.sin(time * (platform.speed || 0.0012) + phase) * (platform.range || 65)
    : 0);
}

function movingPlatformY(platform, time) {
  if (!platform.moving || !platform.rangeY) return platform.y;
  return platform.y + Math.cos(time * (platform.speed || 0.0012) * 0.72 + (platform.phase || platform.y)) * platform.rangeY;
}

function getHazardY(hazard, time) {
  if (!hazard.direction) return hazard.y;
  const wave = Math.sin(time * 0.0025 + (hazard.phase || 0)) * 36 * hazard.direction;
  if (!hazard.timed) return hazard.y + wave;
  const interval = hazard.interval || 2000;
  const elapsed = (time + (hazard.phase || 0)) % (interval * 2);
  return elapsed > interval ? -1000 : hazard.y + wave * 0.35;
}

function platformIsVisible(platform, time) {
  if (!platform.disappearing) return true;
  const cycle = platform.cycle || 2000;
  const elapsed = (time + (platform.phase || 0)) % cycle;
  return elapsed < cycle * 0.68;
}

function movingObstacleX(obstacle, time) {
  return obstacle.x + (obstacle.moving
    ? Math.sin(time * (obstacle.speed || 0.0015) + obstacle.y) * (obstacle.range || 60)
    : 0);
}

function getGravityMultiplier(level, time) {
  if (!level.gravityShift) return 1;
  return Math.floor(time / level.gravityShift) % 2 === 0 ? 1 : -0.72;
}

function getDirectionShift(level, time) {
  if (!level.directionShift) return 1;
  return Math.floor(time / level.directionShift) % 2 === 0 ? 1 : -1;
}

function resetBall() {
  gameplay.ballX = 480;
  gameplay.ballY = 210;
  gameplay.ballVX = gameplay.levelData ? gameplay.levelData.ballSpeed * (Math.random() > 0.5 ? 1 : -1) : 175;
  gameplay.ballVY = -210;
  gameplay.ballTrail = [];
  gameplay.extraBalls = [];

  const extraCount = gameplay.levelData?.multipleBalls || 0;
  for (let index = 0; index < extraCount; index += 1) {
    gameplay.extraBalls.push({
      x: 420 + index * 120,
      y: 240 + index * 35,
      vx: (index % 2 === 0 ? -1 : 1) * (gameplay.levelData.ballSpeed * 0.82),
      vy: -170 - index * 20,
      radius: 15,
      color: index % 2 === 0 ? "#35f2ff" : "#ff4fd8"
    });
  }
}

function loseLife() {
  if (gameplay.gameOver) return;
  gameplay.lives -= 1;
  gameplay.score = Math.max(0, gameplay.score - 50);
  updateHud();
  emitGlow(gameplay.ballX, 520, "#ff355e");
  addImpactRing(gameplay.ballX, 520, "#ff355e", 42);
  addScorePopup("-50 LIFE LOST", gameplay.ballX, 470, "#ff7591");
  playCollisionSound();
  showHudFeedback(gameplay.lives > 0 ? `LIFE LOST // ${gameplay.lives} LEFT` : "NO LIVES LEFT", "danger");

  if (gameplay.lives <= 0) {
    gameplay.gameOver = true;
    gameplay.started = false;
    finalScore.textContent = String(gameplay.score).padStart(4, "0");
    gameOverModal.hidden = false;
    restartButton.hidden = true;
    statusText.textContent = "GAME OVER";
    playGameOverTone();
    try {
      const bestScore = Number(localStorage.getItem("ballBounceBestScore") || 0);
      if (gameplay.score > bestScore) localStorage.setItem("ballBounceBestScore", String(gameplay.score));
    } catch (_error) {}
  } else {
    resetBall();
    statusText.textContent = `LIVES LEFT // ${gameplay.lives}`;
  }
}

function updateGameplay(delta, time) {
  const steps = Math.max(1, Math.ceil(delta / 0.008));
  const step = delta / steps;
  for (let index = 0; index < steps; index += 1) {
    updateGameplayStep(step, time + index * step * 1000);
  }
}

function updateGameplayStep(delta, time) {
  const level = gameplay.levelData;
  const visual = LEVEL_VISUALS[gameplay.currentLevel] || LEVEL_VISUALS[0];

  if (gameplay.keys.has("ArrowLeft") || gameplay.keys.has("a")) gameplay.paddleX -= 470 * delta;
  if (gameplay.keys.has("ArrowRight") || gameplay.keys.has("d")) gameplay.paddleX += 470 * delta;
  gameplay.paddleX = Math.max(20, Math.min(GAME_CONFIG.targetWidth - gameplay.paddleWidth - 20, gameplay.paddleX));

  gameplay.ballVY += level.gravity * getGravityMultiplier(level, time) * delta;

  if (level.speedRamp) {
    const horizontalDirection = Math.sign(gameplay.ballVX) || 1;
    gameplay.ballVX += horizontalDirection * level.speedRamp * delta;
  }

  applyMagneticFields(delta, time);
  applyRotatingField(delta, time);

  gameplay.ballVX = Math.max(-520, Math.min(520, gameplay.ballVX));
  gameplay.ballVY = Math.max(-620, Math.min(620, gameplay.ballVY));
  gameplay.ballX += gameplay.ballVX * getDirectionShift(level, time) * delta;
  gameplay.ballY += gameplay.ballVY * delta;
  gameplay.ballTrail.push({ x: gameplay.ballX, y: gameplay.ballY });
  if (gameplay.ballTrail.length > 18) gameplay.ballTrail.shift();

  if (gameplay.ballX - gameplay.radius < 0) {
    gameplay.ballX = gameplay.radius;
    gameplay.ballVX = Math.abs(gameplay.ballVX);
    emitGlow(gameplay.ballX, gameplay.ballY, "#35f2ff");
    addImpactRing(gameplay.ballX, gameplay.ballY, "#35f2ff", 18);
    playBounceSound(0.55);
  }
  if (gameplay.ballX + gameplay.radius > GAME_CONFIG.targetWidth) {
    gameplay.ballX = GAME_CONFIG.targetWidth - gameplay.radius;
    gameplay.ballVX = -Math.abs(gameplay.ballVX);
    emitGlow(gameplay.ballX, gameplay.ballY, "#35f2ff");
    addImpactRing(gameplay.ballX, gameplay.ballY, "#35f2ff", 18);
    playBounceSound(0.55);
  }
  if (gameplay.ballY - gameplay.radius < 0) {
    gameplay.ballY = gameplay.radius;
    gameplay.ballVY = Math.abs(gameplay.ballVY);
    emitGlow(gameplay.ballX, gameplay.ballY, "#ffe66d");
    addImpactRing(gameplay.ballX, gameplay.ballY, "#ffe66d", 18);
    playBounceSound(0.65);
  }
  if (gameplay.ballY - gameplay.radius > GAME_CONFIG.targetHeight) {
    loseLife();
  }

  const paddleY = 480;
  if (gameplay.ballVY > 0 &&
      gameplay.ballY + gameplay.radius >= paddleY &&
      gameplay.ballY - gameplay.radius <= paddleY + 14 &&
      gameplay.ballX >= gameplay.paddleX && gameplay.ballX <= gameplay.paddleX + gameplay.paddleWidth) {
    gameplay.ballY = paddleY - gameplay.radius;
    gameplay.ballVY = -Math.max(340, Math.abs(gameplay.ballVY) * 0.92);
    const offset = (gameplay.ballX - (gameplay.paddleX + gameplay.paddleWidth / 2)) / (gameplay.paddleWidth / 2);
    gameplay.ballVX += offset * 115;
    gameplay.ballVX = Math.max(-390, Math.min(390, gameplay.ballVX));
    gameplay.score += 25;
    updateHud();
    emitGlow(gameplay.ballX, paddleY, "#35f2ff");
    addImpactRing(gameplay.ballX, paddleY, "#35f2ff", 28);
    addScorePopup("+25", gameplay.ballX, paddleY - 24, "#35f2ff");
    playBounceSound(Math.min(2, Math.abs(gameplay.ballVX) / 220));
  }

  for (const platform of gameplay.platforms) {
    if (!platformIsVisible(platform, time)) continue;
    const platformX = movingPlatformX(platform, time);
    const platformY = movingPlatformY(platform, time);

    if (gameplay.ballVY > 0 &&
        gameplay.ballY + gameplay.radius >= platformY &&
        gameplay.ballY - gameplay.radius <= platformY + platform.height &&
        gameplay.ballX + gameplay.radius >= platformX && gameplay.ballX - gameplay.radius <= platformX + platform.width) {
      if (platform.dangerous) {
        loseLife();
        continue;
      }
      gameplay.ballY = platformY - gameplay.radius;
      gameplay.ballVY = -Math.max(330, Math.abs(gameplay.ballVY) * 0.88);
      gameplay.score += 10;
      updateHud();
      addImpactRing(gameplay.ballX, platformY, "#ffe66d", 24);
      addScorePopup("+10", gameplay.ballX, platformY - 22, "#ffe66d");
      showHudFeedback("PLATFORM HIT // +10");
      emitGlow(gameplay.ballX, platformY, "#ffe66d");
      playBounceSound(0.75);
    }
  }

  for (const obstacle of gameplay.obstacles) {
    const obstacleX = movingObstacleX(obstacle, time);
    const closestX = Math.max(obstacleX, Math.min(gameplay.ballX, obstacleX + obstacle.width));
    const closestY = Math.max(obstacle.y, Math.min(gameplay.ballY, obstacle.y + obstacle.height));
    const dx = gameplay.ballX - closestX;
    const dy = gameplay.ballY - closestY;
    if (dx * dx + dy * dy < gameplay.radius * gameplay.radius) {
      const normalX = gameplay.ballX - (obstacleX + obstacle.width * 0.5);
      const normalY = gameplay.ballY - (obstacle.y + obstacle.height * 0.5);
      const length = Math.sqrt(normalX * normalX + normalY * normalY) || 1;
      const dot = gameplay.ballVX * (normalX / length) + gameplay.ballVY * (normalY / length);
      if (dot < 0) {
        gameplay.ballVX -= 2 * dot * (normalX / length);
        gameplay.ballVY -= 2 * dot * (normalY / length);
      }
      emitGlow(gameplay.ballX, gameplay.ballY, "#ff355e");
      addImpactRing(gameplay.ballX, gameplay.ballY, "#ff355e", 26);
      playCollisionSound();
    }
  }

  for (const hazard of gameplay.hazards) {
    if (!isHazardActive(hazard, time)) continue;
    const hazardY = getHazardY(hazard, time);
    const insideX = gameplay.ballX + gameplay.radius >= hazard.x && gameplay.ballX - gameplay.radius <= hazard.x + hazard.width;
    const insideY = gameplay.ballY + gameplay.radius >= hazardY && gameplay.ballY - gameplay.radius <= hazardY + hazard.height;
    if (insideX && insideY) {
      loseLife();
      break;
    }
  }

  for (const target of gameplay.targets) {
    if (!target.active) continue;
    const dx = gameplay.ballX - target.x;
    const dy = gameplay.ballY - target.y;
    const collisionDistance = gameplay.radius + target.radius;
    if (dx * dx + dy * dy <= collisionDistance * collisionDistance) {
      playTargetSound();
      hitTarget(target);
    }
  }

  for (const particle of gameplay.particles) {
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.vy += 90 * delta;
    particle.life -= 1.8 * delta;
  }
  gameplay.particles = gameplay.particles.filter((particle) => particle.life > 0);

  for (const popup of gameplay.scorePopups) {
    popup.y -= 36 * delta;
    popup.life -= 1.15 * delta;
  }
  gameplay.scorePopups = gameplay.scorePopups.filter((popup) => popup.life > 0);

  for (const ring of gameplay.impactRings) {
    ring.size += 95 * delta;
    ring.life -= 2 * delta;
  }
  gameplay.impactRings = gameplay.impactRings.filter((ring) => ring.life > 0);

  context.save();
  context.globalCompositeOperation = "lighter";
  for (let index = 0; index < gameplay.ballTrail.length; index += 1) {
    const point = gameplay.ballTrail[index];
    const progress = (index + 1) / gameplay.ballTrail.length;
    context.globalAlpha = progress * 0.24;
    context.fillStyle = visual.colors[index % visual.colors.length];
    context.shadowColor = context.fillStyle;
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(point.x, point.y, Math.max(2, gameplay.radius * progress * 0.72), 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.save();
  context.globalCompositeOperation = "source-over";
  context.shadowColor = visual.colors[1];
  context.shadowBlur = 42;
  const gradient = context.createRadialGradient(gameplay.ballX - 7, gameplay.ballY - 9, 2, gameplay.ballX, gameplay.ballY, gameplay.radius + 4);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.18, visual.accent);
  gradient.addColorStop(0.58, visual.colors[1]);
  gradient.addColorStop(1, visual.colors[0]);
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
    context.shadowBlur = 14;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();



  for (const ball of gameplay.extraBalls) {
    context.save();
    context.shadowColor = ball.color;
    context.shadowBlur = 30;
    const extraGradient = context.createRadialGradient(ball.x - 4, ball.y - 5, 2, ball.x, ball.y, ball.radius);
    extraGradient.addColorStop(0, "#ffffff");
    extraGradient.addColorStop(0.35, ball.color);
    extraGradient.addColorStop(1, visual.colors[2]);
    context.fillStyle = extraGradient;
    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  context.save();
  for (const ring of gameplay.impactRings) {
    context.globalAlpha = Math.max(0, ring.life);
    context.strokeStyle = ring.color;
    context.shadowColor = ring.color;
    context.shadowBlur = 18;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(ring.x, ring.y, ring.size, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();

  context.save();
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "900 16px Trebuchet MS, Arial, sans-serif";
  for (const popup of gameplay.scorePopups) {
    context.globalAlpha = Math.max(0, popup.life);
    context.fillStyle = popup.color;
    context.shadowColor = popup.color;
    context.shadowBlur = 16;
    context.fillText(popup.text, popup.x, popup.y);
  }
  context.restore();
}

function drawPlatforms(time) {
  const visual = LEVEL_VISUALS[gameplay.currentLevel] || LEVEL_VISUALS[0];
  for (const platform of gameplay.platforms) {
    if (!platformIsVisible(platform, time)) continue;
    const x = movingPlatformX(platform, time);
    const y = movingPlatformY(platform, time);

    context.save();
    context.globalCompositeOperation = "lighter";
    context.globalAlpha = 0.22;
    context.shadowColor = visual.colors[1];
    context.shadowBlur = 30;
    context.fillStyle = visual.colors[1];
    context.beginPath();
    context.roundRect(x - 4, y - 4, platform.width + 8, platform.height + 8, 8);
    context.fill();
    context.restore();

    context.save();
    context.shadowColor = visual.colors[1];
    context.shadowBlur = 18;
    const gradient = context.createLinearGradient(x, y, x + platform.width, y);
    gradient.addColorStop(0, visual.colors[0]);
    gradient.addColorStop(0.5, "#ffffff");
    gradient.addColorStop(1, visual.colors[2]);
    context.fillStyle = gradient;
    context.beginPath();
    context.roundRect(x, y, platform.width, platform.height, 5);
    context.fill();
    context.restore();
  }
}

function drawLevelObjects(time) {
  const visual = LEVEL_VISUALS[gameplay.currentLevel] || LEVEL_VISUALS[0];

  for (const obstacle of gameplay.obstacles) {
    const x = movingObstacleX(obstacle, time);
    context.save();
    context.translate(x + obstacle.width / 2, obstacle.y + obstacle.height / 2);
    context.rotate(time * 0.001);
    context.fillStyle = "rgba(255,53,94,0.24)";
    context.strokeStyle = "#ff355e";
    context.shadowColor = "#ff355e";
    context.shadowBlur = 18;
    context.lineWidth = 3;
    context.beginPath();
    if (obstacle.shape === "diamond") {
      context.moveTo(0, -obstacle.height / 2);
      context.lineTo(obstacle.width / 2, 0);
      context.lineTo(0, obstacle.height / 2);
      context.lineTo(-obstacle.width / 2, 0);
      context.closePath();
    } else {
      context.rect(-obstacle.width / 2, -obstacle.height / 2, obstacle.width, obstacle.height);
    }
    context.fill();
    context.stroke();
    context.restore();
  }

  for (const hazard of gameplay.hazards) {
    if (!isHazardActive(hazard, time)) continue;
    const y = getHazardY(hazard, time);
    context.save();
    context.fillStyle = "#ff355e";
    context.shadowColor = "#ff355e";
    context.shadowBlur = 20;
    context.fillRect(hazard.x, y, hazard.width, hazard.height);
    context.restore();
  }

  for (const target of gameplay.targets) {
    context.save();
    context.translate(target.x, target.y);
    context.rotate(time * 0.0015);
    context.strokeStyle = target.active ? "#ffe66d" : "#35f2ff";
    context.fillStyle = target.active ? "rgba(255,230,109,0.18)" : "rgba(53,242,255,0.08)";
    context.shadowColor = context.strokeStyle;
    context.shadowBlur = target.active ? 26 : 10;
    context.lineWidth = target.active ? 5 : 2;
    context.globalAlpha = target.active ? 1 : 0.38;
    context.beginPath();
    context.arc(0, 0, target.radius, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.beginPath();
    context.moveTo(-target.radius - 7, 0);
    context.lineTo(target.radius + 7, 0);
    context.moveTo(0, -target.radius - 7);
    context.lineTo(0, target.radius + 7);
    context.stroke();
    context.restore();
  }
}

function drawGameplay(time) {
  const visual = LEVEL_VISUALS[gameplay.currentLevel] || LEVEL_VISUALS[0];
  const paddleY = 480;
  drawPlatforms(time);
  drawLevelObjects(time);

  context.save();
  context.shadowColor = visual.colors[0];
  context.shadowBlur = 26;
  const paddleGradient = context.createLinearGradient(gameplay.paddleX, paddleY, gameplay.paddleX + gameplay.paddleWidth, paddleY);
  paddleGradient.addColorStop(0, visual.colors[0]);
  paddleGradient.addColorStop(0.5, "#ffffff");
  paddleGradient.addColorStop(1, visual.colors[2]);
  context.fillStyle = paddleGradient;
  context.beginPath();
  context.roundRect(gameplay.paddleX, paddleY, gameplay.paddleWidth, 12, 6);
  context.fill();
  context.restore();

  context.save();
  context.globalCompositeOperation = "source-over";
  context.shadowColor = visual.colors[1];
  context.shadowBlur = 42;
  const ballGradient = context.createRadialGradient(gameplay.ballX - 7, gameplay.ballY - 9, 2, gameplay.ballX, gameplay.ballY, gameplay.radius + 5);
  ballGradient.addColorStop(0, "#ffffff");
  ballGradient.addColorStop(0.18, visual.accent);
  ballGradient.addColorStop(0.58, visual.colors[1]);
  ballGradient.addColorStop(1, visual.colors[0]);
  context.fillStyle = ballGradient;
  context.beginPath();
  context.arc(gameplay.ballX, gameplay.ballY, gameplay.radius, 0, Math.PI * 2);
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = "#ffffff";
  context.globalAlpha = 0.95;
  context.beginPath();
  context.arc(gameplay.ballX, gameplay.ballY, gameplay.radius + 1, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(gameplay.ballX - gameplay.radius * 0.35, gameplay.ballY - gameplay.radius * 0.38, 4.5, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.save();
  for (const particle of gameplay.particles) {
    context.globalAlpha = particle.life;
    context.fillStyle = particle.color;
    context.shadowColor = particle.color;
    context.shadowBlur = 14;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  context.save();
  for (const ring of gameplay.impactRings) {
    context.globalAlpha = Math.max(0, ring.life);
    context.strokeStyle = ring.color;
    context.shadowColor = ring.color;
    context.shadowBlur = 18;
    context.lineWidth = 3;
    context.beginPath();
    context.arc(ring.x, ring.y, ring.size, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();

  context.save();
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "900 16px Trebuchet MS, Arial, sans-serif";
  for (const popup of gameplay.scorePopups) {
    context.globalAlpha = Math.max(0, popup.life);
    context.fillStyle = popup.color;
    context.shadowColor = popup.color;
    context.shadowBlur = 16;
    context.fillText(popup.text, popup.x, popup.y);
  }
  context.restore();
}

function closeGuideModal() {
  guideModal.hidden = true;
  guideButton.focus();
}

function loadLevel(levelIndex = 0) {
  const level = getBalancedLevel(levelIndex);
  gameplay.currentLevel = levelIndex;
  gameplay.levelData = level;
  gameplay.paddleWidth = level.paddleWidth;
  gameplay.paddleX = (GAME_CONFIG.targetWidth - gameplay.paddleWidth) / 2;
  gameplay.platforms = level.platforms.map((platform) => ({ ...platform }));
  gameplay.obstacles = level.obstacles.map((obstacle) => ({ ...obstacle }));
  gameplay.targets = level.targets.map((target) => ({ ...target }));
  gameplay.hazards = level.hazards.map((hazard) => ({ ...hazard }));
  gameplay.extraBalls = [];
  gameplay.levelComplete = false;
  objectiveValue.textContent = level.objective.toUpperCase();
  levelValue.textContent = String(levelIndex + 1).padStart(2, "0");
  statusText.textContent = `${level.name.toUpperCase()} // ACTIVE`;
  resetBall();
  updateHud();
}

function restartGame() {
  gameplay.started = true;
  gameplay.paused = false;
  gameplay.gameOver = false;
  gameplay.levelComplete = false;
  gameplay.score = 0;
  gameplay.lives = 3;
  gameplay.keys.clear();
  gameOverModal.hidden = true;
  levelCompleteModal.hidden = true;
  victoryModal.hidden = true;
  pauseModal.hidden = true;
  openingScreen.classList.add("hidden");
  guideModal.hidden = true;
  gameHud.hidden = false;
  restartButton.hidden = false;
  loadLevel(0);
  statusText.textContent = "GAME ACTIVE";
  playTone(620, 0.12);
  startMusicLoop();
}

function startGame() {
  gameplay.started = true;
  gameplay.paused = false;
  gameplay.gameOver = false;
  gameplay.levelComplete = false;
  gameplay.score = 0;
  gameplay.lives = 3;
  gameplay.keys.clear();
  gameOverModal.hidden = true;
  levelCompleteModal.hidden = true;
  victoryModal.hidden = true;
  pauseModal.hidden = true;
  openingScreen.classList.add("hidden");
  guideModal.hidden = true;
  gameHud.hidden = false;
  restartButton.hidden = false;
  loadLevel(0);
  statusText.textContent = "GAME ACTIVE";
  playTone(620, 0.12);
  startMusicLoop();
}

function togglePause(forceResume = false) {
  if (!gameplay.started || gameplay.gameOver || gameplay.levelComplete) return;
  gameplay.paused = forceResume ? false : !gameplay.paused;
  pauseModal.hidden = !gameplay.paused;
  pauseButton.textContent = gameplay.paused ? "▶" : "Ⅱ";
  pauseButton.setAttribute("aria-label", gameplay.paused ? "Resume game" : "Pause game");
  statusText.textContent = gameplay.paused ? "GAME PAUSED" : "GAME ACTIVE";
  if (gameplay.paused) gameplay.keys.clear();
  playTone(gameplay.paused ? 220 : 520, 0.08);
}

function playSuccessChord() {
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    window.setTimeout(() => playTone(frequency, index === 3 ? 0.36 : 0.18, "triangle", index === 3 ? 0.075 : 0.065), index * 85);
  });
}

function playGameOverTone() {
  [220, 174.61, 146.83, 110].forEach((frequency, index) => {
    window.setTimeout(() => playTone(frequency, 0.34, index === 3 ? "triangle" : "square", 0.055), index * 100);
  });
}

function playVictoryChord() {
  [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    window.setTimeout(() => playTone(frequency, index >= 5 ? 0.48 : 0.25, "triangle", 0.075), index * 95);
  });
}

function stopMusicLoop() {
  window.clearInterval(musicTimer);
}

function toggleMusic() {
  gameplay.musicEnabled = !gameplay.musicEnabled;
  musicToggle.setAttribute("aria-pressed", String(gameplay.musicEnabled));
  musicToggle.setAttribute("aria-label", gameplay.musicEnabled ? "Turn music off" : "Turn music on");
  musicLabel.textContent = gameplay.musicEnabled ? "MUSIC ON" : "MUSIC OFF";
  if (gameplay.musicEnabled) {
    ensureAudioContext();
    startMusicLoop();
    playTone(330, 0.14);
  } else {
    stopMusicLoop();
  }
}

function toggleSound() {
  gameplay.soundEnabled = !gameplay.soundEnabled;
  soundToggle.setAttribute("aria-pressed", String(gameplay.soundEnabled));
  soundToggle.setAttribute("aria-label", gameplay.soundEnabled ? "Turn sound off" : "Turn sound on");
  soundLabel.textContent = gameplay.soundEnabled ? "SOUND ON" : "SOUND OFF";
  if (gameplay.soundEnabled) {
    ensureAudioContext();
    playTone(660);
  }
}

function lockedLevelLabel(level, index, unlocked, completed) {
  if (completed) return `${level.name} // COMPLETE`;
  if (unlocked) return `${level.name} // READY`;
  return "LOCKED";
}

function renderLevelMap() {
  if (!levelGrid) return;
  levelGrid.replaceChildren();
  let bestScore = 0;
  try {
    bestScore = Number(localStorage.getItem("ballBounceBestScore") || 0);
  } catch (_error) {}
  if (bestScoreValue) bestScoreValue.textContent = String(Math.max(bestScore, gameplay.score)).padStart(4, "0");

  LEVELS.forEach((level, index) => {
    const button = document.createElement("button");
    const unlocked = index <= gameplay.unlockedLevel;
    const completed = gameplay.completedLevels.includes(index);
    button.type = "button";
    button.disabled = !unlocked;

    let state = "locked";
    if (completed) state = "completed";
    else if (unlocked) state = "unlocked";

    button.className = `level-card ${state}${index === gameplay.currentLevel ? " current" : ""}`.trim();
    button.innerHTML = `
      <span class="level-status" aria-hidden="true">${completed ? "✓" : unlocked ? "" : "◆"}</span>
      <strong>${String(index + 1).padStart(2, "0")}</strong>
      <small>${lockedLevelLabel(level, index, unlocked, completed)}</small>
    `;
    button.setAttribute("aria-label", completed
      ? `Completed level ${index + 1}: ${level.name}. Select to replay.`
      : unlocked
        ? `Unlocked level ${index + 1}: ${level.name}`
        : `Level ${index + 1} locked`);
    button.addEventListener("click", () => {
      if (!unlocked) return;
      startSelectedLevel(index);
    });
    levelGrid.appendChild(button);
  });
}

function startSelectedLevel(index) {
  if (!Number.isInteger(index) || index < 0 || index >= LEVELS.length) return;
  if (index > gameplay.unlockedLevel) return;

  window.clearTimeout(window.__levelTransitionTimer);
  levelMapModal.hidden = true;
  levelStartTransition.hidden = true;
  openingScreen.classList.add("hidden");
  guideModal.hidden = true;
  pauseModal.hidden = true;
  levelCompleteModal.hidden = true;
  gameOverModal.hidden = true;
  victoryModal.hidden = true;

  gameplay.started = true;
  gameplay.paused = false;
  gameplay.gameOver = false;
  gameplay.levelComplete = false;
  gameplay.lives = 3;
  gameplay.keys.clear();
  gameHud.hidden = false;
  restartButton.hidden = false;
  pauseButton.textContent = "Ⅱ";
  pauseButton.setAttribute("aria-label", "Pause game");

  loadLevel(index);
  statusText.textContent = "GAME ACTIVE";
  ensureAudioContext();
  playTone(620, 0.12);
  if (gameplay.musicEnabled) startMusicLoop();
}

function transitionToLevel(levelIndex) {
  if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= LEVELS.length) return;
  if (levelIndex > gameplay.unlockedLevel) return;

  levelCompleteModal.hidden = true;
  gameOverModal.hidden = true;
  victoryModal.hidden = true;
  pauseModal.hidden = true;
  levelMapModal.hidden = true;
  openingScreen.classList.add("hidden");
  gameplay.started = false;
  gameplay.paused = true;
  gameplay.keys.clear();

  const level = LEVELS[levelIndex];
  if (levelStartTransition) {
    levelStartNumber.textContent = String(levelIndex + 1).padStart(2, "0");
    levelStartTitle.textContent = level.name.toUpperCase();
    levelStartObjective.textContent = level.objective.toUpperCase();
    levelStartTransition.hidden = false;
  }

  window.clearTimeout(window.__levelTransitionTimer);
  window.__levelTransitionTimer = window.setTimeout(() => {
    if (levelStartTransition) levelStartTransition.hidden = true;
    gameplay.started = true;
    gameplay.paused = false;
    gameplay.gameOver = false;
    gameplay.levelComplete = false;
    gameplay.lives = 3;
    gameplay.keys.clear();
    gameHud.hidden = false;
    restartButton.hidden = false;
    loadLevel(levelIndex);
    statusText.textContent = "GAME ACTIVE";
    ensureAudioContext();
    playTone(620, 0.12);
    if (gameplay.musicEnabled) startMusicLoop();
  }, 1250);
}

function openLevelMap() {
  if (!levelMapModal) return;
  renderLevelMap();
  levelMapModal.hidden = false;
  closeLevelMap?.focus();
  playTone(480, 0.06);
}

function closeLevelMapModal() {
  if (!levelMapModal) return;
  levelMapModal.hidden = true;
  levelMapButton?.focus();
}

pauseRestartButton?.addEventListener("click", restartGame);
levelMapButton?.addEventListener("click", openLevelMap);
closeLevelMap?.addEventListener("click", closeLevelMapModal);
levelMapModal?.addEventListener("click", (event) => {
  if (event.target === levelMapModal) closeLevelMapModal();
});

function initializeGame() {
  levelValue.textContent = "01";
  phaseValue.textContent = "01";
  statusText.textContent = "SYSTEM READY";
  gameplay.levelData = LEVELS[0];
  createOpeningParticles();
  resizeCanvas();
  loadLevel(0);
  gameplay.started = false;
  gameplay.paused = false;
  updateHud();

  if (!window.__ballBounceLoopRunning) {
    window.__ballBounceLoopRunning = true;
    previousTime = performance.now();
    requestAnimationFrame(animate);
  }
}

startButton?.addEventListener("click", startGame);
guideStartButton?.addEventListener("click", startGame);
restartButton?.addEventListener("click", restartGame);
restartGameButton?.addEventListener("click", restartGame);
victoryRestartButton?.addEventListener("click", restartGame);

nextLevelButton?.addEventListener("click", () => {
  const nextIndex = gameplay.currentLevel + 1;
  if (nextIndex >= LEVELS.length) return;
  if (nextIndex > gameplay.unlockedLevel) return;
  transitionToLevel(nextIndex);
});

guideButton?.addEventListener("click", () => {
  guideModal.hidden = false;
  closeGuide?.focus();
  playTone(480, 0.06);
});
closeGuide?.addEventListener("click", closeGuideModal);
guideModal?.addEventListener("click", (event) => {
  if (event.target === guideModal) closeGuideModal();
});

soundToggle?.addEventListener("click", toggleSound);
musicToggle?.addEventListener("click", toggleMusic);
pauseButton?.addEventListener("click", () => togglePause());
resumeButton?.addEventListener("click", () => togglePause(true));

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === "p" || event.key === "Escape") {
    if (!guideModal.hidden) {
      closeGuideModal();
    } else {
      event.preventDefault();
      togglePause();
    }
    return;
  }
  gameplay.keys.add(key);
  if (event.key === "r" || event.key === "R") restartGame();
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  gameplay.keys.delete(key);
});

function bindTouchButton(button, key) {
  if (!button) return;
  const press = (event) => {
    event.preventDefault();
    if (!gameplay.started || gameplay.paused) return;
    button.setPointerCapture?.(event.pointerId);
    gameplay.keys.add(key);
  };
  const release = (event) => {
    event.preventDefault();
    gameplay.keys.delete(key);
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("pointerleave", release);
}

bindTouchButton(touchLeft, "ArrowLeft");
bindTouchButton(touchRight, "ArrowRight");

canvas?.addEventListener("pointerdown", (event) => {
  if (!gameplay.started || gameplay.paused) return;
  event.preventDefault();
  canvas.setPointerCapture?.(event.pointerId);
  updatePaddleFromPointer(event);
});
canvas?.addEventListener("pointermove", updatePaddleFromPointer);
canvas?.addEventListener("pointerup", (event) => {
  updatePaddleFromPointer(event);
  canvas.releasePointerCapture?.(event.pointerId);
});

window.addEventListener("resize", resizeCanvas);

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initializeGame, { once: true });
} else {
  initializeGame();
}

function updatePaddleFromPointer(event) {
  if (!gameplay.started || gameplay.paused) return;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width) return;
  const localX = (event.clientX - rect.left) * (GAME_CONFIG.targetWidth / rect.width);
  gameplay.paddleX = Math.max(20, Math.min(GAME_CONFIG.targetWidth - gameplay.paddleWidth - 20, localX - gameplay.paddleWidth * 0.5));
}

function isHazardActive(hazard, time) {
  if (!hazard.timed) return true;
  const interval = hazard.interval || 2000;
  const elapsed = (time + (hazard.phase || 0)) % (interval * 2);
  return elapsed < interval;
}

function getSurpriseGapOffset(platform, time) {
  if (!platform.surpriseGap) return 0;
  return Math.sin(time * 0.0035 + (platform.phase || 0)) * 24;
}

function applyMagneticFields(delta, time) {
  const fields = gameplay.levelData?.magneticFields || [];
  for (const field of fields) {
    const dx = field.x - gameplay.ballX;
    const dy = field.y - gameplay.ballY;
    const distance = Math.sqrt(dx * dx + dy * dy) || 1;
    if (distance >= field.radius) continue;
    const strength = (1 - distance / field.radius) * field.force * delta;
    const direction = field.mode === "repel" ? -1 : 1;
    gameplay.ballVX += dx / distance * strength * direction;
    gameplay.ballVY += dy / distance * strength * direction;
  }
}

function applyRotatingField(delta, time) {
  if (!gameplay.levelData?.rotatingField) return;
  const dx = gameplay.ballX - 480;
  const dy = gameplay.ballY - 270;
  const distance = Math.sqrt(dx * dx + dy * dy) || 1;
  if (distance > 230) return;
  const spin = Math.sin(time * 0.0012) * 180 * delta;
  gameplay.ballVX += (-dy / distance) * spin;
  gameplay.ballVY += (dx / distance) * spin;
}

function applyBalancedDifficulty(levelIndex) {
  const level = LEVELS[levelIndex];
  const curve = DIFFICULTY_CURVE[levelIndex];

  const startAtLevel = Math.max(1, levelIndex + 1);
  level.paddleWidth = Math.round((level.paddleWidth + curve.paddleWidth) * 0.5);
  level.ballSpeed = Math.round((level.ballSpeed + curve.ballSpeed) * 0.5);
  level.gravity = Math.round((level.gravity + curve.gravity) * 0.5);
  level.speedRamp = curve.speedRamp || level.speedRamp || 0;

  level.platforms = level.platforms.map((platform) => {
    const balanced = { ...platform };
    balanced.speed = (balanced.speed || 0.0012) * curve.platformSpeedScale;
    if (balanced.range) balanced.range = Math.round(balanced.range * curve.platformRangeScale);
    if (balanced.rangeY) balanced.rangeY = Math.round(balanced.rangeY * (0.92 + levelIndex * 0.006));
    return balanced;
  });

  level.hazards = level.hazards.map((hazard) => {
    const balanced = { ...hazard };
    if (balanced.timed) {
      balanced.interval = Math.max(700, Math.min(balanced.interval || curve.hazardInterval, curve.hazardInterval));
    }
    return balanced;
  });

  level.difficultyTier = startAtLevel <= 3 ? "NEON BASICS" : startAtLevel <= 6 ? "MOMENTUM" : startAtLevel <= 9 ? "OBSTACLE" : startAtLevel <= 12 ? "PRECISION" : "MASTER ARCADE";
  return level;
}

function getBalancedLevel(levelIndex) {
  const base = LEVELS[levelIndex];
  const curve = DIFFICULTY_CURVE[levelIndex];
  const level = {
    ...base,
    paddleWidth: Math.round((base.paddleWidth + curve.paddleWidth) * 0.5),
    ballSpeed: Math.round((base.ballSpeed + curve.ballSpeed) * 0.5),
    gravity: Math.round((base.gravity + curve.gravity) * 0.5),
    speedRamp: curve.speedRamp || base.speedRamp || 0,
    platforms: base.platforms.map((platform) => {
      const balanced = { ...platform };
      balanced.speed = (balanced.speed || 0.0012) * curve.platformSpeedScale;
      if (balanced.range) balanced.range = Math.round(balanced.range * curve.platformRangeScale);
      if (balanced.rangeY) balanced.rangeY = Math.round(balanced.rangeY * (0.92 + levelIndex * 0.006));
      return balanced;
    }),
    obstacles: base.obstacles.map((obstacle) => ({ ...obstacle })),
    targets: base.targets.map((target) => ({ ...target })),
    hazards: base.hazards.map((hazard) => {
      const balanced = { ...hazard };
      if (balanced.timed) {
        balanced.interval = Math.max(700, Math.min(balanced.interval || curve.hazardInterval, curve.hazardInterval));
      }
      return balanced;
    }),
    magneticFields: (base.magneticFields || []).map((field) => ({ ...field }))
  };
  level.difficultyTier = levelIndex <= 2 ? "NEON BASICS" : levelIndex <= 5 ? "MOMENTUM" : levelIndex <= 8 ? "OBSTACLE" : levelIndex <= 11 ? "PRECISION" : "MASTER ARCADE";
  return level;
}

function saveCompletedLevel(levelIndex) {
  if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= LEVELS.length) return;
  if (!gameplay.completedLevels.includes(levelIndex)) {
    gameplay.completedLevels.push(levelIndex);
  }
  try {
    localStorage.setItem("ballBounceCompleted", JSON.stringify(gameplay.completedLevels));
  } catch (_error) {}
}

// New code changes
addImpactRing(480, 270, "#ffe66d", 80);
addScorePopup("LEVEL COMPLETE +500", 480, 230, "#ffe66d");

function animate(time) {
  const delta = Math.min((time - previousTime) / 1000 || 0, 0.033);
  previousTime = time;
  drawBackground(time);

  if (!gameplay.started && !gameplay.gameOver && !gameplay.levelComplete) {
    drawOpeningBall(time);
  } else if (gameplay.started && !gameplay.paused) {
    updateGameplay(delta, time);
    drawGameplay(time);
  } else {
    drawGameplay(time);
  }

  requestAnimationFrame(animate);
}
