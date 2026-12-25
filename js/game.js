"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const mapCanvas = document.querySelector("#map-canvas");
const mapContext = mapCanvas.getContext("2d");
const levelObjectiveTitle = document.querySelector("#level-objective-title");
const levelObjectiveCopy = document.querySelector("#level-objective-copy");
const generatorObjectiveProgress = document.querySelector("#generator-objective-progress");
const generatorObjectiveCount = document.querySelector("#generator-objective-count");
const generatorObjectiveTrack = document.querySelector("#generator-objective-track");
const generatorObjectiveFill = document.querySelector("#generator-objective-fill");
const generatorObjectiveList = document.querySelector("#generator-objective-list");
const generatorObjectiveSteps = Array.from(document.querySelectorAll("[data-generator-objective]"));
const hazardStatus = document.querySelector("#hazard-status");
const hazardTitle = document.querySelector("#hazard-title");
const hazardDescription = document.querySelector("#hazard-description");
const menuScreen = document.querySelector("#menu-screen");
const gameScreen = document.querySelector("#game-screen");
const menuMain = document.querySelector("#menu-main");
const howPanel = document.querySelector("#how-panel");
const settingsPanel = document.querySelector("#settings-panel");
const exitPanel = document.querySelector("#exit-panel");
const selectPanel = document.querySelector("#select-panel");
const overlay = document.querySelector("#game-overlay");
const pauseOverlay = document.querySelector("#pause-overlay");
const pauseButton = document.querySelector("#pause-button");
const resumeButton = document.querySelector("#resume-button");
const soundButton = document.querySelector("#sound-button");
const overlayMessage = document.querySelector("#overlay-message");
const interactionPrompt = document.querySelector("#interaction-prompt");
const interactionMessage = document.querySelector("#interaction-message");
const interactionPercent = document.querySelector("#interaction-percent");
const repairProgressFill = document.querySelector("#repair-progress-fill");
const generatorCount = document.querySelector("#generator-count");
const threatAlert = document.querySelector("#threat-alert");
const threatTitle = document.querySelector("#threat-title");
const threatDirection = document.querySelector("#threat-direction");
const threatMeterFill = document.querySelector("#threat-meter-fill");
const healthHud = document.querySelector("#health-hud");
const healthValue = document.querySelector("#health-value");
const healthTrack = document.querySelector("#health-track");
const healthFill = document.querySelector("#health-fill");
const protectionStatus = document.querySelector("#protection-status");
const overlayEyebrow = document.querySelector("#overlay-eyebrow");
const overlayTitle = document.querySelector("#overlay-title");
const restartButton = document.querySelector("#restart-button");
const levelResults = document.querySelector("#level-results");
const resultScore = document.querySelector("#result-score");
const resultGenerators = document.querySelector("#result-generators");
const resultGeneratorsLabel = document.querySelector("#result-generators-label");
const nextLevelButton = document.querySelector("#next-level-button");
const batteryStat = document.querySelector("#battery-stat");
const generatorStat = document.querySelector("#generator-stat");
const generatorStatCount = document.querySelector("#generator-stat-count");
const gameLevelLabel = document.querySelector("#game-level-label");
const levelObjective = document.querySelector("#level-objective");
const objectiveHint = document.querySelector("#objective-hint");
const batteryCount = document.querySelector("#battery-count");
const timeCount = document.querySelector("#time-count");
const scoreCount = document.querySelector("#score-count");
const selectedSurvivorLabel = document.querySelector("#selected-survivor-label");
const survivorAvatar = document.querySelector("#survivor-avatar");

if (!context) {
  throw new Error("This browser does not support the HTML5 Canvas 2D context.");
}
if (!mapContext) {
  throw new Error("This browser does not support the station map canvas.");
}

const darknessCanvas = document.createElement("canvas");
darknessCanvas.width = canvas.width;
darknessCanvas.height = canvas.height;
const darknessContext = darknessCanvas.getContext("2d");
if (!darknessContext) {
  throw new Error("This browser does not support the darkness layer required by the game.");
}

let WIDTH = canvas.width;
let HEIGHT = canvas.height;
const DEFAULT_ARENA_WIDTH = 960;
const DEFAULT_ARENA_HEIGHT = 540;
const LEVEL_TWO_ARENA_WIDTH = 1280;
const LEVEL_TWO_ARENA_HEIGHT = 720;
const LEVEL_THREE_ARENA_WIDTH = 1280;
const LEVEL_THREE_ARENA_HEIGHT = 720;
const LEVEL_FOUR_ARENA_WIDTH = 1280;
const LEVEL_FOUR_ARENA_HEIGHT = 720;
const LEVEL_FIVE_ARENA_WIDTH = 1280;
const LEVEL_FIVE_ARENA_HEIGHT = 720;
const BATTERY_TOTAL = 5;
const PLAYER_SPEED = 230;
const PLAYER_ACCELERATION = 900;
const PLAYER_FRICTION = 1200;
const ARENA_INSET = 8;
const REPAIR_DURATION = 2.2;
const LEVEL_TWO_REPAIR_DURATION = 3.4;
const ENEMY_DETECTION_RADIUS = 300;
const MAX_HEALTH = 100;
const ENEMY_DAMAGE = 25;
const LEVEL_TWO_ENEMY_DAMAGE = 14;
const INVULNERABILITY_DURATION = 1.35;
const LEVEL_TWO_INVULNERABILITY_DURATION = 1.8;
const SURVIVAL_POINTS_PER_SECOND = 10;
const GENERATOR_REPAIR_SCORE = 250;
const SUCCESSFUL_SURVIVAL_BONUS = 1000;
const LEVEL_ONE_DETECTION_RADIUS = 80;
const LEVEL_TWO_DETECTION_RADIUS = 200;
const LEVEL_TWO_PATROL_SPEED_LIT = 34;
const LEVEL_TWO_PATROL_SPEED_DARK = 46;
const LEVEL_TWO_CHASE_SPEED = 92;
const LEVEL_TWO_LAST_SEEN_SECONDS = 1.8;
const LEVEL_TWO_PURSUIT_LEAD_SECONDS = 0.18;
const LEVEL_TWO_HAZARD_WARNING_SECONDS = 4;
const LEVEL_TWO_HAZARD_ACTIVE_SECONDS = 3;
const LEVEL_TWO_HAZARD_REST_SECONDS = 2.5;
const LEVEL_TWO_HAZARD_DAMAGE = 8;
const LEVEL_THREE_DETECTION_RADIUS = 210;
const LEVEL_THREE_PATROL_SPEED = 38;
const LEVEL_THREE_CHASE_SPEED = 102;
const LEVEL_THREE_ENEMY_DAMAGE = 16;
const LEVEL_THREE_HAZARD_DAMAGE = 10;
const LEVEL_FOUR_DETECTION_RADIUS = 220;
const LEVEL_FOUR_PATROL_SPEED = 40;
const LEVEL_FOUR_CHASE_SPEED = 108;
const LEVEL_FOUR_ENEMY_DAMAGE = 18;
const LEVEL_FIVE_DETECTION_RADIUS = 230;
const LEVEL_FIVE_PATROL_SPEED = 46;
const LEVEL_FIVE_CHASE_SPEED = 118;
const LEVEL_FIVE_ENEMY_DAMAGE = 20;
const keys = new Set();
const player = {
  x: WIDTH / 2,
  y: HEIGHT / 2,
  radius: 21,
  velocityX: 0,
  velocityY: 0,
  facingX: 0,
  facingY: 1,
  walkTime: 0,
  health: MAX_HEALTH,
  invulnerabilityRemaining: 0,
  damageFlashRemaining: 0,
};
const batteries = [
  { x: 120, y: 120, collected: false },
  { x: 830, y: 125, collected: false },
  { x: 170, y: 420, collected: false },
  { x: 780, y: 410, collected: false },
  { x: 480, y: 100, collected: false },
];
const wallSegments = [
  { x: 310, y: 32, width: 16, height: 58 },
  { x: 310, y: 146, width: 16, height: 58 },
  { x: 310, y: 224, width: 16, height: 124 },
  { x: 310, y: 410, width: 16, height: 106 },
  { x: 634, y: 32, width: 16, height: 58 },
  { x: 634, y: 146, width: 16, height: 58 },
  { x: 634, y: 224, width: 16, height: 124 },
  { x: 634, y: 410, width: 16, height: 106 },
  { x: 24, y: 260, width: 90, height: 14 },
  { x: 196, y: 260, width: 104, height: 14 },
  { x: 660, y: 260, width: 86, height: 14 },
  { x: 828, y: 260, width: 108, height: 14 },
  { x: 326, y: 200, width: 112, height: 16 },
  { x: 522, y: 200, width: 112, height: 16 },
  { x: 326, y: 340, width: 112, height: 16 },
  { x: 522, y: 340, width: 112, height: 16 },
];
const obstacles = [
  { x: 76, y: 164, width: 54, height: 34, kind: "cabinet" },
  { x: 852, y: 162, width: 46, height: 34, kind: "cabinet" },
  { x: 354, y: 50, width: 46, height: 36, kind: "panel" },
  { x: 354, y: 244, width: 48, height: 52, kind: "crate" },
  { x: 82, y: 376, width: 52, height: 48, kind: "crate" },
  { x: 226, y: 458, width: 50, height: 38, kind: "cabinet" },
  { x: 684, y: 458, width: 50, height: 38, kind: "cabinet" },
  { x: 366, y: 446, width: 44, height: 42, kind: "crate" },
  { x: 550, y: 446, width: 44, height: 42, kind: "crate" },
];
const generators = [
  { id: "01", x: 560, y: 50, width: 48, height: 38, repaired: false, pulse: 0 },
  { id: "02", x: 558, y: 244, width: 48, height: 52, repaired: false, pulse: 0 },
  { id: "03", x: 836, y: 366, width: 52, height: 48, repaired: false, pulse: 0 },
];
const levelTwoWalls = [
  { x: 420, y: 24, width: 16, height: 172 },
  { x: 420, y: 258, width: 16, height: 150 },
  { x: 420, y: 476, width: 16, height: 220 },
  { x: 850, y: 24, width: 16, height: 74 },
  { x: 850, y: 152, width: 16, height: 242 },
  { x: 850, y: 464, width: 16, height: 232 },
  { x: 24, y: 340, width: 150, height: 16 },
  { x: 246, y: 340, width: 164, height: 16 },
  { x: 436, y: 340, width: 170, height: 16 },
  { x: 688, y: 340, width: 150, height: 16 },
  { x: 866, y: 340, width: 170, height: 16 },
  { x: 1110, y: 340, width: 146, height: 16 },
];
const levelTwoObstacles = [
  { x: 62, y: 198, width: 52, height: 42, kind: "cabinet" },
  { x: 248, y: 62, width: 58, height: 42, kind: "panel" },
  { x: 316, y: 250, width: 48, height: 46, kind: "crate" },
  { x: 72, y: 448, width: 56, height: 48, kind: "crate" },
  { x: 246, y: 520, width: 58, height: 42, kind: "cabinet" },
  { x: 324, y: 436, width: 50, height: 44, kind: "crate" },
  { x: 500, y: 180, width: 52, height: 46, kind: "crate" },
  { x: 700, y: 76, width: 62, height: 42, kind: "panel" },
  { x: 766, y: 230, width: 48, height: 50, kind: "cabinet" },
  { x: 510, y: 274, width: 54, height: 42, kind: "crate" },
  { x: 716, y: 454, width: 54, height: 46, kind: "crate" },
  { x: 522, y: 592, width: 56, height: 42, kind: "cabinet" },
  { x: 932, y: 172, width: 54, height: 46, kind: "cabinet" },
  { x: 1112, y: 188, width: 58, height: 48, kind: "crate" },
  { x: 1164, y: 62, width: 48, height: 42, kind: "panel" },
  { x: 960, y: 258, width: 54, height: 44, kind: "crate" },
  { x: 918, y: 448, width: 56, height: 48, kind: "crate" },
  { x: 1086, y: 514, width: 54, height: 46, kind: "cabinet" },
  { x: 1162, y: 614, width: 54, height: 44, kind: "crate" },
];
const levelTwoGenerators = [
  { id: "01", x: 130, y: 80, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "02", x: 540, y: 70, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "03", x: 980, y: 70, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "04", x: 110, y: 560, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "05", x: 680, y: 560, width: 52, height: 42, repaired: false, pulse: 0 },
];
const levelThreeWalls = [
  { x: 360, y: 24, width: 18, height: 166 },
  { x: 360, y: 290, width: 18, height: 140 },
  { x: 360, y: 530, width: 18, height: 166 },
  { x: 720, y: 24, width: 18, height: 126 },
  { x: 720, y: 250, width: 18, height: 160 },
  { x: 720, y: 510, width: 18, height: 186 },
  { x: 1080, y: 24, width: 18, height: 166 },
  { x: 1080, y: 290, width: 18, height: 140 },
  { x: 1080, y: 530, width: 18, height: 166 },
];
const levelThreeObstacles = [
  { x: 86, y: 118, width: 72, height: 48, kind: "tank" },
  { x: 232, y: 154, width: 54, height: 68, kind: "crate" },
  { x: 470, y: 76, width: 62, height: 52, kind: "panel" },
  { x: 538, y: 368, width: 70, height: 52, kind: "tank" },
  { x: 210, y: 520, width: 62, height: 48, kind: "cabinet" },
  { x: 810, y: 112, width: 64, height: 54, kind: "panel" },
  { x: 930, y: 520, width: 72, height: 56, kind: "tank" },
  { x: 1148, y: 190, width: 58, height: 48, kind: "crate" },
  { x: 1160, y: 560, width: 64, height: 52, kind: "cabinet" },
];
const levelThreeGenerators = [
  { id: "01", x: 150, y: 90, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "02", x: 620, y: 560, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "03", x: 1120, y: 480, width: 52, height: 42, repaired: false, pulse: 0 },
];
const levelThreeEnemies = [
  {
    id: "01", x: 300, y: 220, spawnX: 300, spawnY: 220, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 300, lastSeenY: 220, chaseMemoryRemaining: 0,
    route: [{ x: 300, y: 220 }, { x: 330, y: 220 }, { x: 330, y: 420 }, { x: 300, y: 420 }], waypointIndex: 0,
  },
  {
    id: "02", x: 820, y: 330, spawnX: 820, spawnY: 330, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 820, lastSeenY: 330, chaseMemoryRemaining: 0,
    route: [{ x: 820, y: 330 }, { x: 1020, y: 330 }, { x: 1020, y: 390 }, { x: 820, y: 390 }], waypointIndex: 0,
  },
  {
    id: "03", x: 650, y: 120, spawnX: 650, spawnY: 120, radius: 14,
    velocityX: 0, velocityY: 0, facingX: -1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 650, lastSeenY: 120, chaseMemoryRemaining: 0,
    route: [{ x: 650, y: 120 }, { x: 690, y: 120 }, { x: 690, y: 230 }, { x: 650, y: 230 }], waypointIndex: 0,
  },
];
const levelThreeHazards = [
  { name: "STEAM PRESSURE", x: 430, y: 330, width: 230, height: 120 },
  { name: "POWER SURGE", x: 760, y: 430, width: 170, height: 120 },
];
const levelFourWalls = [
  { x: 320, y: 24, width: 18, height: 136 },
  { x: 320, y: 260, width: 18, height: 130 },
  { x: 320, y: 490, width: 18, height: 130 },
  { x: 640, y: 24, width: 18, height: 196 },
  { x: 640, y: 420, width: 18, height: 276 },
  { x: 960, y: 24, width: 18, height: 136 },
  { x: 960, y: 260, width: 18, height: 130 },
  { x: 960, y: 500, width: 18, height: 140 },
];
const levelFourObstacles = [
  { x: 74, y: 100, width: 68, height: 48, kind: "cabinet" },
  { x: 218, y: 300, width: 54, height: 62, kind: "crate" },
  { x: 430, y: 78, width: 72, height: 52, kind: "panel" },
  { x: 470, y: 300, width: 68, height: 54, kind: "tank" },
  { x: 744, y: 82, width: 58, height: 48, kind: "crate" },
  { x: 820, y: 300, width: 66, height: 54, kind: "panel" },
  { x: 1080, y: 92, width: 74, height: 52, kind: "tank" },
  { x: 1124, y: 318, width: 62, height: 52, kind: "cabinet" },
  { x: 104, y: 566, width: 64, height: 52, kind: "tank" },
  { x: 430, y: 548, width: 62, height: 48, kind: "crate" },
  { x: 742, y: 560, width: 68, height: 54, kind: "cabinet" },
];
const levelFourGenerators = [
  { id: "01", x: 170, y: 120, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "02", x: 650, y: 340, width: 52, height: 42, repaired: false, pulse: 0 },
  { id: "03", x: 1080, y: 570, width: 52, height: 42, repaired: false, pulse: 0 },
];
const levelFourEnemies = [
  {
    id: "01", x: 270, y: 390, spawnX: 270, spawnY: 390, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 270, lastSeenY: 390, chaseMemoryRemaining: 0,
    route: [{ x: 270, y: 390 }, { x: 590, y: 390 }, { x: 590, y: 440 }, { x: 270, y: 440 }], waypointIndex: 0,
  },
  {
    id: "02", x: 720, y: 250, spawnX: 720, spawnY: 250, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 720, lastSeenY: 250, chaseMemoryRemaining: 0,
    route: [{ x: 720, y: 250 }, { x: 930, y: 250 }, { x: 930, y: 330 }, { x: 720, y: 330 }], waypointIndex: 0,
  },
  {
    id: "03", x: 1040, y: 520, spawnX: 1040, spawnY: 520, radius: 14,
    velocityX: 0, velocityY: 0, facingX: -1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 1040, lastSeenY: 520, chaseMemoryRemaining: 0,
    route: [{ x: 1040, y: 520 }, { x: 1180, y: 520 }, { x: 1180, y: 620 }, { x: 1040, y: 620 }], waypointIndex: 0,
  },
];
const levelFourDarknessZones = [
  { name: "WEST BLACKOUT", x: 80, y: 230, width: 210, height: 150 },
  { name: "CORE BLACKOUT", x: 430, y: 220, width: 240, height: 170 },
  { name: "EAST BLACKOUT", x: 1000, y: 300, width: 220, height: 150 },
];
const levelFiveWalls = [
  { x: 300, y: 24, width: 18, height: 164 },
  { x: 300, y: 284, width: 18, height: 142 },
  { x: 300, y: 520, width: 18, height: 176 },
  { x: 610, y: 24, width: 18, height: 220 },
  { x: 610, y: 414, width: 18, height: 282 },
  { x: 920, y: 24, width: 18, height: 164 },
  { x: 920, y: 284, width: 18, height: 142 },
  { x: 920, y: 520, width: 18, height: 176 },
];
const levelFiveObstacles = [
  { x: 70, y: 118, width: 72, height: 52, kind: "tank" },
  { x: 170, y: 330, width: 62, height: 54, kind: "cabinet" },
  { x: 390, y: 82, width: 68, height: 54, kind: "panel" },
  { x: 420, y: 330, width: 72, height: 58, kind: "tank" },
  { x: 700, y: 100, width: 64, height: 52, kind: "crate" },
  { x: 790, y: 340, width: 70, height: 54, kind: "panel" },
  { x: 1020, y: 100, width: 72, height: 54, kind: "tank" },
  { x: 1120, y: 330, width: 64, height: 52, kind: "cabinet" },
  { x: 110, y: 600, width: 68, height: 52, kind: "crate" },
  { x: 440, y: 610, width: 72, height: 54, kind: "tank" },
  { x: 740, y: 600, width: 68, height: 52, kind: "cabinet" },
  { x: 1040, y: 610, width: 72, height: 52, kind: "crate" },
];
const levelFiveGenerators = [
  { id: "01", stage: 1, x: 590, y: 300, width: 68, height: 58, repaired: false, pulse: 0 },
  { id: "02", stage: 2, x: 590, y: 300, width: 68, height: 58, repaired: false, pulse: 0 },
  { id: "03", stage: 3, x: 590, y: 300, width: 68, height: 58, repaired: false, pulse: 0 },
];
const levelFiveEnemies = [
  {
    id: "01", x: 180, y: 180, spawnX: 180, spawnY: 180, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 180, lastSeenY: 180, chaseMemoryRemaining: 0,
    route: [{ x: 180, y: 180 }, { x: 260, y: 180 }, { x: 260, y: 470 }, { x: 180, y: 470 }], waypointIndex: 0,
  },
  {
    id: "02", x: 820, y: 180, spawnX: 820, spawnY: 180, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 820, lastSeenY: 180, chaseMemoryRemaining: 0,
    route: [{ x: 820, y: 180 }, { x: 1120, y: 180 }, { x: 1120, y: 270 }, { x: 820, y: 270 }], waypointIndex: 0,
  },
  {
    id: "03", x: 1080, y: 560, spawnX: 1080, spawnY: 560, radius: 14,
    velocityX: 0, velocityY: 0, facingX: -1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 1080, lastSeenY: 560, chaseMemoryRemaining: 0,
    route: [{ x: 1080, y: 560 }, { x: 1160, y: 560 }, { x: 1160, y: 650 }, { x: 1080, y: 650 }], waypointIndex: 0,
  },
];
const levelTwoEnemies = [
  {
    id: "01", x: 300, y: 120, spawnX: 300, spawnY: 120, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 300, lastSeenY: 120, chaseMemoryRemaining: 0,
    route: [{ x: 300, y: 120 }, { x: 370, y: 120 }, { x: 370, y: 180 }, { x: 300, y: 180 }], waypointIndex: 0,
  },
  {
    id: "02", x: 640, y: 250, spawnX: 640, spawnY: 250, radius: 14,
    velocityX: 0, velocityY: 0, facingX: 1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 640, lastSeenY: 250, chaseMemoryRemaining: 0,
    route: [{ x: 640, y: 250 }, { x: 790, y: 250 }, { x: 790, y: 300 }, { x: 640, y: 300 }], waypointIndex: 0,
  },
  {
    id: "03", x: 1020, y: 450, spawnX: 1020, spawnY: 450, radius: 14,
    velocityX: 0, velocityY: 0, facingX: -1, facingY: 0, walkPhase: 0, state: "patrol",
    lastSeenX: 1020, lastSeenY: 450, chaseMemoryRemaining: 0,
    route: [{ x: 1020, y: 450 }, { x: 1190, y: 450 }, { x: 1190, y: 490 }, { x: 1020, y: 490 }], waypointIndex: 0,
  },
];
const levelTwoHazards = [
  { name: "BOILER PURGE", x: 190, y: 210, width: 120, height: 100 },
  { name: "TURBINE ARC", x: 590, y: 420, width: 110, height: 90 },
  { name: "COOLANT VENT", x: 940, y: 540, width: 120, height: 90 },
];
const levelOnePatrol = [
  { x: 420, y: 145 },
  { x: 470, y: 145 },
  { x: 470, y: 185 },
  { x: 420, y: 185 },
];
const enemies = [
  {
    id: "01",
    x: 170,
    y: 100,
    spawnX: 170,
    spawnY: 100,
    radius: 14,
    velocityX: 0,
    velocityY: 0,
    facingX: 1,
    facingY: 0,
    walkPhase: 0,
    state: "patrol",
    route: [{ x: 250, y: 110 }, { x: 250, y: 220 }, { x: 150, y: 220 }, { x: 170, y: 100 }],
    waypointIndex: 0,
  },
  {
    id: "02",
    x: 720,
    y: 320,
    spawnX: 720,
    spawnY: 320,
    radius: 14,
    velocityX: 0,
    velocityY: 0,
    facingX: -1,
    facingY: 0,
    walkPhase: 0,
    state: "patrol",
    route: [{ x: 800, y: 320 }, { x: 800, y: 350 }, { x: 720, y: 350 }, { x: 710, y: 320 }],
    waypointIndex: 0,
  },
];
const GENERATOR_INTERACTION_RADIUS = 72;
const defaultEnemyConfigurations = enemies.map((enemy) => ({
  spawnX: enemy.spawnX,
  spawnY: enemy.spawnY,
  route: enemy.route,
}));
const repairParticles = [];

