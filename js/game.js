"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const overlay = document.querySelector("#game-overlay");
const overlayTitle = document.querySelector("#overlay-title");
const overlayMessage = document.querySelector("#overlay-message");
const startButton = document.querySelector("#start-button");
const batteryCount = document.querySelector("#battery-count");
const timeCount = document.querySelector("#time-count");

if (!context) {
  throw new Error("This browser does not support the HTML5 Canvas 2D context.");
}

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const BATTERY_TOTAL = 5;
const PLAYER_SPEED = 230;
const keys = new Set();
const player = { x: WIDTH / 2, y: HEIGHT / 2, radius: 13 };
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
  light.addColorStop(0, "rgba(255, 227, 157, 0.32)");
  light.addColorStop(1, "rgba(255, 227, 157, 0)");
  context.fillStyle = light;
  context.fillRect(player.x - 180, player.y - 180, 360, 360);

  context.beginPath();
  context.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  context.fillStyle = "#f3c969";
  context.shadowColor = "#f3c969";
  context.shadowBlur = 16;
  context.fill();
  context.shadowBlur = 0;
}

function draw() {
  drawRoom();
  batteries.filter((battery) => !battery.collected).forEach(drawBattery);
  drawPlayer();
}

function update(delta) {
  let horizontal = 0;
  let vertical = 0;
  if (keys.has("arrowleft") || keys.has("a")) horizontal -= 1;
  if (keys.has("arrowright") || keys.has("d")) horizontal += 1;
  if (keys.has("arrowup") || keys.has("w")) vertical -= 1;
  if (keys.has("arrowdown") || keys.has("s")) vertical += 1;

  const length = Math.hypot(horizontal, vertical) || 1;
  player.x = Math.max(player.radius + 8, Math.min(WIDTH - player.radius - 8, player.x + (horizontal / length) * PLAYER_SPEED * delta));
  player.y = Math.max(player.radius + 8, Math.min(HEIGHT - player.radius - 8, player.y + (vertical / length) * PLAYER_SPEED * delta));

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
    overlayTitle.textContent = "Power restored!";
    overlayMessage.textContent = `You found every battery in ${formatTime(elapsed)}.`;
    startButton.textContent = "Play again";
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
  if (!running) return;
  const delta = Math.min((timestamp - previousFrame) / 1000, 0.05);
  previousFrame = timestamp;
  update(delta);
  draw();
  if (running) requestAnimationFrame(frame);
}

function startGame() {
  if (!running && collected === BATTERY_TOTAL) {
    collected = 0;
    elapsed = 0;
    player.x = WIDTH / 2;
    player.y = HEIGHT / 2;
    batteries.forEach((battery) => { battery.collected = false; });
    batteryCount.textContent = `0 / ${BATTERY_TOTAL}`;
    timeCount.textContent = "00:00";
    overlayTitle.textContent = "Find the backup batteries";
    overlayMessage.textContent = "Move with WASD or the arrow keys. Collect all five batteries to restore power.";
  }

  overlay.hidden = true;
  running = true;
  previousFrame = performance.now();
  requestAnimationFrame(frame);
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
});

document.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());
startButton.addEventListener("click", startGame);

draw();
