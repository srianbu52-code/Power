"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const menuScreen = document.querySelector("#menu-screen");
const gameScreen = document.querySelector("#game-screen");
const menuMain = document.querySelector("#menu-main");
const howPanel = document.querySelector("#how-panel");
const selectPanel = document.querySelector("#select-panel");
const overlay = document.querySelector("#game-overlay");
const overlayMessage = document.querySelector("#overlay-message");
const batteryCount = document.querySelector("#battery-count");
const timeCount = document.querySelector("#time-count");
const selectedSurvivorLabel = document.querySelector("#selected-survivor-label");
const survivorAvatar = document.querySelector("#survivor-avatar");

if (!context) {
  throw new Error("This browser does not support the HTML5 Canvas 2D context.");
}

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const BATTERY_TOTAL = 5;
const PLAYER_SPEED = 230;
const PLAYER_ACCELERATION = 900;
const PLAYER_FRICTION = 1200;
const ARENA_INSET = 8;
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
};
const batteries = [
  { x: 120, y: 120, collected: false },
  { x: 830, y: 125, collected: false },
  { x: 170, y: 420, collected: false },
  { x: 780, y: 410, collected: false },
  { x: 480, y: 100, collected: false },
];

let collected = 0;
let elapsed = 0;
let running = false;
let previousFrame = 0;
let animationFrameId = 0;
let playerColor = "#f2bd5b";

function drawRoom() {
  context.fillStyle = "#151d2b";
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.strokeStyle = "#202c3e";
  context.lineWidth = 2;
  for (let x = 0; x < WIDTH; x += 48) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, HEIGHT);
    context.stroke();
  }
  for (let y = 0; y < HEIGHT; y += 48) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(WIDTH, y);
    context.stroke();
  }

  context.strokeStyle = "#60708a";
  context.lineWidth = 8;
  context.strokeRect(4, 4, WIDTH - 8, HEIGHT - 8);

  context.fillStyle = "#29364a";
  context.fillRect(290, 205, 110, 30);
  context.fillRect(610, 300, 30, 110);
  context.fillRect(440, 400, 90, 24);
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

function draw() {
  drawRoom();
  batteries.filter((battery) => !battery.collected).forEach(drawBattery);
  drawPlayer();
}

function approach(current, target, amount) {
  if (current < target) return Math.min(current + amount, target);
  return Math.max(current - amount, target);
}

function update(delta) {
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

  const nextX = player.x + player.velocityX * delta;
  const nextY = player.y + player.velocityY * delta;
  const minX = ARENA_INSET + player.radius;
  const maxX = WIDTH - ARENA_INSET - player.radius;
  const minY = ARENA_INSET + player.radius;
  const maxY = HEIGHT - ARENA_INSET - player.radius;
  player.x = Math.max(minX, Math.min(maxX, nextX));
  player.y = Math.max(minY, Math.min(maxY, nextY));
  if (player.x !== nextX) player.velocityX = 0;
  if (player.y !== nextY) player.velocityY = 0;

  if (Math.hypot(player.velocityX, player.velocityY) > 5) {
    player.walkTime += delta * 11;
  }

  batteries.forEach((battery) => {
    if (!battery.collected && Math.hypot(player.x - battery.x, player.y - battery.y) < player.radius + 15) {
      battery.collected = true;
      collected += 1;
      batteryCount.textContent = `${collected} / ${BATTERY_TOTAL}`;
    }
  });

  elapsed += delta;
  timeCount.textContent = formatTime(elapsed);

  if (collected === BATTERY_TOTAL) {
    running = false;
    overlayMessage.textContent = `You found every battery in ${formatTime(elapsed)}.`;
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
  const delta = Math.min((timestamp - previousFrame) / 1000, 0.05);
  previousFrame = timestamp;
  update(delta);
  draw();
  if (running) animationFrameId = requestAnimationFrame(frame);
}

function resetGame() {
  collected = 0;
  elapsed = 0;
  player.x = WIDTH / 2;
  player.y = HEIGHT / 2;
  player.velocityX = 0;
  player.velocityY = 0;
  player.facingX = 0;
  player.facingY = 1;
  player.walkTime = 0;
  batteries.forEach((battery) => { battery.collected = false; });
  batteryCount.textContent = `0 / ${BATTERY_TOTAL}`;
  timeCount.textContent = "00:00";
}

function startGame() {
  if (collected === BATTERY_TOTAL) resetGame();
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  overlay.hidden = true;
  keys.clear();
  running = true;
  previousFrame = performance.now();
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(frame);
}

function showMenuPanel(panel) {
  menuMain.hidden = panel !== menuMain;
  howPanel.hidden = panel !== howPanel;
  selectPanel.hidden = panel !== selectPanel;
}

function returnToMenu() {
  running = false;
  keys.clear();
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = 0;
  gameScreen.hidden = true;
  menuScreen.hidden = false;
  showMenuPanel(menuMain);
}

document.querySelector("#play-button").addEventListener("click", startGame);
document.querySelector("#how-button").addEventListener("click", () => showMenuPanel(howPanel));
document.querySelector("#select-button").addEventListener("click", () => showMenuPanel(selectPanel));
document.querySelectorAll("[data-menu-back]").forEach((button) => {
  button.addEventListener("click", () => showMenuPanel(menuMain));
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

document.querySelector("#restart-button").addEventListener("click", startGame);
document.querySelector("#menu-button").addEventListener("click", returnToMenu);
document.querySelector("#overlay-menu-button").addEventListener("click", returnToMenu);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (!menuScreen.hidden) {
      showMenuPanel(menuMain);
    } else {
      returnToMenu();
    }
    return;
  }

  if (gameScreen.hidden) return;
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
});

document.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

draw();