let levelGenerators = generators;
let levelEnemies = enemies;
let levelWalls = wallSegments;
let levelObstacles = obstacles;
let solidObjects = wallSegments.concat(obstacles, generators);
let collected = 0;
let elapsed = 0;
let score = 0;
let gameMode = "survival";
let tutorialMode = false;
let levelTwoMode = false;
let levelThreeMode = false;
let levelFourMode = false;
let levelFiveMode = false;
let levelComplete = false;
let paused = false;
let hazardState = { zoneIndex: 0, phase: "idle", remaining: 0 };
let running = false;
let previousFrame = 0;
let animationFrameId = 0;
let playerColor = "#f2bd5b";
let repairTarget = null;
let repairProgress = 0;
let repairPaused = false;
let interactionNotice = "";
let interactionNoticeRemaining = 0;
let levelThreeHazardElapsed = 0;
let audioContext = null;
let masterAudioGain = null;
let ambientAudioGain = null;
let audioResumePending = false;
let soundEnabled = true;
let masterVolume = 1;
let musicVolume = 0.7;
let effectsVolume = 1;
let unlockedLevel = 1;

try {
  unlockedLevel = Math.max(1, Math.min(5, Number(localStorage.getItem("powerOutageUnlockedLevel") || "1")));
} catch (error) {
  unlockedLevel = 1;
}

function configureLevel(mode) {
  gameMode = mode;
  tutorialMode = gameMode === "tutorial";
  levelTwoMode = gameMode === "level2";
  levelThreeMode = gameMode === "level3";
  levelFourMode = gameMode === "level4";
  levelFiveMode = gameMode === "level5";
  levelGenerators = tutorialMode ? [generators[0]]
    : levelTwoMode ? levelTwoGenerators
      : levelThreeMode ? levelThreeGenerators
        : levelFourMode ? levelFourGenerators
          : levelFiveMode ? levelFiveGenerators : generators;
  levelEnemies = tutorialMode ? [enemies[0]]
    : levelTwoMode ? levelTwoEnemies
      : levelThreeMode ? levelThreeEnemies
        : levelFourMode ? levelFourEnemies
          : levelFiveMode ? levelFiveEnemies : enemies;
  levelWalls = levelFiveMode ? levelFiveWalls
    : levelFourMode ? levelFourWalls
    : levelThreeMode ? levelThreeWalls : levelTwoMode ? levelTwoWalls : wallSegments;
  levelObstacles = levelFiveMode ? levelFiveObstacles
    : levelFourMode ? levelFourObstacles
    : levelThreeMode ? levelThreeObstacles : levelTwoMode ? levelTwoObstacles : obstacles;

  const arenaWidth = levelFiveMode || levelFourMode || levelThreeMode ? LEVEL_THREE_ARENA_WIDTH
    : levelTwoMode ? LEVEL_TWO_ARENA_WIDTH : DEFAULT_ARENA_WIDTH;
  const arenaHeight = levelFiveMode || levelFourMode || levelThreeMode ? LEVEL_THREE_ARENA_HEIGHT
    : levelTwoMode ? LEVEL_TWO_ARENA_HEIGHT : DEFAULT_ARENA_HEIGHT;
  if (canvas.width !== arenaWidth || canvas.height !== arenaHeight) {
    canvas.width = arenaWidth;
    canvas.height = arenaHeight;
    darknessCanvas.width = arenaWidth;
    darknessCanvas.height = arenaHeight;
    WIDTH = arenaWidth;
    HEIGHT = arenaHeight;
  }
  solidObjects = levelWalls.concat(levelObstacles, levelGenerators);

  enemies.forEach((enemy, index) => {
    const defaults = defaultEnemyConfigurations[index];
    enemy.spawnX = tutorialMode && index === 0 ? 420 : defaults.spawnX;
    enemy.spawnY = tutorialMode && index === 0 ? 145 : defaults.spawnY;
    enemy.route = tutorialMode && index === 0 ? levelOnePatrol : defaults.route;
  });
  batteryStat.hidden = gameMode !== "survival";
  generatorStat.hidden = gameMode === "survival";
  levelObjective.hidden = gameMode === "survival";
  levelObjective.setAttribute("aria-label", tutorialMode ? "Level 1 objective"
    : levelTwoMode ? "Level 2 objective"
      : levelThreeMode ? "Level 3 objective"
        : levelFourMode ? "Level 4 objective"
          : levelFiveMode ? "Level 5 objective" : "Survival objective");
  levelObjective.querySelector("p").textContent = levelFiveMode
    ? "LEVEL 5 / LAST POWER SOURCE"
    : levelFourMode ? "LEVEL 4 / TOTAL BLACKOUT"
    : levelThreeMode ? "LEVEL 3 / GENERATOR CRISIS"
    : levelTwoMode ? "LEVEL 2 / REFINERY" : "LEVEL 1 / TUTORIAL";
  hazardStatus.hidden = !levelTwoMode && !levelThreeMode && !levelFourMode && !levelFiveMode;
  hazardStatus.classList.remove("warning", "active", "clear");
  hazardState = { zoneIndex: 0, phase: "idle", remaining: 0 };
  if (levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode) {
    hazardStatus.classList.add("warning");
    hazardTitle.textContent = "HAZARD INCOMING";
    hazardDescription.textContent = levelFiveMode
      ? "Enemy activity rises after each repair stage. Keep moving and use the main generator as cover."
      : levelFourMode
      ? "Darkness zones warn before they activate. Watch the map and stay near your flashlight."
      : levelThreeMode
        ? "Industrial hazards unlock after Generator 01. Stay clear of flashing equipment."
        : `${levelTwoHazards[0].name} activates in 4s. Move out of the flashing orange zone.`;
  }
  gameLevelLabel.textContent = tutorialMode
    ? "LEVEL 1 / TRAINING BAY"
    : levelFiveMode ? "LEVEL 5 / LAST POWER SOURCE"
      : levelFourMode ? "LEVEL 4 / TOTAL BLACKOUT"
        : levelTwoMode ? "LEVEL 2 / REFINERY COMPLEX"
          : levelThreeMode ? "LEVEL 3 / GENERATOR CRISIS" : "SURVIVAL RUN / SECTOR 07";
  levelObjectiveTitle.textContent = levelFiveMode
    ? "Restore the main generator in three stages"
    : levelFourMode ? "Restore three generators through the blackout"
    : levelThreeMode ? "Restore the three industrial generators"
      : levelTwoMode ? "Restore all five generators and survive"
      : "Repair the marked generator";
  levelObjectiveCopy.textContent = levelFiveMode
    ? "Reach the central main generator and complete Stage 1, Stage 2, then Stage 3 at the same marked unit. Each stage adds enemy pressure; use the 3.6-second repair window to finish it."
    : levelFourMode
      ? "Follow the red map markers. Darkness zones flash before they activate; move out and use the flashlight to track enemies. Hold E for 3.2 seconds at each generator."
    : levelThreeMode
      ? "Step 1: reach Generator 01 and hold E. Its red map marker is the first goal. The next hazard warning begins after it is restored."
      : levelTwoMode
        ? "Follow the red pulsing generator markers on the map. Hold E near each one until the repair bar fills. Watch orange hazard zones and move away before they turn red."
        : "Generator 01 is the only objective. Move with WASD or the arrow keys; hold E near it until the repair bar fills. Watch the patrol.";
  objectiveHint.textContent = tutorialMode
    ? "Repair Generator 01: hold E nearby. Avoid the patrol."
    : levelFiveMode ? "Main generator: hold E at the center. Complete each stage, then prepare for faster enemies."
      : levelFourMode ? "Step 1: find the red marker for Generator 01. Move out of flashing darkness zones."
        : levelThreeMode ? "Step 1: reach Generator 01. Hold E when the repair prompt appears."
          : levelTwoMode ? "Next step: follow a red map marker, then hold E at the generator."
            : "Collect all 5 batteries. Hold E to repair.";
  mapCanvas.setAttribute("aria-label", tutorialMode
    ? "Map showing your location, generator 01 and one patrolling hostile"
    : levelFiveMode
      ? "Final map showing the central main generator and escalating patrol activity"
      : levelFourMode
        ? "Blackout map showing your location, three generators, darkness zones and three patrolling hostiles"
        : levelThreeMode
        ? "Industrial map showing your location, three generators and three patrolling hostiles"
      : levelTwoMode
        ? "Expanded map showing your location, five generators and three patrolling hostiles"
      : "Map showing your location and three generator sites");
  updateGeneratorCount();
  if (levelFourMode) {
    const repairedCount = levelGenerators.filter((item) => item.repaired).length;
    if (repairedCount === 1) {
      levelObjectiveTitle.textContent = "Second step: cross the blackout";
      levelObjectiveCopy.textContent = "Generator 01 is online. Watch the countdown, leave flashing darkness zones, and follow the red marker to Generator 02.";
      objectiveHint.textContent = "Avoid flashing darkness, then hold E at Generator 02.";
    } else if (repairedCount === 2) {
      levelObjectiveTitle.textContent = "Final step: Generator 03";
      levelObjectiveCopy.textContent = "Two generators are restored. Use the map and flashlight to avoid enemies, then reach Generator 03.";
      objectiveHint.textContent = "Final target: reach the remaining red marker and hold E.";
    }
  }
  if (levelThreeMode) {
    const repairedCount = levelGenerators.filter((item) => item.repaired).length;
    if (repairedCount === 1) {
      levelThreeHazardElapsed = elapsed;
      levelObjectiveTitle.textContent = "Second step: industrial hazards";
      levelObjectiveCopy.textContent = "Generator 01 is online. Orange zones now warn before active steam and surge hazards. Avoid the flashing area, then find the red marker for Generator 02.";
      objectiveHint.textContent = "Hazard active soon: move away from flashing equipment, then reach Generator 02.";
    } else if (repairedCount === 2) {
      levelObjectiveTitle.textContent = "Final step: reach Generator 03";
      levelObjectiveCopy.textContent = "Two generators are online. Watch the hazard warning, keep moving, and use the map marker to reach Generator 03.";
      objectiveHint.textContent = "Final target: follow the remaining red map marker and hold E.";
    }
  }
}

