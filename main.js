(() => {
const { COLS, PLANT_COSTS, ROWS, TOTAL_ZOMBIES, Game } = globalThis.PvZ;

const WIDTH = 900;
const HEIGHT = 540;
const GRID_X = 45;
const GRID_Y = 80;
const CELL_W = 90;
const CELL_H = 70;
const TOOLBAR_Y = 440;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const game = new Game();
let selected = "sunflower";
let scene = "menu";

const sunflowerRect = { x: 45, y: 455, w: 260, h: 60 };
const peashooterRect = { x: 320, y: 455, w: 280, h: 60 };
const restartRect = { x: 740, y: 15, w: 130, h: 40 };
const playRect = { x: 300, y: 240, w: 300, h: 70 };
const helpRect = { x: 300, y: 330, w: 300, h: 60 };
const backRect = { x: 300, y: 420, w: 300, h: 60 };

function inside(point, rect) {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.w &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.h
  );
}

function drawText(text, x, y, size = 28, color = "#ffffff") {
  ctx.font = `${size}px sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = "start";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawButton(rect, text, active) {
  ctx.fillStyle = active ? "#466ebe" : "#464646";
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  ctx.strokeStyle = "#d2d2d2";
  ctx.lineWidth = 2;
  ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
  ctx.fillStyle = "#ffffff";
  ctx.font = "28px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.textAlign = "start";
}

function drawSunflower(x, y) {
  ctx.fillStyle = "#327832";
  ctx.fillRect(x - 4, y, 8, 25);
  for (let angle = 0; angle < 360; angle += 45) {
    const radians = (angle * Math.PI) / 180;
    const petalX = x + Math.round(18 * Math.cos(radians));
    const petalY = y - 5 + Math.round(18 * Math.sin(radians));
    ctx.fillStyle = "#fad23c";
    ctx.beginPath();
    ctx.arc(petalX, petalY, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#784b1e";
  ctx.beginPath();
  ctx.arc(x, y - 5, 10, 0, Math.PI * 2);
  ctx.fill();
}

function drawPeashooter(x, y) {
  ctx.fillStyle = "#28823c";
  ctx.fillRect(x - 25, y - 15, 45, 35);
  ctx.fillRect(x + 10, y - 8, 25, 12);
  ctx.fillStyle = "#145028";
  ctx.beginPath();
  ctx.arc(x - 10, y + 2, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawZombie(x, y) {
  ctx.fillStyle = "#5aa050";
  ctx.fillRect(x - 25, y - 25, 50, 50);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(x - 10, y - 8, 6, 0, Math.PI * 2);
  ctx.arc(x + 10, y - 8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#141414";
  ctx.beginPath();
  ctx.arc(x - 10, y - 8, 2, 0, Math.PI * 2);
  ctx.arc(x + 10, y - 8, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#1e501e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 15);
  ctx.lineTo(x + 15, y + 15);
  ctx.stroke();
}

function drawMenu() {
  ctx.fillStyle = "#141923";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#ffffff";
  ctx.font = "72px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("My PvZ", WIDTH / 2, 140);
  ctx.font = "28px sans-serif";
  ctx.fillStyle = "#cccccc";
  ctx.fillText("Растения против зомби", WIDTH / 2, 200);
  drawButton(playRect, "ИГРАТЬ", true);
  drawButton(helpRect, "КАК ИГРАТЬ", false);
  ctx.textAlign = "start";
}

function drawHelp() {
  ctx.fillStyle = "#141923";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#ffffff";
  ctx.font = "48px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Как играть", WIDTH / 2, 100);
  ctx.font = "26px sans-serif";
  const lines = [
    "Выбери растение внизу экрана.",
    "Нажми на свободную клетку, чтобы посадить.",
    "Подсолнухи дают солнце, горошины стреляют.",
    "Защити 3 жизни и отбей все 8 зомби.",
  ];
  lines.forEach((line, index) => {
    ctx.fillText(line, WIDTH / 2, 170 + index * 45);
  });
  drawButton(backRect, "НАЗАД", false);
  ctx.textAlign = "start";
}

function drawGame() {
  ctx.fillStyle = "#141923";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "#192337";
  ctx.fillRect(0, 0, WIDTH, 70);
  drawText(`СОЛНЦЕ: ${game.sun}`, 20, 35);
  drawText(`ЖИЗНИ: ${game.lives}`, 240, 35);
  const remaining = TOTAL_ZOMBIES - game.zombiesSpawned + game.zombies.length;
  drawText(`ЗОМБИ: ${remaining}`, 480, 35);

  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      ctx.fillStyle = (row + col) % 2 === 0 ? "#4caf50" : "#43a047";
      ctx.fillRect(
        GRID_X + col * CELL_W,
        GRID_Y + row * CELL_H,
        CELL_W,
        CELL_H,
      );
      ctx.strokeStyle = "#388e3c";
      ctx.lineWidth = 1;
      ctx.strokeRect(
        GRID_X + col * CELL_W,
        GRID_Y + row * CELL_H,
        CELL_W,
        CELL_H,
      );
    }
  }

  for (const plant of game.plants) {
    const x = GRID_X + plant.col * CELL_W + CELL_W / 2;
    const y = GRID_Y + plant.row * CELL_H + CELL_H / 2;
    if (plant.kind === "sunflower") {
      drawSunflower(x, y);
    } else {
      drawPeashooter(x, y);
    }
  }
  for (const zombie of game.zombies) {
    const x = Math.round(GRID_X + zombie.x * CELL_W);
    const y = GRID_Y + zombie.row * CELL_H + CELL_H / 2;
    drawZombie(x, y);
  }
  for (const projectile of game.projectiles) {
    const x = Math.round(GRID_X + projectile.x * CELL_W);
    const y = GRID_Y + projectile.row * CELL_H + CELL_H / 2;
    ctx.fillStyle = "#fad23c";
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#2d2d2d";
  ctx.fillRect(0, TOOLBAR_Y, WIDTH, HEIGHT - TOOLBAR_Y);
  drawButton(
    sunflowerRect,
    `СОЛНУХ ${PLANT_COSTS.sunflower}`,
    selected === "sunflower",
  );
  drawButton(
    peashooterRect,
    `ГОРОШИНА ${PLANT_COSTS.peashooter}`,
    selected === "peashooter",
  );
  drawButton(restartRect, "ЗАНОВО", false);

  if (game.state !== "playing") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(GRID_X, GRID_Y, COLS * CELL_W, ROWS * CELL_H);
    const title = game.state === "won" ? "ПОБЕДА!" : "ИГРА ОКОНЧЕНА";
    ctx.fillStyle = "#ffffff";
    ctx.font = "64px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, WIDTH / 2, HEIGHT / 2 - 30);
    ctx.font = "28px sans-serif";
    ctx.fillText("Нажми «Заново»", WIDTH / 2, HEIGHT / 2 + 30);
    ctx.textAlign = "start";
  }
}

function pointFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (WIDTH / rect.width),
    y: (event.clientY - rect.top) * (HEIGHT / rect.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  const point = pointFromEvent(event);
  if (scene === "menu") {
    if (inside(point, playRect)) {
      game.reset();
      scene = "game";
    } else if (inside(point, helpRect)) {
      scene = "help";
    }
    return;
  }
  if (scene === "help") {
    if (inside(point, backRect)) {
      scene = "menu";
    }
    return;
  }
  if (inside(point, restartRect)) {
    game.reset();
    return;
  }
  if (inside(point, sunflowerRect)) {
    selected = "sunflower";
    return;
  }
  if (inside(point, peashooterRect)) {
    selected = "peashooter";
    return;
  }
  if (
    point.x >= GRID_X &&
    point.x < GRID_X + COLS * CELL_W &&
    point.y >= GRID_Y &&
    point.y < GRID_Y + ROWS * CELL_H
  ) {
    const col = Math.floor((point.x - GRID_X) / CELL_W);
    const row = Math.floor((point.y - GRID_Y) / CELL_H);
    game.plant(selected, col, row);
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "1") {
    selected = "sunflower";
  } else if (event.key === "2") {
    selected = "peashooter";
  } else if (event.key === "r" || event.key === "R") {
    game.reset();
  }
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  if (scene === "game") {
    game.update(dt);
    drawGame();
  } else if (scene === "help") {
    drawHelp();
  } else {
    drawMenu();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