function updateGeneratorCount() {
  const repairedCount = levelGenerators.filter((generator) => generator.repaired).length;
  generatorCount.textContent = tutorialMode
    ? `OBJECTIVE ${repairedCount} / ${levelGenerators.length}`
    : levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode ? `STAGES ${repairedCount} / ${levelGenerators.length}`
      : `${repairedCount} / ${levelGenerators.length} ONLINE`;
  generatorStatCount.textContent = `${repairedCount} / ${levelGenerators.length}`;
  generatorObjectiveProgress.hidden = !levelTwoMode && !levelThreeMode && !levelFourMode && !levelFiveMode;
  generatorObjectiveList.hidden = !levelTwoMode;
  generatorObjectiveCount.textContent = levelFiveMode
    ? `${repairedCount} / ${levelGenerators.length} STAGES`
    : `${repairedCount} / ${levelGenerators.length} RESTORED`;
  generatorObjectiveFill.style.width = `${(repairedCount / levelGenerators.length) * 100}%`;
  generatorObjectiveTrack.setAttribute("aria-valuenow", String(repairedCount));
  generatorObjectiveTrack.setAttribute("aria-valuemax", String(levelGenerators.length));
  generatorObjectiveTrack.setAttribute("aria-valuetext",
    `${repairedCount} of ${levelGenerators.length} generators restored`);
  generatorObjectiveSteps.forEach((step, index) => {
    const generator = levelTwoGenerators[index];
    const repaired = generator.repaired;
    step.classList.toggle("complete", repaired);
    step.setAttribute("aria-label", `Generator ${generator.id} ${repaired ? "restored" : "offline"}`);
    step.querySelector("small").textContent = repaired ? "ONLINE" : "OFFLINE";
  });
}

function markAudioUnavailable() {
  soundEnabled = false;
  soundButton.textContent = "Audio unavailable";
  soundButton.setAttribute("aria-label", "Audio could not be started");
  soundButton.setAttribute("aria-pressed", "false");
  soundButton.disabled = true;
}

function updateSoundButton() {
  soundButton.textContent = soundEnabled ? "Sound on" : "Sound off";
  soundButton.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
}

function setAmbientAudio(level) {
  if (!ambientAudioGain || !audioContext || audioContext.state !== "running") return;
  ambientAudioGain.gain.setTargetAtTime(level * musicVolume, audioContext.currentTime, 0.3);
}

function startAmbientAudio() {
  if (!audioContext || !masterAudioGain || ambientAudioGain) return;

  const filter = audioContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 190;
  filter.Q.value = 0.6;
  ambientAudioGain = audioContext.createGain();
  ambientAudioGain.gain.value = 0;
  ambientAudioGain.connect(masterAudioGain);

  const droneGain = audioContext.createGain();
  droneGain.gain.value = 0.24;
  droneGain.connect(filter);
  filter.connect(ambientAudioGain);

  const lowDrone = audioContext.createOscillator();
  lowDrone.type = "sine";
  lowDrone.frequency.value = 54;
  lowDrone.connect(droneGain);

  const upperDrone = audioContext.createOscillator();
  upperDrone.type = "triangle";
  upperDrone.frequency.value = 81;
  upperDrone.connect(droneGain);

  const pulse = audioContext.createOscillator();
  pulse.type = "sine";
  pulse.frequency.value = 0.12;
  const pulseDepth = audioContext.createGain();
  pulseDepth.gain.value = 0.008;
  pulse.connect(pulseDepth);
  pulseDepth.connect(ambientAudioGain.gain);

  lowDrone.start();
  upperDrone.start();
  pulse.start();
  setAmbientAudio(running && !paused ? 0.12 : 0);
}

function initializeAudio() {
  if (!soundEnabled) return;
  if (!audioContext) {
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) {
      markAudioUnavailable();
      return;
    }

    try {
      audioContext = new AudioContextType();
    } catch (error) {
      console.error("Unable to create the audio context.", error);
      markAudioUnavailable();
      return;
    }

    masterAudioGain = audioContext.createGain();
    masterAudioGain.gain.value = 0.42 * masterVolume;
    masterAudioGain.connect(audioContext.destination);
  }

  if (audioContext.state === "running") {
    startAmbientAudio();
    setAmbientAudio(running && !paused ? 0.12 : 0);
    return;
  }
  if (audioResumePending) return;

  audioResumePending = true;
  audioContext.resume().then(() => {
    audioResumePending = false;
    startAmbientAudio();
    setAmbientAudio(running && !paused ? 0.12 : 0);
  }, (error) => {
    console.error("Unable to resume the audio context.", error);
    audioResumePending = false;
    markAudioUnavailable();
  });
}

function playTone(startFrequency, endFrequency, duration, waveform, volume, delay) {
  if (!soundEnabled || !audioContext || audioContext.state !== "running" || !masterAudioGain) return;

  const startTime = audioContext.currentTime + (delay || 0);
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(startFrequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), startTime + duration);
  envelope.gain.setValueAtTime(0.0001, startTime);
  envelope.gain.exponentialRampToValueAtTime(volume * effectsVolume, startTime + Math.min(0.02, duration / 3));
  envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(envelope);
  envelope.connect(masterAudioGain);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.01);
}

function playSoundEffect(effect) {
  if (!soundEnabled) return;
  if (effect === "repair-start") {
    playTone(155, 225, 0.1, "square", 0.055);
  } else if (effect === "repair-complete") {
    playTone(520, 780, 0.23, "sine", 0.085);
    playTone(660, 990, 0.27, "triangle", 0.065, 0.07);
  } else if (effect === "threat") {
    playTone(310, 220, 0.2, "triangle", 0.07);
    playTone(230, 160, 0.24, "sawtooth", 0.05, 0.1);
  } else if (effect === "hazard-warning") {
    playTone(420, 680, 0.24, "triangle", 0.075);
    playTone(630, 760, 0.16, "sine", 0.045, 0.12);
  } else if (effect === "hazard-active") {
    playTone(255, 125, 0.38, "sawtooth", 0.09);
  } else if (effect === "damage") {
    playTone(135, 62, 0.2, "sawtooth", 0.085);
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  updateSoundButton();
  if (soundEnabled) {
    if (masterAudioGain && audioContext) {
      masterAudioGain.gain.setTargetAtTime(0.42 * masterVolume, audioContext.currentTime, 0.04);
    }
    initializeAudio();
  } else if (masterAudioGain && audioContext) {
    masterAudioGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
  }
}

function drawLevelTwoFloor() {
  context.fillStyle = "#101719";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = "#202b2d";
  context.fillRect(24, 24, 386, 300);
  context.fillRect(436, 24, 414, 300);
  context.fillRect(866, 24, 390, 300);
  context.fillRect(24, 356, 386, 340);
  context.fillRect(436, 356, 414, 340);
  context.fillRect(866, 356, 390, 340);
  context.fillStyle = "#263739";
  context.fillRect(436, 196, 414, 144);
  context.fillStyle = "#302b24";
  context.fillRect(36, 36, 34, 278);
  context.fillRect(1200, 36, 36, 278);

  context.strokeStyle = "#76909218";
  context.lineWidth = 1;
  for (let x = 28; x < WIDTH; x += 64) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, HEIGHT);
    context.stroke();
  }
  for (let y = 28; y < HEIGHT; y += 64) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(WIDTH, y);
    context.stroke();
  }

  context.strokeStyle = "#c17d3c50";
  context.lineWidth = 3;
  context.setLineDash([12, 8]);
  context.beginPath();
  context.moveTo(60, 332);
  context.lineTo(WIDTH - 60, 332);
  context.moveTo(428, 64);
  context.lineTo(428, HEIGHT - 64);
  context.moveTo(858, 64);
  context.lineTo(858, HEIGHT - 64);
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = "#a36b3822";
  for (let x = 54; x < WIDTH - 40; x += 128) {
    context.fillRect(x, 326, 38, 6);
    context.fillRect(x + 54, 356, 38, 6);
  }
}

function drawLevelThreeFloor() {
  context.fillStyle = "#111719";
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "#1b2526";
  context.fillRect(24, 24, 336, 258);
  context.fillRect(378, 24, 342, 258);
  context.fillRect(738, 24, 518, 258);
  context.fillRect(24, 298, 336, 398);
  context.fillRect(378, 298, 342, 398);
  context.fillRect(738, 298, 518, 398);
  [
    { x: 330, y: 190, width: 78, height: 100 },
    { x: 690, y: 150, width: 78, height: 100 },
    { x: 1050, y: 190, width: 78, height: 100 },
    { x: 330, y: 430, width: 78, height: 100 },
    { x: 690, y: 410, width: 78, height: 100 },
    { x: 1050, y: 430, width: 78, height: 100 },
  ].forEach((corridor) => {
    context.fillRect(corridor.x, corridor.y, corridor.width, corridor.height);
  });

  context.strokeStyle = "#91a5a218";
  context.lineWidth = 1;
  for (let x = 20; x < WIDTH; x += 48) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, HEIGHT);
    context.stroke();
  }
  for (let y = 20; y < HEIGHT; y += 48) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(WIDTH, y);
    context.stroke();
  }

  context.strokeStyle = "#c7863a55";
  context.lineWidth = 4;
  context.setLineDash([14, 10]);
  context.beginPath();
  context.moveTo(50, 288);
  context.lineTo(WIDTH - 50, 288);
  context.moveTo(368, 50);
  context.lineTo(368, HEIGHT - 50);
  context.moveTo(728, 50);
  context.lineTo(728, HEIGHT - 50);
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = "#d7a04a16";
  context.fillRect(430, 330, 230, 120);
  context.fillRect(760, 430, 170, 120);
}

function drawFloor() {
  if (levelFiveMode) {
    context.fillStyle = "#0b1214";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = "#1b2828";
    context.fillRect(24, 24, 276, 210);
    context.fillRect(318, 24, 292, 210);
    context.fillRect(628, 24, 292, 210);
    context.fillRect(938, 24, 318, 210);
    context.fillRect(24, 250, 276, 270);
    context.fillRect(318, 250, 292, 270);
    context.fillRect(628, 250, 292, 270);
    context.fillRect(938, 250, 318, 270);
    context.fillStyle = "#2b3433";
    context.fillRect(510, 220, 260, 280);
    context.strokeStyle = "#d0a64e55";
    context.lineWidth = 3;
    context.setLineDash([10, 8]);
    context.strokeRect(510, 220, 260, 280);
    context.setLineDash([]);
  } else if (levelFourMode) {
    context.fillStyle = "#0d1417";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.fillStyle = "#1b282a";
    for (let y = 24; y < HEIGHT; y += 252) {
      context.fillRect(24, y, 296, 190);
      context.fillRect(338, y, 302, 190);
      context.fillRect(658, y, 302, 190);
      context.fillRect(978, y, 278, 190);
    }
    context.strokeStyle = "#7c989a22";
    context.lineWidth = 1;
    for (let x = 20; x < WIDTH; x += 40) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, HEIGHT);
      context.stroke();
    }
  } else if (levelThreeMode) {
    drawLevelThreeFloor();
  } else if (levelTwoMode) {
    drawLevelTwoFloor();
    return;
  }

  context.fillStyle = "#11191b";
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "#263033";
  context.fillRect(26, 34, 278, 220);
  context.fillRect(656, 34, 278, 220);
  context.fillRect(26, 280, 278, 236);
  context.fillRect(656, 280, 278, 236);
  context.fillStyle = "#20292c";
  context.fillRect(332, 34, 280, 158);
  context.fillRect(332, 364, 280, 152);
  context.fillStyle = "#182124";
  context.fillRect(332, 222, 280, 110);

  context.strokeStyle = "#71808016";
  context.lineWidth = 1;
  for (let x = 24; x < WIDTH; x += 48) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, HEIGHT);
    context.stroke();
  }
  for (let y = 24; y < HEIGHT; y += 48) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(WIDTH, y);
    context.stroke();
  }

  context.fillStyle = "#354044";
  for (let x = 48; x < WIDTH - 30; x += 96) {
    for (let y = 48; y < HEIGHT - 30; y += 96) {
      context.fillRect(x, y, 2, 2);
    }
  }
}

function drawWall(segment) {
  const { x, y, width, height } = segment;
  context.fillStyle = "#090e10";
  context.fillRect(x - 2, y + 3, width + 4, height + 3);
  context.fillStyle = "#394346";
  context.fillRect(x, y, width, height);
  context.fillStyle = "#596366";
  if (width > height) {
    context.fillRect(x, y, width, 3);
    context.fillStyle = "#242d30";
    context.fillRect(x, y + height - 3, width, 3);
    for (let boltX = x + 12; boltX < x + width - 5; boltX += 25) {
      context.fillStyle = "#141b1d";
      context.fillRect(boltX, y + 6, 3, 3);
      context.fillRect(boltX, y + height - 9, 3, 3);
    }
  } else {
    context.fillRect(x, y, 3, height);
    context.fillStyle = "#242d30";
    context.fillRect(x + width - 3, y, 3, height);
    for (let boltY = y + 12; boltY < y + height - 5; boltY += 25) {
      context.fillStyle = "#141b1d";
      context.fillRect(x + 6, boltY, 3, 3);
      context.fillRect(x + width - 9, boltY, 3, 3);
    }
  }
}

function drawDoorMarks(x, y, width, height, verticalWall) {
  context.fillStyle = "#d1a342";
  context.fillRect(x, y, width, 3);
  context.fillRect(x, y + height - 3, width, 3);
  if (!verticalWall) {
    context.fillRect(x, y, 3, height);
    context.fillRect(x + width - 3, y, 3, height);
  }
  context.fillStyle = "#151a1a";
  if (verticalWall) {
    for (let stripe = 0; stripe < width; stripe += 8) {
      context.fillRect(x + stripe, y + 1, 3, 2);
      context.fillRect(x + stripe, y + height - 3, 3, 2);
    }
  } else {
    for (let stripe = 0; stripe < height; stripe += 8) {
      context.fillRect(x + 1, y + stripe, 2, 3);
      context.fillRect(x + width - 3, y + stripe, 2, 3);
    }
  }
}

function drawMachine(obstacle) {
  const { x, y, width, height, kind } = obstacle;
  context.fillStyle = "#080d0f";
  context.fillRect(x + 3, y + 5, width, height);
  context.fillStyle = kind === "crate" ? "#38352b" : "#364145";
  context.fillRect(x, y, width, height);
  context.strokeStyle = kind === "crate" ? "#8b7040" : "#69777a";
  context.lineWidth = 2;
  context.strokeRect(x + 1, y + 1, width - 2, height - 2);

  if (kind === "crate") {
    context.strokeStyle = "#78633c";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x + 5, y + 5);
    context.lineTo(x + width - 5, y + height - 5);
    context.moveTo(x + width - 5, y + 5);
    context.lineTo(x + 5, y + height - 5);
    context.stroke();
  } else {
    context.fillStyle = "#1a2325";
    context.fillRect(x + 6, y + 7, width - 12, 8);
    context.fillStyle = kind === "generator" ? "#bf7546" : "#d0a54b";
    context.fillRect(x + width - 12, y + 7, 4, 4);
    context.fillStyle = "#20292b";
    for (let ventY = y + 22; ventY < y + height - 5; ventY += 6) {
      context.fillRect(x + 7, ventY, width - 14, 2);
    }
  }

  context.fillStyle = "#a6aa9d";
  context.fillRect(x + 4, y + 4, 3, 3);
  context.fillRect(x + width - 7, y + 4, 3, 3);
}

function drawGenerator(generator) {
  const { x, y, width, height, id, repaired } = generator;
  const statusColor = repaired ? "#77d89a" : "#ef6049";
  context.save();

  if (repaired) {
    const glowRadius = 48 + generator.pulse * 24;
    const glow = context.createRadialGradient(x + width / 2, y + height / 2, 2, x + width / 2, y + height / 2, glowRadius);
    glow.addColorStop(0, `rgba(119, 216, 154, ${0.12 + generator.pulse * 0.18})`);
    glow.addColorStop(1, "#77d89a00");
    context.fillStyle = glow;
    context.fillRect(x + width / 2 - glowRadius, y + height / 2 - glowRadius, glowRadius * 2, glowRadius * 2);
  }

  context.fillStyle = "#080c0e";
  context.fillRect(x + 3, y + 5, width, height);
  context.fillStyle = repaired ? "#35463f" : "#3b4140";
  context.fillRect(x, y, width, height);
  context.strokeStyle = repaired ? "#83ad8e" : "#9b6b4c";
  context.lineWidth = 2;
  context.strokeRect(x + 1, y + 1, width - 2, height - 2);

  context.fillStyle = "#171e20";
  context.fillRect(x + 6, y + 6, width - 12, height - 12);
  context.fillStyle = "#242d2e";
  for (let coilX = x + 10; coilX < x + width - 8; coilX += 6) {
    context.fillRect(coilX, y + 9, 3, height - 18);
  }
  context.fillStyle = statusColor;
  context.shadowColor = statusColor;
  const indicatorPulse = 0.72 + Math.sin(elapsed * 7 + Number(id)) * 0.18;
  context.globalAlpha = indicatorPulse;
  context.shadowBlur = repaired ? 9 : 12;
  context.beginPath();
  context.arc(x + width - 9, y + 9, 3, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
  context.shadowBlur = 0;

  context.fillStyle = "#151a1b";
  context.fillRect(x + 5, y + height - 7, width - 10, 4);
  context.fillStyle = "#d1a342";
  context.font = "700 6px Segoe UI, sans-serif";
  context.fillText(`GEN-${id}`, x + 6, y + height - 2);

  if (!repaired && Math.sin(elapsed * 11 + Number(id)) > 0.3) {
    context.strokeStyle = "#ffb45c";
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(x + width - 3, y + height / 2);
    context.lineTo(x + width + 2, y + height / 2 - 4);
    context.lineTo(x + width + 5, y + height / 2 + 1);
    context.lineTo(x + width + 9, y + height / 2 - 3);
    context.stroke();
  }

  if (generator === repairTarget && repairProgress > 0) {
    const ringRadius = 30 + Math.sin(elapsed * 7) * 2;
    context.strokeStyle = `rgba(242, 189, 91, ${0.5 + Math.sin(elapsed * 9) * 0.18})`;
    context.lineWidth = 1.5;
    context.setLineDash([6, 5]);
    context.lineDashOffset = -elapsed * 18;
    context.beginPath();
    context.arc(x + width / 2, y + height / 2, ringRadius, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  }

  context.restore();
}

function drawRepairParticles() {
  repairParticles.forEach((particle) => {
    const opacity = Math.max(0, particle.life / particle.duration);
    context.save();
    context.globalAlpha = opacity;
    context.translate(particle.x, particle.y);
    context.rotate(particle.rotation);
    context.fillStyle = particle.color;
    context.fillRect(-1, -particle.length / 2, 2, particle.length);
    context.fillRect(-particle.length / 2, -1, particle.length, 2);
    context.restore();
  });
}

function drawRoomLabel(x, y, name, code) {
  context.fillStyle = "#090f11b8";
  context.fillRect(x, y, 112, 25);
  context.fillStyle = "#c69d4d";
  context.fillRect(x, y, 2, 25);
  context.font = "700 8px Segoe UI, sans-serif";
  context.fillText(code, x + 8, y + 10);
  context.fillStyle = "#b4bcb6";
  context.font = "700 9px Segoe UI, sans-serif";
  context.fillText(name, x + 8, y + 20);
}

function drawEmergencyLight(x, y) {
  const flicker = 0.78 + Math.sin(elapsed * 5 + x * 0.03 + y * 0.02) * 0.12;
  context.save();
  context.globalAlpha = flicker;
  const glow = context.createRadialGradient(x, y, 2, x, y, 34);
  glow.addColorStop(0, "#db594655");
  glow.addColorStop(1, "#db594400");
  context.fillStyle = glow;
  context.fillRect(x - 34, y - 34, 68, 68);
  context.fillStyle = "#9c473d";
  context.fillRect(x - 5, y - 3, 10, 6);
  context.fillStyle = "#f0785d";
  context.fillRect(x - 3, y - 2, 6, 4);
  context.restore();
}

function drawLevelFourBlackouts() {
  levelFourDarknessZones.forEach((zone, index) => {
    const isCurrent = index === hazardState.zoneIndex;
    if (!isCurrent || hazardState.phase === "safe") return;
    const warning = hazardState.phase === "warning";
    const active = hazardState.phase === "active";
    context.save();
    context.fillStyle = active
      ? "rgba(17, 22, 28, 0.42)"
      : "rgba(220, 174, 76, 0.08)";
    context.fillRect(zone.x, zone.y, zone.width, zone.height);
    context.strokeStyle = active ? "#596f73" : "#e8b85e";
    context.lineWidth = active ? 3 : 2;
    context.setLineDash(active ? [10, 8] : [6, 7]);
    context.strokeRect(zone.x + 1, zone.y + 1, zone.width - 2, zone.height - 2);
    context.fillStyle = active ? "#26353a" : "#e2b65e";
    context.fillRect(zone.x + 12, zone.y - 9, 118, 18);
    context.fillStyle = "#111719";
    context.font = "800 8px Segoe UI, sans-serif";
    context.fillText(warning ? "BLACKOUT WARNING" : zone.name, zone.x + 18, zone.y + 3);
    context.restore();
  });
}

function drawLevelThreeHazards() {
  levelThreeHazards.forEach((zone, index) => {
    const isCurrent = index === hazardState.zoneIndex;
    const warning = isCurrent && hazardState.phase === "warning";
    const active = isCurrent && hazardState.phase === "active";
    const flicker = Math.sin(elapsed * (active ? 22 : 16) + index * 3);
    if (!warning && !active) return;

    context.save();
    context.fillStyle = active
      ? `rgba(220, 54, 43, ${0.12 + (flicker > 0 ? 0.12 : 0.03)})`
      : `rgba(237, 177, 69, ${0.06 + (flicker > 0 ? 0.1 : 0.02)})`;
    context.fillRect(zone.x, zone.y, zone.width, zone.height);
    context.strokeStyle = active ? "#ff5147" : "#f2bd5b";
    context.lineWidth = active ? 3 : 2;
    context.setLineDash(active ? [8, 5] : [5, 7]);
    context.strokeRect(zone.x + 1, zone.y + 1, zone.width - 2, zone.height - 2);
    context.fillStyle = active ? "#ff6657" : "#e8b85e";
    context.fillRect(zone.x + 10, zone.y - 9, 106, 18);
    context.fillStyle = "#111719";
    context.font = "800 8px Segoe UI, sans-serif";
    context.fillText(zone.name, zone.x + 16, zone.y + 3);
    context.restore();
  });
}

function drawLevelTwoHazards() {
  levelTwoHazards.forEach((zone, index) => {
    const isCurrent = index === hazardState.zoneIndex;
    const warning = isCurrent && hazardState.phase === "warning";
    const active = isCurrent && hazardState.phase === "active";
    const flicker = Math.sin(elapsed * (active ? 25 : warning ? 19 : 6) + index * 2.4);
    const lampColor = active ? "#ff5047" : warning ? "#f2bd5b" : "#6f8a88";
    const lampX = zone.x + zone.width / 2;
    const lampY = zone.y - 12;

    if (warning || active) {
      const opacity = warning
        ? 0.06 + (flicker > 0 ? 0.11 : 0.025)
        : 0.12 + (flicker > -0.25 ? 0.12 : 0.035);
      context.save();
      context.fillStyle = active
        ? `rgba(220, 54, 43, ${opacity})`
        : `rgba(237, 177, 69, ${opacity})`;
      context.fillRect(zone.x, zone.y, zone.width, zone.height);
      context.strokeStyle = active ? "#ff5147" : "#f2bd5b";
      context.lineWidth = active ? 3 : 2;
      context.setLineDash(active ? [8, 5] : [5, 6]);
      context.strokeRect(zone.x + 1, zone.y + 1, zone.width - 2, zone.height - 2);
      context.beginPath();
      context.rect(zone.x, zone.y, zone.width, zone.height);
      context.clip();
      context.strokeStyle = active ? "#ff706344" : "#f2bd5b33";
      context.lineWidth = 2;
      context.setLineDash([]);
      for (let stripeX = zone.x - zone.height; stripeX < zone.x + zone.width; stripeX += 18) {
        context.beginPath();
        context.moveTo(stripeX, zone.y + zone.height);
        context.lineTo(stripeX + zone.height, zone.y);
        context.stroke();
      }
      context.restore();

      context.fillStyle = "#080d11e8";
      context.fillRect(zone.x + 5, zone.y + 5, Math.min(zone.width - 10, 112), 17);
      context.fillStyle = active ? "#ff8174" : "#f2cd7a";
      context.font = "700 8px Segoe UI, sans-serif";
      context.fillText(active ? `${zone.name} ACTIVE` : `${zone.name} CHARGING`, zone.x + 10, zone.y + 17);
    }

    const glow = context.createRadialGradient(lampX, lampY, 1, lampX, lampY, 34);
    glow.addColorStop(0, `${lampColor}${flicker > -0.65 ? "a0" : "28"}`);
    glow.addColorStop(1, `${lampColor}00`);
    context.fillStyle = glow;
    context.fillRect(lampX - 34, lampY - 34, 68, 68);
    context.fillStyle = lampColor;
    context.globalAlpha = flicker > -0.65 ? 0.95 : 0.25;
    context.fillRect(lampX - 6, lampY - 3, 12, 6);
    context.globalAlpha = 1;
  });
}

function drawLevelThreeDetails() {
  drawRoomLabel(48, 42, "INTAKE PLANT", "L3-A");
  drawRoomLabel(408, 42, "POWER GRID", "L3-B");
  drawRoomLabel(770, 42, "TURBINE DECK", "L3-C");
  drawRoomLabel(48, 310, "COOLANT LOOP", "L3-D");
  drawRoomLabel(408, 310, "SWITCH CONTROL", "L3-E");
  drawRoomLabel(770, 310, "OUTPUT BANK", "L3-F");
  drawEmergencyLight(54, 54);
  drawEmergencyLight(1220, 54);
  drawEmergencyLight(54, 662);
  drawEmergencyLight(1220, 662);
}

function drawLevelTwoDetails() {
  drawDoorMarks(420, 196, 16, 62, true);
  drawDoorMarks(420, 408, 16, 68, true);
  drawDoorMarks(850, 98, 16, 54, true);
  drawDoorMarks(850, 394, 16, 70, true);
  drawDoorMarks(174, 340, 72, 16, false);
  drawDoorMarks(606, 340, 82, 16, false);
  drawDoorMarks(1036, 340, 74, 16, false);

  drawRoomLabel(48, 42, "BOILER FLOOR", "L2-A");
  drawRoomLabel(456, 42, "TURBINE HALL", "L2-B");
  drawRoomLabel(884, 42, "COOLING BAY", "L2-C");
  drawRoomLabel(48, 374, "FUEL STORAGE", "L2-D");
  drawRoomLabel(456, 374, "PIPE GALLERY", "L2-E");
  drawRoomLabel(884, 374, "SWITCHYARD", "L2-F");

  drawEmergencyLight(54, 54);
  drawEmergencyLight(1220, 54);
  drawEmergencyLight(54, 662);
  drawEmergencyLight(1220, 662);
  drawEmergencyLight(640, 332);

  context.strokeStyle = "#b0783c";
  context.lineWidth = 2;
  for (let x = 70; x < WIDTH - 80; x += 128) {
    context.beginPath();
    context.moveTo(x, 312);
    context.lineTo(x + 32, 312);
    context.moveTo(x + 12, 360);
    context.lineTo(x + 44, 360);
    context.stroke();
  }
}

function drawRoom() {
  drawFloor();

  context.strokeStyle = "#536064";
  context.lineWidth = 10;
  context.strokeRect(5, 5, WIDTH - 10, HEIGHT - 10);
  context.strokeStyle = "#111719";
  context.lineWidth = 3;
  context.strokeRect(12, 12, WIDTH - 24, HEIGHT - 24);

  levelWalls.forEach(drawWall);
  levelObstacles.forEach(drawMachine);
  levelGenerators.forEach(drawGenerator);

  if (levelFiveMode) {
    context.fillStyle = "#090e10";
    context.fillRect(520, 230, 240, 18);
    context.fillStyle = "#d7b15c";
    context.font = "800 10px Segoe UI, sans-serif";
    context.fillText("MAIN POWER CORE", 548, 243);
    drawEmergencyLight(640, 216);
    drawEmergencyLight(640, 504);
    return;
  }
  if (levelFourMode) {
    drawLevelFourBlackouts();
    return;
  }
  if (levelThreeMode) {
    drawLevelThreeHazards();
    drawLevelThreeDetails();
    return;
  }
  if (levelTwoMode) {
    drawLevelTwoHazards();
    drawLevelTwoDetails();
    return;
  }

  drawDoorMarks(310, 90, 16, 56, true);
  drawDoorMarks(310, 348, 16, 62, true);
  drawDoorMarks(634, 90, 16, 56, true);
  drawDoorMarks(634, 348, 16, 62, true);
  drawDoorMarks(114, 260, 82, 14, false);
  drawDoorMarks(746, 260, 82, 14, false);
  drawDoorMarks(438, 200, 84, 16, false);
  drawDoorMarks(438, 340, 84, 16, false);

  context.strokeStyle = "#748080";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(30, 52);
  context.lineTo(30, 230);
  context.lineTo(48, 230);
  context.moveTo(930, 45);
  context.lineTo(930, 238);
  context.lineTo(910, 238);
  context.moveTo(340, 42);
  context.lineTo(340, 54);
  context.lineTo(620, 54);
  context.lineTo(620, 42);
  context.stroke();

  drawRoomLabel(44, 44, "PUMP ROOM", "A-01");
  drawRoomLabel(416, 40, "GENERATOR HALL", "B-02");
  drawRoomLabel(674, 44, "SWITCH ROOM", "C-03");
  drawRoomLabel(44, 292, "SUPPLY BAY", "A-04");
  drawRoomLabel(674, 292, "TURBINE HALL", "C-05");

  drawEmergencyLight(44, 46);
  drawEmergencyLight(916, 46);
  drawEmergencyLight(44, 492);
  drawEmergencyLight(916, 492);
  drawEmergencyLight(480, 226);

  context.strokeStyle = "#a0a698";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(424, 254);
  context.lineTo(536, 254);
  context.moveTo(424, 286);
  context.lineTo(536, 286);
  context.stroke();

  context.fillStyle = "#96a19c";
  context.font = "700 7px Segoe UI, sans-serif";
  context.fillText("SERVICE CORRIDOR", 433, 249);
  context.fillText("EMERGENCY POWER", 432, 299);
}

function drawBattery(battery) {
  context.save();
  context.translate(battery.x, battery.y);
  context.shadowColor = "#f3c969";
  context.shadowBlur = 20;
  context.fillStyle = "#f3c969";
  context.fillRect(-10, -15, 20, 30);
  context.fillRect(-5, -19, 10, 4);
  context.shadowBlur = 0;
  context.fillStyle = "#5c4515";
  context.fillRect(-2, -10, 4, 11);
  context.fillRect(-6, -2, 8, 4);
  context.restore();
}

function drawPlayer() {
  const light = context.createRadialGradient(player.x, player.y, 8, player.x, player.y, 180);
  light.addColorStop(0, `${playerColor}52`);
  light.addColorStop(1, `${playerColor}00`);
  context.fillStyle = light;
  context.fillRect(player.x - 180, player.y - 180, 360, 360);

  context.beginPath();
  context.ellipse(player.x, player.y + 8, 10, 5, 0, 0, Math.PI * 2);
  context.fillStyle = "#05080bb0";
  context.fill();

  const facingAngle = Math.atan2(player.facingY, player.facingX) + Math.PI / 2;
  const step = Math.sin(player.walkTime) * 2.5;
  context.save();
  context.translate(player.x, player.y);
  context.rotate(facingAngle);
  context.scale(1.25, 1.25);
  if (player.invulnerabilityRemaining > 0 && Math.floor(elapsed * 18) % 2 === 0) {
    context.globalAlpha = 0.45;
  }
  context.shadowColor = playerColor;
  context.shadowBlur = 12;

  context.lineCap = "round";
  context.lineWidth = 4;
  context.strokeStyle = "#b8b8b0";
  context.beginPath();
  context.moveTo(-3, 4);
  context.lineTo(-4 - step, 11);
  context.moveTo(3, 4);
  context.lineTo(4 + step, 11);
  context.stroke();

  context.shadowBlur = 0;
  context.fillStyle = "#262d32";
  context.fillRect(-7 - step, 9, 6, 4);
  context.fillRect(2 + step, 9, 6, 4);

  context.fillStyle = "#39434a";
  context.fillRect(5, -5, 6, 10);
  context.fillStyle = playerColor;
  context.fillRect(7, -3, 2, 4);

  context.lineWidth = 4;
  context.strokeStyle = playerColor;
  context.beginPath();
  context.moveTo(-5, -4);
  context.lineTo(-7, 2 + step);
  context.moveTo(5, -4);
  context.lineTo(7, 2 - step);
  context.stroke();

  context.fillStyle = playerColor;
  context.beginPath();
  context.moveTo(-5, -7);
  context.lineTo(5, -7);
  context.lineTo(6, 4);
  context.lineTo(0, 7);
  context.lineTo(-6, 4);
  context.closePath();
  context.fill();

  context.fillStyle = "#e0c39a";
  context.beginPath();
  context.arc(0, -10, 4.5, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#d4a84e";
  context.beginPath();
  context.arc(0, -11, 5.5, Math.PI, Math.PI * 2);
  context.lineTo(5.5, -10);
  context.lineTo(-5.5, -10);
  context.closePath();
  context.fill();
  context.fillRect(-6, -11, 12, 2);

  context.restore();
}

function drawEnemy(enemy) {
  const facingAngle = Math.atan2(enemy.facingY, enemy.facingX) + Math.PI / 2;
  const bob = Math.sin(enemy.walkPhase) * 1.5;
  context.save();
  context.translate(enemy.x, enemy.y + bob);
  context.rotate(facingAngle);
  context.fillStyle = "#05080bb0";
  context.beginPath();
  context.ellipse(0, 7, 11, 5, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = enemy.state === "hunt" ? "#202526" : "#292f30";
  context.beginPath();
  context.moveTo(-8, -5);
  context.lineTo(-6, -11);
  context.lineTo(0, -16);
  context.lineTo(6, -11);
  context.lineTo(8, -5);
  context.lineTo(10, 8);
  context.lineTo(5, 13);
  context.lineTo(-5, 13);
  context.lineTo(-10, 8);
  context.closePath();
  context.fill();

  context.fillStyle = "#111719";
  context.beginPath();
  context.arc(0, -8, 7, Math.PI, Math.PI * 2);
  context.lineTo(6, -4);
  context.lineTo(-6, -4);
  context.closePath();
  context.fill();

  context.fillStyle = enemy.state === "hunt" ? "#f05b4f" : "#a64039";
  context.shadowColor = "#f05b4f";
  context.shadowBlur = enemy.state === "hunt" ? 11 : 5;
  context.beginPath();
  context.arc(-2.5, -7, 1.4, 0, Math.PI * 2);
  context.arc(2.5, -7, 1.4, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.restore();
}

function drawEnemyEyes() {
  levelEnemies.forEach((enemy) => {
    const sideX = -enemy.facingY;
    const sideY = enemy.facingX;
    const forwardX = enemy.facingX * 5;
    const forwardY = enemy.facingY * 5;
    context.save();
    context.globalAlpha = enemy.state === "hunt" ? 0.9 : 0.55;
    context.fillStyle = "#ff574d";
    context.shadowColor = "#f0443a";
    context.shadowBlur = enemy.state === "hunt" ? 12 : 7;
    context.beginPath();
    context.arc(enemy.x + forwardX + sideX * 2.5, enemy.y + forwardY + sideY * 2.5, 1.7, 0, Math.PI * 2);
    context.arc(enemy.x + forwardX - sideX * 2.5, enemy.y + forwardY - sideY * 2.5, 1.7, 0, Math.PI * 2);
    context.fill();
    context.restore();
  });
}

function draw() {
  drawRoom();
  if (gameMode === "survival") batteries.filter((battery) => !battery.collected).forEach(drawBattery);
  levelEnemies.forEach(drawEnemy);
  drawRepairParticles();
  drawPlayer();
  drawDarkness();
  drawEnemyEyes();
  drawDamageEffects();
  drawMinimap();
}

function drawDamageEffects() {
  if (player.damageFlashRemaining > 0) {
    const alpha = 0.18 * (player.damageFlashRemaining / 0.28);
    context.fillStyle = `rgba(180, 34, 28, ${alpha})`;
    context.fillRect(0, 0, WIDTH, HEIGHT);
  }

  if (player.invulnerabilityRemaining > 0) {
    context.save();
    context.strokeStyle = `rgba(117, 217, 207, ${0.5 + Math.sin(elapsed * 18) * 0.18})`;
    context.lineWidth = 2;
    context.setLineDash([5, 4]);
    context.lineDashOffset = -elapsed * 24;
    context.beginPath();
    context.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }
}

function eraseLight(x, y, radius, strength) {
  const gradient = darknessContext.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
  gradient.addColorStop(0.48, `rgba(0, 0, 0, ${strength * 0.84})`);
  gradient.addColorStop(0.82, `rgba(0, 0, 0, ${strength * 0.32})`);
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  darknessContext.fillStyle = gradient;
  darknessContext.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawDarkness() {
  darknessContext.globalCompositeOperation = "source-over";
  darknessContext.clearRect(0, 0, WIDTH, HEIGHT);
  const outage = levelTwoMode || levelThreeMode
    ? 0.84 + Math.sin(elapsed * 13) * 0.005
    : 0.91 + Math.sin(elapsed * 13) * 0.008 + Math.sin(elapsed * 29) * 0.004;
  darknessContext.fillStyle = `rgba(2, 5, 8, ${outage})`;
  darknessContext.fillRect(0, 0, WIDTH, HEIGHT);

  darknessContext.globalCompositeOperation = "destination-out";
  eraseLight(player.x, player.y, levelTwoMode || levelThreeMode ? 122 : 96, 1);

  const repairedCount = levelGenerators.filter((generator) => generator.repaired).length;
  const beamRadius = (levelTwoMode || levelThreeMode ? 238 : 196)
    + repairedCount * ((levelTwoMode || levelThreeMode) ? 28 : 22)
    + Math.sin(elapsed * 17) * 3;
  const facingAngle = Math.atan2(player.facingY, player.facingX) + Math.PI / 2;
  darknessContext.save();
  darknessContext.translate(player.x, player.y);
  darknessContext.rotate(facingAngle);
  darknessContext.translate(0, -42);
  darknessContext.scale(0.9, 1.15);
  const beam = darknessContext.createRadialGradient(0, 0, 4, 0, 0, beamRadius);
  beam.addColorStop(0, "rgba(0, 0, 0, 0.96)");
  beam.addColorStop(0.42, "rgba(0, 0, 0, 0.84)");
  beam.addColorStop(0.78, "rgba(0, 0, 0, 0.34)");
  beam.addColorStop(1, "rgba(0, 0, 0, 0)");
  darknessContext.fillStyle = beam;
  darknessContext.fillRect(-beamRadius, -beamRadius, beamRadius * 2, beamRadius * 2);
  darknessContext.restore();

  darknessContext.globalCompositeOperation = "source-over";
  if (levelFourMode && hazardState.phase === "active") {
    const zone = levelFourDarknessZones[hazardState.zoneIndex];
    darknessContext.fillStyle = "rgba(1, 4, 7, 0.42)";
    darknessContext.fillRect(zone.x, zone.y, zone.width, zone.height);
  }
  context.drawImage(darknessCanvas, 0, 0);
}

function drawMinimap() {
  const width = mapCanvas.width;
  const height = mapCanvas.height;
  const mapArea = { x: 8, y: 8, width: width - 16, height: height - 16 };
  const scaleX = mapArea.width / WIDTH;
  const scaleY = mapArea.height / HEIGHT;
  const mapX = (x) => mapArea.x + x * scaleX;
  const mapY = (y) => mapArea.y + y * scaleY;

  mapContext.clearRect(0, 0, width, height);
  mapContext.fillStyle = levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode ? "#101719" : "#11191b";
  mapContext.fillRect(0, 0, width, height);
  if (levelFiveMode) {
    mapContext.fillStyle = "#263738";
    mapContext.fillRect(mapX(510), mapY(220), 260 * scaleX, 280 * scaleY);
  } else if (levelFourMode) {
    mapContext.fillStyle = "#263738";
    for (let x = 24; x < 1180; x += 320) {
      mapContext.fillRect(mapX(x), mapY(24), 278 * scaleX, 190 * scaleY);
      mapContext.fillRect(mapX(x), mapY(274), 278 * scaleX, 190 * scaleY);
      mapContext.fillRect(mapX(x), mapY(524), 278 * scaleX, 172 * scaleY);
    }
  } else if (levelThreeMode) {
    mapContext.fillStyle = "#263738";
    [
      { x: 24, y: 24, width: 336, height: 258 },
      { x: 378, y: 24, width: 342, height: 258 },
      { x: 738, y: 24, width: 518, height: 258 },
      { x: 24, y: 298, width: 336, height: 398 },
      { x: 378, y: 298, width: 342, height: 398 },
      { x: 738, y: 298, width: 518, height: 398 },
      { x: 330, y: 190, width: 78, height: 100 },
      { x: 690, y: 150, width: 78, height: 100 },
      { x: 1050, y: 190, width: 78, height: 100 },
      { x: 330, y: 430, width: 78, height: 100 },
      { x: 690, y: 410, width: 78, height: 100 },
      { x: 1050, y: 430, width: 78, height: 100 },
    ].forEach((room) => {
      mapContext.fillRect(mapX(room.x), mapY(room.y), room.width * scaleX, room.height * scaleY);
    });
  } else if (levelTwoMode) {
    mapContext.fillStyle = "#263739";
    [
      { x: 24, y: 24, width: 386, height: 300 },
      { x: 436, y: 24, width: 414, height: 300 },
      { x: 866, y: 24, width: 390, height: 300 },
      { x: 24, y: 356, width: 386, height: 340 },
      { x: 436, y: 356, width: 414, height: 340 },
      { x: 866, y: 356, width: 390, height: 340 },
      { x: 436, y: 196, width: 414, height: 144 },
    ].forEach((room) => {
      mapContext.fillRect(mapX(room.x), mapY(room.y), room.width * scaleX, room.height * scaleY);
    });
  } else {
    mapContext.fillStyle = "#263033";
    mapContext.fillRect(mapX(26), mapY(34), 278 * scaleX, 220 * scaleY);
    mapContext.fillRect(mapX(656), mapY(34), 278 * scaleX, 220 * scaleY);
    mapContext.fillRect(mapX(26), mapY(280), 278 * scaleX, 236 * scaleY);
    mapContext.fillRect(mapX(656), mapY(280), 278 * scaleX, 236 * scaleY);
    mapContext.fillStyle = "#20292c";
    mapContext.fillRect(mapX(332), mapY(34), 280 * scaleX, 158 * scaleY);
    mapContext.fillRect(mapX(332), mapY(364), 280 * scaleX, 152 * scaleY);
    mapContext.fillStyle = "#182124";
    mapContext.fillRect(mapX(332), mapY(222), 280 * scaleX, 110 * scaleY);
  }

  mapContext.fillStyle = "#566164";
  levelWalls.forEach((wall) => {
    mapContext.fillRect(mapX(wall.x), mapY(wall.y), Math.max(2, wall.width * scaleX), Math.max(2, wall.height * scaleY));
  });
  mapContext.fillStyle = "#3c4849";
  levelObstacles.forEach((obstacle) => {
    mapContext.fillRect(mapX(obstacle.x), mapY(obstacle.y), obstacle.width * scaleX, obstacle.height * scaleY);
  });

  if ((levelTwoMode || levelThreeMode || levelFourMode) && hazardState.phase !== "safe") {
    const zones = levelFourMode ? levelFourDarknessZones
      : levelThreeMode ? levelThreeHazards : levelTwoHazards;
    const zone = zones[hazardState.zoneIndex];
    const warning = hazardState.phase === "warning";
    mapContext.fillStyle = warning ? "#e5b64e66" : "#f04d436e";
    mapContext.strokeStyle = warning ? "#f2c56b" : "#ff5147";
    mapContext.lineWidth = 1.5;
    mapContext.setLineDash(warning ? [3, 2] : []);
    mapContext.fillRect(mapX(zone.x), mapY(zone.y), zone.width * scaleX, zone.height * scaleY);
    mapContext.strokeRect(mapX(zone.x), mapY(zone.y), zone.width * scaleX, zone.height * scaleY);
    mapContext.setLineDash([]);
  }

  levelGenerators.forEach((generator, index) => {
    const x = mapX(generator.x + generator.width / 2);
    const y = mapY(generator.y + generator.height / 2);
    mapContext.beginPath();
    mapContext.arc(x, y, 5, 0, Math.PI * 2);
    mapContext.fillStyle = generator.repaired ? "#75d89a" : "#e65c49";
    mapContext.fill();
    mapContext.strokeStyle = "#f3eee1";
    mapContext.lineWidth = 1;
    mapContext.stroke();
    mapContext.fillStyle = "#111619";
    mapContext.font = "700 6px Segoe UI, sans-serif";
    mapContext.textAlign = "center";
    mapContext.textBaseline = "middle";
    mapContext.fillText(String(index + 1), x, y);
  });

  levelEnemies.forEach((enemy) => {
    const x = mapX(enemy.x);
    const y = mapY(enemy.y);
    mapContext.beginPath();
    mapContext.moveTo(x, y - 4);
    mapContext.lineTo(x + 4, y);
    mapContext.lineTo(x, y + 4);
    mapContext.lineTo(x - 4, y);
    mapContext.closePath();
    mapContext.fillStyle = enemy.state === "hunt" ? "#ff5049" : enemy.state === "flee" ? "#e1b654" : "#a94740";
    mapContext.fill();
    mapContext.strokeStyle = "#1a1111";
    mapContext.lineWidth = 1;
    mapContext.stroke();
  });

  const playerX = mapX(player.x);
  const playerY = mapY(player.y);
  mapContext.beginPath();
  mapContext.arc(playerX, playerY, 3.5, 0, Math.PI * 2);
  mapContext.fillStyle = playerColor;
  mapContext.fill();
  mapContext.strokeStyle = "#f0eee7";
  mapContext.lineWidth = 1;
  mapContext.stroke();
}

function approach(current, target, amount) {
  if (current < target) return Math.min(current + amount, target);
  return Math.max(current - amount, target);
}

function collidesWithWorld(x, y, radius) {
  const collisionRadius = radius === undefined ? player.radius : radius;
  return solidObjects.some((object) => {
    const closestX = Math.max(object.x, Math.min(x, object.x + object.width));
    const closestY = Math.max(object.y, Math.min(y, object.y + object.height));
    const distanceX = x - closestX;
    const distanceY = y - closestY;
    return distanceX * distanceX + distanceY * distanceY < collisionRadius * collisionRadius;
  });
}

function collidesWithEnemies(x, y, radius) {
  return levelEnemies.some((enemy) => Math.hypot(x - enemy.x, y - enemy.y) < radius + enemy.radius);
}

function canEnemyMove(enemy, x, y) {
  if (x < ARENA_INSET + enemy.radius || x > WIDTH - ARENA_INSET - enemy.radius
    || y < ARENA_INSET + enemy.radius || y > HEIGHT - ARENA_INSET - enemy.radius) {
    return false;
  }
  if (collidesWithWorld(x, y, enemy.radius)) return false;
  if (Math.hypot(x - player.x, y - player.y) < enemy.radius + player.radius) return false;
  return !levelEnemies.some((other) => other !== enemy
    && Math.hypot(x - other.x, y - other.y) < enemy.radius + other.radius);
}

function hasLineOfSight(startX, startY, endX, endY) {
  const distance = Math.hypot(endX - startX, endY - startY);
  const steps = Math.ceil(distance / 8);
  for (let step = 1; step < steps; step += 1) {
    const progress = step / steps;
    if (collidesWithWorld(startX + (endX - startX) * progress, startY + (endY - startY) * progress, 2)) {
      return false;
    }
  }
  return true;
}

function isEnemyIlluminated(enemy) {
  const offsetX = enemy.x - player.x;
  const offsetY = enemy.y - player.y;
  if (Math.hypot(offsetX, offsetY) < 33) return true;

  const forward = offsetX * player.facingX + offsetY * player.facingY;
  const lateral = Math.abs(offsetX * player.facingY - offsetY * player.facingX);
  if (forward > -60 && forward < 225 && lateral < 48 + Math.max(0, forward) * 0.3) return true;

  return levelGenerators.some((generator) => generator.repaired
    && Math.hypot(enemy.x - (generator.x + generator.width / 2), enemy.y - (generator.y + generator.height / 2)) < 100);
}

function updateEnemies(delta) {
  levelEnemies.forEach((enemy) => {
    const distanceToPlayer = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    const illuminated = isEnemyIlluminated(enemy);
    const inDarkness = !illuminated;
    const detectionRadius = tutorialMode
      ? LEVEL_ONE_DETECTION_RADIUS
      : levelFiveMode ? LEVEL_FIVE_DETECTION_RADIUS
        : levelFourMode ? LEVEL_FOUR_DETECTION_RADIUS
          : levelThreeMode ? LEVEL_THREE_DETECTION_RADIUS
          : levelTwoMode ? LEVEL_TWO_DETECTION_RADIUS : ENEMY_DETECTION_RADIUS;
    const canSeePlayer = distanceToPlayer < detectionRadius
      && hasLineOfSight(enemy.x, enemy.y, player.x, player.y);
    if (levelTwoMode) {
      if (inDarkness && canSeePlayer) {
        enemy.lastSeenX = player.x;
        enemy.lastSeenY = player.y;
        enemy.chaseMemoryRemaining = LEVEL_TWO_LAST_SEEN_SECONDS;
      } else {
        enemy.chaseMemoryRemaining = Math.max(0, enemy.chaseMemoryRemaining - delta);
      }
    }

    let hasLastSeenTarget = levelTwoMode && inDarkness && enemy.chaseMemoryRemaining > 0;
    if (hasLastSeenTarget && Math.hypot(enemy.lastSeenX - enemy.x, enemy.lastSeenY - enemy.y) < 18) {
      enemy.chaseMemoryRemaining = 0;
      hasLastSeenTarget = false;
    }

    let targetX;
    let targetY;
    let speed;

    if (canSeePlayer && distanceToPlayer <= player.radius + enemy.radius + 8) {
      enemy.state = "hunt";
      targetX = player.x;
      targetY = player.y;
      speed = levelFiveMode ? LEVEL_FIVE_CHASE_SPEED
        : levelFourMode ? LEVEL_FOUR_CHASE_SPEED
          : levelThreeMode ? LEVEL_THREE_CHASE_SPEED
          : levelTwoMode ? LEVEL_TWO_CHASE_SPEED : 92;
    } else if (illuminated && distanceToPlayer < 165) {
      enemy.state = "flee";
      const directionX = (enemy.x - player.x) / (distanceToPlayer || 1);
      const directionY = (enemy.y - player.y) / (distanceToPlayer || 1);
      targetX = enemy.x + directionX * 100;
      targetY = enemy.y + directionY * 100;
      speed = tutorialMode ? 48
        : levelFiveMode ? 78
          : levelFourMode ? 72
            : levelThreeMode ? 68
              : levelTwoMode ? 64 : 72;
    } else if (inDarkness && canSeePlayer) {
      enemy.state = "hunt";
      targetX = player.x;
      targetY = player.y;
      if (levelTwoMode) {
        const predictedX = Math.max(ARENA_INSET + enemy.radius,
          Math.min(WIDTH - ARENA_INSET - enemy.radius, player.x + player.velocityX * LEVEL_TWO_PURSUIT_LEAD_SECONDS));
        const predictedY = Math.max(ARENA_INSET + enemy.radius,
          Math.min(HEIGHT - ARENA_INSET - enemy.radius, player.y + player.velocityY * LEVEL_TWO_PURSUIT_LEAD_SECONDS));
        if (hasLineOfSight(enemy.x, enemy.y, predictedX, predictedY)) {
          targetX = predictedX;
          targetY = predictedY;
        }
        speed = LEVEL_TWO_CHASE_SPEED;
      } else if (levelThreeMode) {
        speed = LEVEL_THREE_CHASE_SPEED;
      } else if (levelFourMode) {
        speed = LEVEL_FOUR_CHASE_SPEED;
      } else if (levelFiveMode) {
        const stage = levelGenerators.filter((item) => item.repaired).length;
        speed = LEVEL_FIVE_CHASE_SPEED + stage * 8;
      } else {
        speed = tutorialMode ? 56 : 92;
      }
    } else if (hasLastSeenTarget) {
      enemy.state = "hunt";
      targetX = enemy.lastSeenX;
      targetY = enemy.lastSeenY;
      speed = LEVEL_TWO_CHASE_SPEED * 0.88;
    } else {
      enemy.state = "patrol";
      const waypoint = enemy.route[enemy.waypointIndex];
      if (Math.hypot(waypoint.x - enemy.x, waypoint.y - enemy.y) < 12) {
        enemy.waypointIndex = (enemy.waypointIndex + 1) % enemy.route.length;
      }
      const nextWaypoint = enemy.route[enemy.waypointIndex];
      targetX = nextWaypoint.x;
      targetY = nextWaypoint.y;
      speed = tutorialMode
        ? (inDarkness ? 30 : 18)
        : levelFiveMode
          ? (() => {
            const stage = levelGenerators.filter((item) => item.repaired).length;
            const baseSpeed = LEVEL_FIVE_PATROL_SPEED + stage * 5;
            return inDarkness ? baseSpeed + 8 : baseSpeed;
          })()
        : levelFourMode
          ? (inDarkness ? LEVEL_FOUR_PATROL_SPEED + 8 : LEVEL_FOUR_PATROL_SPEED)
          : levelThreeMode
            ? (inDarkness ? LEVEL_THREE_PATROL_SPEED + 8 : LEVEL_THREE_PATROL_SPEED)
          : levelTwoMode
            ? (inDarkness ? LEVEL_TWO_PATROL_SPEED_DARK : LEVEL_TWO_PATROL_SPEED_LIT)
            : (inDarkness ? 42 : 24);
    }

    const directionX = targetX - enemy.x;
    const directionY = targetY - enemy.y;
    const directionLength = Math.hypot(directionX, directionY) || 1;
    if (directionLength > 1) {
      enemy.facingX = directionX / directionLength;
      enemy.facingY = directionY / directionLength;
    }

    const acceleration = enemy.state === "flee" ? 800 : enemy.state === "hunt" ? 420 : 220;
    enemy.velocityX = approach(enemy.velocityX, (directionX / directionLength) * speed, acceleration * delta);
    enemy.velocityY = approach(enemy.velocityY, (directionY / directionLength) * speed, acceleration * delta);

    const nextX = enemy.x + enemy.velocityX * delta;
    if (canEnemyMove(enemy, nextX, enemy.y)) {
      enemy.x = nextX;
    } else {
      enemy.velocityX = 0;
    }

    const nextY = enemy.y + enemy.velocityY * delta;
    if (canEnemyMove(enemy, enemy.x, nextY)) {
      enemy.y = nextY;
    } else {
      enemy.velocityY = 0;
    }

    if (Math.hypot(enemy.velocityX, enemy.velocityY) > 2) {
      enemy.walkPhase += delta * (enemy.state === "hunt" ? 12 : 7);
    }
  });
}

function updateThreatAlert() {
  const hunters = levelEnemies
    .filter((enemy) => enemy.state === "hunt")
    .map((enemy) => ({
      enemy,
      distance: Math.hypot(player.x - enemy.x, player.y - enemy.y),
    }))
    .sort((first, second) => first.distance - second.distance);
  const nearest = hunters[0];
  if (!nearest) {
    threatAlert.hidden = true;
    threatAlert.classList.remove("critical");
    threatMeterFill.style.width = "0";
    return;
  }

  if (threatAlert.hidden) playSoundEffect("threat");
  const offsetX = nearest.enemy.x - player.x;
  const offsetY = nearest.enemy.y - player.y;
  const detectionRadius = tutorialMode
    ? LEVEL_ONE_DETECTION_RADIUS
    : levelFiveMode ? LEVEL_FIVE_DETECTION_RADIUS
      : levelFourMode ? LEVEL_FOUR_DETECTION_RADIUS
        : levelThreeMode ? LEVEL_THREE_DETECTION_RADIUS
          : levelTwoMode ? LEVEL_TWO_DETECTION_RADIUS : ENEMY_DETECTION_RADIUS;
  const direction = Math.abs(offsetX) > Math.abs(offsetY)
    ? (offsetX < 0 ? "WEST" : "EAST")
    : (offsetY < 0 ? "NORTH" : "SOUTH");
  threatTitle.textContent = nearest.distance < 95
    ? "HOSTILE CLOSE"
    : nearest.distance < 160 ? "HOSTILE CLOSING" : "HOSTILE DETECTED";
  threatDirection.textContent = `APPROACHING FROM THE ${direction}`;
  threatMeterFill.style.width = `${Math.max(0, 100 - (nearest.distance / detectionRadius) * 100)}%`;
  const criticalDistance = tutorialMode ? 45
    : levelFiveMode ? 92
      : levelFourMode ? 88
      : levelTwoMode ? 80 : 110;
  threatAlert.classList.toggle("critical", nearest.distance < criticalDistance);
  threatAlert.hidden = false;
}

function updateLevelFourBlackouts() {
  if (!levelFourMode) return;
  const warningSeconds = 5;
  const activeSeconds = 4;
  const restSeconds = 3;
  const cycleDuration = warningSeconds + activeSeconds + restSeconds;
  const cycleTime = elapsed % cycleDuration;
  const zoneIndex = Math.floor(elapsed / cycleDuration) % levelFourDarknessZones.length;
  let phase;
  let remaining;

  if (cycleTime < warningSeconds) {
    phase = "warning";
    remaining = warningSeconds - cycleTime;
  } else if (cycleTime < warningSeconds + activeSeconds) {
    phase = "active";
    remaining = warningSeconds + activeSeconds - cycleTime;
  } else {
    phase = "safe";
    remaining = cycleDuration - cycleTime;
  }

  hazardState = { zoneIndex, phase, remaining };
  const zone = levelFourDarknessZones[zoneIndex];
  const seconds = Math.max(1, Math.ceil(remaining));
  hazardTitle.textContent = phase === "warning"
    ? "BLACKOUT WARNING"
    : phase === "active" ? "ZONE IN DARKNESS" : "BLACKOUT CLEAR";
  hazardDescription.textContent = phase === "warning"
    ? `${zone.name} begins in ${seconds}s. Leave the marked area.`
    : phase === "active"
      ? `${zone.name} is dark for ${seconds}s. Stay in your flashlight beam.`
      : `Blackout clear for ${seconds}s. Continue toward the next generator.`;
  hazardStatus.classList.toggle("warning", phase === "warning");
  hazardStatus.classList.toggle("active", phase === "active");
  hazardStatus.classList.toggle("clear", phase === "safe");
}

function updateLevelThreeHazards() {
  if (!levelThreeMode) return;
  const repairedCount = levelGenerators.filter((generator) => generator.repaired).length;

  if (repairedCount === 0) {
    hazardTitle.textContent = "MECHANIC INTRO";
    hazardDescription.textContent = "Generators are safe first. Restore Generator 01, then hazards activate.";
    hazardState = { zoneIndex: 0, phase: "idle", remaining: 0 };
    return;
  }

  const warningSeconds = 4;
  const activeSeconds = 3;
  const restSeconds = 3;
  const cycleDuration = warningSeconds + activeSeconds + restSeconds;
  const hazardElapsed = Math.max(0, elapsed - levelThreeHazardElapsed);
  const cycleTime = hazardElapsed % cycleDuration;
  const zoneIndex = Math.floor(hazardElapsed / cycleDuration) % levelThreeHazards.length;
  let phase;
  let remaining;

  if (cycleTime < warningSeconds) {
    phase = "warning";
    remaining = warningSeconds - cycleTime;
  } else if (cycleTime < warningSeconds + activeSeconds) {
    phase = "active";
    remaining = warningSeconds + activeSeconds - cycleTime;
  } else {
    phase = "safe";
    remaining = cycleDuration - cycleTime;
  }

  hazardState = { zoneIndex, phase, remaining };
  const zone = levelThreeHazards[zoneIndex];
  const seconds = Math.max(1, Math.ceil(remaining));
  hazardTitle.textContent = phase === "warning"
    ? "STEAM WARNING"
    : phase === "active" ? "INDUSTRIAL HAZARD" : "EQUIPMENT CLEAR";
  hazardDescription.textContent = phase === "warning"
    ? `${zone.name} activates in ${seconds}s. Leave the flashing zone.`
    : phase === "active"
      ? `${zone.name} is live for ${seconds}s. Move away now.`
      : `Hazard clear for ${seconds}s. Continue toward the next generator.`;
  hazardStatus.classList.toggle("warning", phase === "warning");
  hazardStatus.classList.toggle("active", phase === "active");
  hazardStatus.classList.toggle("clear", phase === "safe");

  if (phase === "active"
    && player.x >= zone.x && player.x <= zone.x + zone.width
    && player.y >= zone.y && player.y <= zone.y + zone.height) {
    applyPlayerDamage(LEVEL_THREE_HAZARD_DAMAGE);
  }
}

function updateLevelTwoHazards() {
  if (!levelTwoMode) {
    hazardStatus.hidden = true;
    return;
  }

  const cycleDuration = LEVEL_TWO_HAZARD_WARNING_SECONDS
    + LEVEL_TWO_HAZARD_ACTIVE_SECONDS
    + LEVEL_TWO_HAZARD_REST_SECONDS;
  const hazardElapsed = Math.max(0, elapsed);
  const cycleTime = hazardElapsed % cycleDuration;
  const cycleNumber = Math.floor(hazardElapsed / cycleDuration);
  const zoneIndex = cycleNumber % levelTwoHazards.length;
  let phase;
  let remaining;

  if (cycleTime < LEVEL_TWO_HAZARD_WARNING_SECONDS) {
    phase = "warning";
    remaining = LEVEL_TWO_HAZARD_WARNING_SECONDS - cycleTime;
  } else if (cycleTime < LEVEL_TWO_HAZARD_WARNING_SECONDS + LEVEL_TWO_HAZARD_ACTIVE_SECONDS) {
    phase = "active";
    remaining = LEVEL_TWO_HAZARD_WARNING_SECONDS + LEVEL_TWO_HAZARD_ACTIVE_SECONDS - cycleTime;
  } else {
    phase = "safe";
    remaining = cycleDuration - cycleTime;
  }

  const phaseChanged = phase !== hazardState.phase || zoneIndex !== hazardState.zoneIndex;
  hazardState = { zoneIndex, phase, remaining };
  if (phaseChanged && phase === "warning") playSoundEffect("hazard-warning");
  if (phaseChanged && phase === "active") playSoundEffect("hazard-active");
  const zone = levelTwoHazards[zoneIndex];
  const seconds = Math.max(1, Math.ceil(remaining));
  const title = phase === "warning"
    ? "HAZARD INCOMING"
    : phase === "active" ? "DANGER ACTIVE" : "HAZARDS CLEAR";
  const description = phase === "warning"
    ? `${zone.name} activates in ${seconds}s. Clear the flashing zone.`
    : phase === "active" ? `${zone.name} is live for ${seconds}s. Move out of the marked area.`
      : `${zone.name} is clear. Next zone changes in ${seconds}s.`;
  if (hazardTitle.textContent !== title) hazardTitle.textContent = title;
  if (hazardDescription.textContent !== description) hazardDescription.textContent = description;
  hazardStatus.classList.toggle("warning", phase === "warning");
  hazardStatus.classList.toggle("active", phase === "active");
  hazardStatus.classList.toggle("clear", phase === "safe");
  hazardStatus.hidden = false;

  if (phase === "active"
    && player.x >= zone.x && player.x <= zone.x + zone.width
    && player.y >= zone.y && player.y <= zone.y + zone.height) {
    applyPlayerDamage(LEVEL_TWO_HAZARD_DAMAGE);
  }
}

function updateHealthHud() {
  const health = Math.round(player.health);
  const healthLabel = `${health}%`;
  if (healthValue.textContent !== healthLabel) healthValue.textContent = healthLabel;
  if (healthFill.style.width !== healthLabel) healthFill.style.width = healthLabel;
  if (healthTrack.getAttribute("aria-valuenow") !== String(health)) {
    healthTrack.setAttribute("aria-valuenow", String(health));
  }
  healthHud.classList.toggle("warning", health <= 50 && health > 25);
  healthHud.classList.toggle("low", health <= 25);
  healthHud.classList.toggle("protected", player.invulnerabilityRemaining > 0);

  protectionStatus.hidden = player.invulnerabilityRemaining <= 0;
  if (!protectionStatus.hidden) {
    const protectionLabel = `DAMAGE BUFFER ${player.invulnerabilityRemaining.toFixed(1)}s`;
    if (protectionStatus.textContent !== protectionLabel) protectionStatus.textContent = protectionLabel;
  }
}

function addScore(points) {
  score += points;
  scoreCount.textContent = String(score);
}

function showLevelResult(victory) {
  levelComplete = victory;
  if (victory) {
    const completedLevel = levelFiveMode ? 5 : levelFourMode ? 4 : levelThreeMode ? 3 : levelTwoMode ? 2 : 1;
    if (completedLevel < 5) {
      unlockedLevel = Math.max(unlockedLevel, completedLevel + 1);
      try {
        localStorage.setItem("powerOutageUnlockedLevel", String(unlockedLevel));
      } catch (error) {
        console.warn("Unable to save unlocked levels.", error);
      }
    }
  }
  paused = false;
  pauseOverlay.hidden = true;
  running = false;
  setAmbientAudio(0.025);
  keys.clear();
  interactionPrompt.hidden = true;
  threatAlert.hidden = true;
  const levelNumber = levelFiveMode ? 5 : levelFourMode ? 4 : levelThreeMode ? 3 : levelTwoMode ? 2 : 1;
  overlayEyebrow.textContent = `LEVEL ${levelNumber} / ${victory ? "VICTORY" : "DEFEAT"}`;
  if (victory && levelFiveMode) {
    overlayEyebrow.textContent = "FINAL LEVEL / VICTORY";
    overlayTitle.textContent = "Congratulations!";
    overlayMessage.textContent = `You restored the Last Power Source and completed all 5 levels in ${formatTime(elapsed)}. Final score: ${score}. The grid is secure.`;
  } else {
    overlayTitle.textContent = victory ? `Level ${levelNumber} complete!` : `Level ${levelNumber} failed`;
    overlayMessage.textContent = victory
      ? `All ${levelGenerators.length} objectives restored in ${formatTime(elapsed)}. Final score: ${score}.`
      : `You survived ${formatTime(elapsed)} and completed ${levelGenerators.filter((generator) => generator.repaired).length} of ${levelGenerators.length} objectives. Final score: ${score}.`;
  }
  resultScore.textContent = String(score);
  const completedGenerators = levelGenerators.filter((generator) => generator.repaired).length;
  resultGenerators.textContent = `${completedGenerators} / ${levelGenerators.length}`;
  resultGeneratorsLabel.textContent = levelFiveMode ? "REPAIR STAGES" : "GENERATORS REPAIRED";
  levelResults.hidden = false;
  nextLevelButton.hidden = !victory || levelFiveMode
    || (!tutorialMode && !levelTwoMode && !levelThreeMode && !levelFourMode);
  nextLevelButton.textContent = levelFourMode ? "Next: Level 5"
    : levelThreeMode ? "Next: Level 4"
      : levelTwoMode ? "Next: Level 3"
        : "Next: Level 2";
  restartButton.textContent = "Retry";
  overlay.hidden = false;
}

function applyPlayerDamage(amount) {
  if (player.health <= 0 || player.invulnerabilityRemaining > 0) return;
  player.health = Math.max(0, player.health - amount);
  player.invulnerabilityRemaining = levelFiveMode
    ? 1.9
    : levelFourMode ? 1.9
    : levelThreeMode ? 1.7
      : levelTwoMode ? LEVEL_TWO_INVULNERABILITY_DURATION : INVULNERABILITY_DURATION;
  player.damageFlashRemaining = 0.28;
  updateLevelCards();
  updateHealthHud();
  playSoundEffect("damage");

  if (player.health === 0) {
    if (tutorialMode || levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode) {
      showLevelResult(false);
      return;
    }

    running = false;
    keys.clear();
    levelResults.hidden = true;
    nextLevelButton.hidden = true;
    overlayEyebrow.textContent = "Survivor down";
    overlayTitle.textContent = "Caught in the dark";
    overlayMessage.textContent = `You survived ${formatTime(elapsed)} and scored ${score}. The hostiles overwhelmed you; keep them out of your light and try again.`;
    restartButton.textContent = "Try again";
    threatAlert.hidden = true;
    interactionPrompt.hidden = true;
    overlay.hidden = false;
    setAmbientAudio(0.025);
  }
}

function handleEnemyContact() {
  const attacker = levelEnemies.find((enemy) => enemy.state === "hunt"
    && Math.hypot(player.x - enemy.x, player.y - enemy.y) <= player.radius + enemy.radius + 1.5);
  if (attacker) {
    applyPlayerDamage(levelFiveMode ? LEVEL_FIVE_ENEMY_DAMAGE
      : levelFourMode ? LEVEL_FOUR_ENEMY_DAMAGE
      : levelThreeMode ? LEVEL_THREE_ENEMY_DAMAGE
        : levelTwoMode ? LEVEL_TWO_ENEMY_DAMAGE : ENEMY_DAMAGE);
  }
}

function getNearbyGenerator() {
  let nearest = null;
  let nearestDistance = GENERATOR_INTERACTION_RADIUS;
  levelGenerators.forEach((generator) => {
    if (generator.repaired) return;
    const distance = Math.hypot(
      player.x - (generator.x + generator.width / 2),
      player.y - (generator.y + generator.height / 2),
    );
    if (distance <= nearestDistance && (nearest === null || distance < nearestDistance)) {
      nearest = generator;
      nearestDistance = distance;
    }
  });
  return nearest;
}

function setInteractionState(message, progress, state) {
  interactionPrompt.hidden = false;
  interactionMessage.textContent = message;
  interactionPercent.textContent = `${Math.floor(progress * 100)}%`;
  repairProgressFill.style.width = `${Math.floor(progress * 100)}%`;
  interactionPrompt.classList.toggle("repairing", state === "repairing");
  interactionPrompt.classList.toggle("complete", state === "complete");
  interactionPrompt.classList.toggle("interrupted", state === "interrupted");
}

function showInteractionNotice(message, duration, state, progress) {
  interactionNotice = message;
  interactionNoticeRemaining = duration;
  setInteractionState(message, progress, state);
}

function cancelGeneratorRepair() {
  if (!repairTarget) {
    repairPaused = false;
    return;
  }
  const wasRepairing = repairProgress > 0;
  repairTarget = null;
  repairProgress = 0;
  repairPaused = false;
  if (wasRepairing) {
    showInteractionNotice("REPAIR INTERRUPTED", 0.75, "interrupted", 0);
  }
}

function completeGeneratorRepair(generator) {
  generator.repaired = true;
  generator.pulse = 1.25;
  addScore(GENERATOR_REPAIR_SCORE);
  repairTarget = null;
  repairProgress = 0;
  repairPaused = false;
  playSoundEffect("repair-complete");
  updateGeneratorCount();
  if (levelFiveMode) {
    const repairedCount = levelGenerators.filter((item) => item.repaired).length;
    if (repairedCount === 1) {
      levelObjectiveTitle.textContent = "Stage 2: stabilize the core";
      levelObjectiveCopy.textContent = "Stage 1 is complete. Enemy patrols are speeding up. Hold E at the central main generator again to begin Stage 2.";
      objectiveHint.textContent = "Stage 2: defend the center and hold E.";
    } else if (repairedCount === 2) {
      levelObjectiveTitle.textContent = "Stage 3: final power lock";
      levelObjectiveCopy.textContent = "Stage 2 is complete. This is the highest enemy pressure. Hold E at the central generator for the final 3.6-second repair.";
      objectiveHint.textContent = "Final stage: stay mobile, then hold E until 100%.";
    }
  }

  const centerX = generator.x + generator.width / 2;
  const centerY = generator.y + generator.height / 2;
  for (let index = 0; index < 18; index += 1) {
    const angle = (Math.PI * 2 * index) / 18;
    const speed = 42 + (index % 4) * 17;
    repairParticles.push({
      x: centerX,
      y: centerY,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: 0.72,
      duration: 0.72,
      length: 3 + (index % 3),
      rotation: angle,
      color: index % 3 === 0 ? "#f5d477" : "#77d89a",
    });
  }

  showInteractionNotice(`GENERATOR ${generator.id} ONLINE / +${GENERATOR_REPAIR_SCORE} SCORE`, 1.8, "complete", 1);
}

function updateInteractionPrompt(delta) {
  if (interactionNoticeRemaining > 0) {
    if (interactionNotice === "REPAIR INTERRUPTED" && keys.has("e")) {
      interactionNoticeRemaining = 0;
      interactionNotice = "";
    } else {
      interactionNoticeRemaining = Math.max(0, interactionNoticeRemaining - delta);
      if (interactionNoticeRemaining > 0) {
        setInteractionState(interactionNotice, interactionNotice === "REPAIR INTERRUPTED" ? 0 : 1, interactionNotice === "REPAIR INTERRUPTED" ? "interrupted" : "complete");
        return;
      }
      interactionNotice = "";
    }
  }

  const nearby = running ? getNearbyGenerator() : null;
  if (repairTarget && repairPaused && !keys.has("e") && nearby === repairTarget) {
    setInteractionState(`HOLD E TO RESUME GENERATOR ${repairTarget.id}`, repairProgress, "repairing");
    return;
  }
  if (repairTarget && (repairTarget.repaired || !keys.has("e") || nearby !== repairTarget)) {
    if (keys.has("e") && nearby !== repairTarget) {
      cancelGeneratorRepair();
      return;
    }
    repairTarget = null;
    repairProgress = 0;
  }

  if (nearby && keys.has("e")) {
    if (repairTarget !== nearby) {
      repairTarget = nearby;
      repairProgress = 0;
      playSoundEffect("repair-start");
    }
    const repairDuration = levelFiveMode ? 3.6
      : levelFourMode ? 3.2
      : levelThreeMode ? 3.0
        : levelTwoMode ? LEVEL_TWO_REPAIR_DURATION : REPAIR_DURATION;
    repairProgress = Math.min(1, repairProgress + delta / repairDuration);
    setInteractionState(`REPAIRING GENERATOR ${nearby.id}`, repairProgress, "repairing");
    if (repairProgress >= 1) {
      completeGeneratorRepair(nearby);
    }
    return;
  }

  repairTarget = null;
  repairProgress = 0;
  if (nearby) {
    setInteractionState(`HOLD E TO REPAIR GENERATOR ${nearby.id}`, 0, "");
  } else {
    interactionPrompt.hidden = true;
    interactionPrompt.classList.remove("repairing", "complete", "interrupted");
  }
}

function updateRepairParticles(delta) {
  for (let index = repairParticles.length - 1; index >= 0; index -= 1) {
    const particle = repairParticles[index];
    particle.x += particle.velocityX * delta;
    particle.y += particle.velocityY * delta;
    particle.life -= delta;
    if (particle.life <= 0) repairParticles.splice(index, 1);
  }
}

function update(delta) {
  player.invulnerabilityRemaining = Math.max(0, player.invulnerabilityRemaining - delta);
  player.damageFlashRemaining = Math.max(0, player.damageFlashRemaining - delta);
  updateHealthHud();

  let horizontal = 0;
  let vertical = 0;
  if (keys.has("arrowleft") || keys.has("a")) horizontal -= 1;
  if (keys.has("arrowright") || keys.has("d")) horizontal += 1;
  if (keys.has("arrowup") || keys.has("w")) vertical -= 1;
  if (keys.has("arrowdown") || keys.has("s")) vertical += 1;

  const length = Math.hypot(horizontal, vertical) || 1;
  const hasInput = horizontal !== 0 || vertical !== 0;
  if (hasInput) {
    player.facingX = horizontal / length;
    player.facingY = vertical / length;
  }

  const targetVelocityX = (horizontal / length) * PLAYER_SPEED;
  const targetVelocityY = (vertical / length) * PLAYER_SPEED;
  const acceleration = hasInput ? PLAYER_ACCELERATION : PLAYER_FRICTION;
  player.velocityX = approach(player.velocityX, targetVelocityX, acceleration * delta);
  player.velocityY = approach(player.velocityY, targetVelocityY, acceleration * delta);

  const minX = ARENA_INSET + player.radius;
  const maxX = WIDTH - ARENA_INSET - player.radius;
  const minY = ARENA_INSET + player.radius;
  const maxY = HEIGHT - ARENA_INSET - player.radius;
  const moveAxis = (amount, axis, minimum, maximum) => {
    const steps = Math.max(1, Math.ceil(Math.abs(amount) / 8));
    const increment = amount / steps;
    for (let step = 0; step < steps; step += 1) {
      const current = axis === "x" ? player.x : player.y;
      const candidate = current + increment;
      const next = Math.max(minimum, Math.min(maximum, candidate));
      const x = axis === "x" ? next : player.x;
      const y = axis === "y" ? next : player.y;
      if (next !== candidate || collidesWithWorld(x, y)
        || collidesWithEnemies(x, y, player.radius)) {
        if (axis === "x") player.velocityX = 0;
        else player.velocityY = 0;
        break;
      }
      if (axis === "x") player.x = next;
      else player.y = next;
    }
  };
  moveAxis(player.velocityX * delta, "x", minX, maxX);
  moveAxis(player.velocityY * delta, "y", minY, maxY);

  updateEnemies(delta);
  updateThreatAlert();
  handleEnemyContact();
  if (player.health <= 0) return;

  if (Math.hypot(player.velocityX, player.velocityY) > 5) {
    player.walkTime += delta * 11;
  }

  if (gameMode === "survival") {
    batteries.forEach((battery) => {
      if (!battery.collected && Math.hypot(player.x - battery.x, player.y - battery.y) < player.radius + 15) {
        battery.collected = true;
        collected += 1;
        batteryCount.textContent = `${collected} / ${BATTERY_TOTAL}`;
      }
    });
  }

  levelGenerators.forEach((generator) => {
    generator.pulse = Math.max(0, generator.pulse - delta);
  });
  updateRepairParticles(delta);
  updateInteractionPrompt(delta);
  const previousSurvivalSeconds = Math.floor(elapsed);
  elapsed += delta;
  const survivedSeconds = Math.floor(elapsed) - previousSurvivalSeconds;
  if (survivedSeconds > 0) addScore(survivedSeconds * SURVIVAL_POINTS_PER_SECOND);
  timeCount.textContent = formatTime(elapsed);
  if (levelFiveMode) {
    hazardTitle.textContent = "MAIN CORE CHARGING";
    hazardDescription.textContent = "Hold E at the center. Enemy speed rises with each completed stage.";
  } else if (levelFourMode) updateLevelFourBlackouts();
  else if (levelThreeMode) updateLevelThreeHazards();
  else updateLevelTwoHazards();
  if (player.health <= 0) return;

  if ((tutorialMode || levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode) && levelGenerators.every((generator) => generator.repaired)) {
    if (levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode) addScore(SUCCESSFUL_SURVIVAL_BONUS);
    showLevelResult(true);
  } else if (gameMode === "survival" && collected === BATTERY_TOTAL) {
    addScore(SUCCESSFUL_SURVIVAL_BONUS);
    running = false;
    setAmbientAudio(0.025);
    levelResults.hidden = true;
    nextLevelButton.hidden = true;
    overlayEyebrow.textContent = "Grid restored";
    overlayTitle.textContent = "Power restored!";
    overlayMessage.textContent = `Grid restored after ${formatTime(elapsed)}. Survival bonus: +${SUCCESSFUL_SURVIVAL_BONUS}. Final score: ${score}.`;
    restartButton.textContent = "Play again";
    overlay.hidden = false;
  }
}

function formatTime(seconds) {
  const totalSeconds = Math.floor(seconds);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const remainder = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function frame(timestamp) {
  animationFrameId = 0;
  if (!running) return;
  const delta = Math.max(0, Math.min((timestamp - previousFrame) / 1000, 0.05));
  previousFrame = timestamp;
  update(delta);
  draw();
  if (running) animationFrameId = requestAnimationFrame(frame);
}

function pauseGame() {
  if (!running || paused || gameScreen.hidden) return;
  paused = true;
  running = false;
  keys.clear();
  repairPaused = Boolean(repairTarget);
  setAmbientAudio(0.015);
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = 0;
  pauseOverlay.hidden = false;
  resumeButton.focus();
}

function resumeGame() {
  if (!paused || gameScreen.hidden) return;
  paused = false;
  pauseOverlay.hidden = true;
  keys.clear();
  running = true;
  previousFrame = performance.now();
  initializeAudio();
  setAmbientAudio(0.12);
  animationFrameId = requestAnimationFrame(frame);
  pauseButton.focus();
}

function resetGame() {
  collected = 0;
  elapsed = 0;
  score = 0;
  levelComplete = false;
  levelThreeHazardElapsed = 0;
  paused = false;
  hazardState = { zoneIndex: 0, phase: "idle", remaining: 0 };
  hazardStatus.classList.remove("warning", "active", "clear");
  if (levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode) hazardStatus.classList.add("warning");
  player.x = tutorialMode ? 522
    : levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode ? 48
      : WIDTH / 2;
  player.y = tutorialMode ? 100
    : levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode ? 80
      : HEIGHT / 2;
  player.velocityX = 0;
  player.velocityY = 0;
  player.facingX = tutorialMode || levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode ? 1 : 0;
  player.facingY = tutorialMode || levelTwoMode || levelThreeMode || levelFourMode || levelFiveMode ? 0 : 1;
  player.walkTime = 0;
  player.health = MAX_HEALTH;
  player.invulnerabilityRemaining = 0;
  player.damageFlashRemaining = 0;
  batteries.forEach((battery) => { battery.collected = false; });
  generators.concat(levelTwoGenerators, levelThreeGenerators, levelFourGenerators, levelFiveGenerators).forEach((generator) => {
    generator.repaired = false;
    generator.pulse = 0;
  });
  enemies.concat(levelTwoEnemies, levelThreeEnemies, levelFourEnemies, levelFiveEnemies).forEach((enemy) => {
    enemy.x = enemy.spawnX;
    enemy.y = enemy.spawnY;
    enemy.velocityX = 0;
    enemy.velocityY = 0;
    enemy.facingX = 0;
    enemy.facingY = 1;
    enemy.walkPhase = 0;
    enemy.state = "patrol";
    enemy.waypointIndex = 0;
  });
  levelTwoEnemies.forEach((enemy) => {
    enemy.lastSeenX = enemy.spawnX;
    enemy.lastSeenY = enemy.spawnY;
    enemy.chaseMemoryRemaining = 0;
  });
  levelThreeEnemies.forEach((enemy) => {
    enemy.lastSeenX = enemy.spawnX;
    enemy.lastSeenY = enemy.spawnY;
    enemy.chaseMemoryRemaining = 0;
  });
  levelFourEnemies.forEach((enemy) => {
    enemy.lastSeenX = enemy.spawnX;
    enemy.lastSeenY = enemy.spawnY;
    enemy.chaseMemoryRemaining = 0;
  });
  levelFiveEnemies.forEach((enemy) => {
    enemy.lastSeenX = enemy.spawnX;
    enemy.lastSeenY = enemy.spawnY;
    enemy.chaseMemoryRemaining = 0;
  });
  repairParticles.length = 0;
  repairTarget = null;
  repairProgress = 0;
  repairPaused = false;
  interactionNotice = "";
  interactionNoticeRemaining = 0;
  batteryCount.textContent = `0 / ${BATTERY_TOTAL}`;
  scoreCount.textContent = "0";
  updateGeneratorCount();
  levelResults.hidden = true;
  nextLevelButton.hidden = true;
  repairProgressFill.style.width = "0%";
  threatAlert.hidden = true;
  healthHud.classList.remove("warning", "low", "protected");
  protectionStatus.hidden = true;
  updateHealthHud();
  timeCount.textContent = "00:00";
}

function startGame(mode) {
  const modeChanged = gameMode !== mode;
  configureLevel(mode);
  if (modeChanged || collected === BATTERY_TOTAL || player.health <= 0 || levelComplete) resetGame();
  paused = false;
  pauseOverlay.hidden = true;
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  document.body.classList.add("game-active");
  overlay.hidden = true;
  keys.clear();
  running = true;
  previousFrame = performance.now();
  initializeAudio();
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(frame);
}

function showMenuPanel(panel) {
  menuMain.hidden = panel !== menuMain;
  howPanel.hidden = panel !== howPanel;
  selectPanel.hidden = panel !== selectPanel;
  settingsPanel.hidden = panel !== settingsPanel;
  exitPanel.hidden = panel !== exitPanel;
  if (panel === selectPanel) updateLevelCards();
}

function updateLevelCards() {
  document.querySelectorAll("[data-level-card]").forEach((card) => {
    const level = Number(card.dataset.levelCard);
    const unlocked = level <= unlockedLevel;
    const status = card.querySelector("[data-level-status]");
    const startButton = card.querySelector("[data-level-mode]");
    card.classList.toggle("locked", !unlocked);
    status.classList.toggle("locked", !unlocked);
    status.textContent = unlocked ? "UNLOCKED" : "LOCKED";
    startButton.disabled = !unlocked;
  });
}

function returnToMenu() {
  running = false;
  paused = false;
  setAmbientAudio(0);
  keys.clear();
  repairTarget = null;
  repairProgress = 0;
  repairPaused = false;
  interactionNotice = "";
  interactionNoticeRemaining = 0;
  interactionPrompt.hidden = true;
  interactionPrompt.classList.remove("repairing", "complete", "interrupted");
  threatAlert.hidden = true;
  pauseOverlay.hidden = true;
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = 0;
  gameScreen.hidden = true;
  menuScreen.hidden = false;
  document.body.classList.remove("game-active");
  showMenuPanel(menuMain);
}

document.querySelector("#play-button").addEventListener("click", () => {
  const nextModes = ["tutorial", "level2", "level3", "level4", "level5"];
  startGame(nextModes[unlockedLevel - 1]);
});
document.querySelectorAll("[data-level-mode]").forEach((button) => {
  button.addEventListener("click", () => startGame(button.dataset.levelMode));
});
document.querySelector("#survival-button").addEventListener("click", () => startGame("survival"));
document.querySelector("#how-button").addEventListener("click", () => showMenuPanel(howPanel));
document.querySelector("#select-button").addEventListener("click", () => showMenuPanel(selectPanel));
document.querySelector("#settings-button").addEventListener("click", () => showMenuPanel(settingsPanel));
document.querySelector("#exit-button").addEventListener("click", () => showMenuPanel(exitPanel));
document.querySelectorAll("[data-menu-back]").forEach((button) => {
  button.addEventListener("click", () => showMenuPanel(menuMain));
});

const masterVolumeInput = document.querySelector("#master-volume");
const musicVolumeInput = document.querySelector("#music-volume");
const effectsVolumeInput = document.querySelector("#effects-volume");

function setVolumeFromSlider(input, output, setter) {
  input.addEventListener("input", () => {
    const value = Number(input.value) / 100;
    setter(value);
    output.textContent = `${input.value}%`;
    if (masterAudioGain && audioContext) {
      masterAudioGain.gain.setTargetAtTime(
        soundEnabled ? 0.42 * masterVolume : 0,
        audioContext.currentTime,
        0.03,
      );
    }
    setAmbientAudio(running && !paused ? 0.12 : 0);
  });
}

setVolumeFromSlider(masterVolumeInput, document.querySelector("#master-volume-output"), (value) => {
  masterVolume = value;
});
setVolumeFromSlider(musicVolumeInput, document.querySelector("#music-volume-output"), (value) => {
  musicVolume = value;
});
setVolumeFromSlider(effectsVolumeInput, document.querySelector("#effects-volume-output"), (value) => {
  effectsVolume = value;
});

document.querySelector("#settings-restart-button").addEventListener("click", () => {
  showMenuPanel(menuMain);
  startGame(gameMode);
});

document.querySelector("#exit-confirm-button").addEventListener("click", () => {
  try {
    window.close();
  } catch (error) {
    console.warn("The browser blocked closing the game tab.", error);
  }
  document.querySelector("#exit-title").textContent = "Close this browser tab";
  document.querySelector("#exit-panel .subpanel-description").textContent =
    "Browser security may keep this tab open. Close it using your browser controls.";
});

document.querySelectorAll("[data-survivor]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-survivor]").forEach((option) => {
      const selected = option === button;
      option.classList.toggle("selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    });
    const name = button.dataset.survivor;
    playerColor = button.dataset.color;
    selectedSurvivorLabel.textContent = name;
    survivorAvatar.textContent = button.dataset.initial;
    survivorAvatar.style.borderColor = playerColor;
    survivorAvatar.style.color = playerColor;
    survivorAvatar.style.background = `radial-gradient(circle at 35% 25%, ${playerColor}4a, #10161a 72%)`;
  });
});

document.querySelector("#restart-button").addEventListener("click", () => {
  startGame(gameMode);
});
nextLevelButton.addEventListener("click", () => startGame(
  tutorialMode ? "level2"
    : levelTwoMode ? "level3"
      : levelThreeMode ? "level4"
        : levelFourMode ? "level5" : gameMode,
));
pauseButton.addEventListener("click", pauseGame);
resumeButton.addEventListener("click", resumeGame);
document.querySelector("#menu-button").addEventListener("click", returnToMenu);
document.querySelector("#pause-menu-button").addEventListener("click", returnToMenu);
document.querySelector("#overlay-menu-button").addEventListener("click", returnToMenu);
soundButton.addEventListener("click", toggleSound);

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (event.repeat && (key === "p" || key === "escape")) return;

  if (event.key === "Escape") {
    if (!menuScreen.hidden) {
      showMenuPanel(menuMain);
    } else if (paused) {
      resumeGame();
    } else if (running) {
      pauseGame();
    } else {
      returnToMenu();
    }
    return;
  }

  if (gameScreen.hidden) return;
  if (key === "p") {
    event.preventDefault();
    if (paused) resumeGame();
    else pauseGame();
    return;
  }
  if (paused || !running) return;

  if (key === "e") {
    event.preventDefault();
    repairPaused = false;
    keys.add(key);
    return;
  }
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d", " "].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
});

document.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  keys.delete(key);
  if (key === "e" && !paused) cancelGeneratorRepair();
});
window.addEventListener("blur", () => {
  if (running) {
    pauseGame();
  } else {
    keys.clear();
    if (!paused) cancelGeneratorRepair();
  }
});

updateHealthHud();
draw();
