const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

const clueCountEl = document.getElementById("clue-count");
const clueTotalEl = document.getElementById("clue-total");
clueTotalEl.textContent = CLUES.length;

const WORLD_WIDTH = WORLD_MAP[0].length * TILE_SIZE;
const WORLD_HEIGHT = WORLD_MAP.length * TILE_SIZE;

const player = {
  x: 2 * TILE_SIZE + 2,
  y: 1 * TILE_SIZE + 2,
  size: 12,
  speed: 65,
  color: "#f2f2f2"
};

const npc = {
  x: 8 * TILE_SIZE,
  y: 5 * TILE_SIZE,
  size: 12,
  speed: 42,
  path: [],
  targetTile: null,
  color: "#9e9e9e"
};

const camera = { x: 0, y: 0 };

const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
});
window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener("mousedown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const clickX = (e.clientX - rect.left) * scaleX + camera.x;
  const clickY = (e.clientY - rect.top) * scaleY + camera.y;

  const goalTile = {
    x: Math.floor(clickX / TILE_SIZE),
    y: Math.floor(clickY / TILE_SIZE)
  };

  if (!isTileWalkable(goalTile.x, goalTile.y)) return;

  const startTile = {
    x: Math.floor((npc.x + npc.size / 2) / TILE_SIZE),
    y: Math.floor((npc.y + npc.size / 2) / TILE_SIZE)
  };

  const path = findPath(WORLD_MAP, startTile, goalTile);
  if (path.length > 0) {
    npc.path = path.slice(1);
    npc.targetTile = goalTile;
  }
});

function canMoveTo(nx, ny, size) {
  const left = Math.floor(nx / TILE_SIZE);
  const right = Math.floor((nx + size - 1) / TILE_SIZE);
  const top = Math.floor(ny / TILE_SIZE);
  const bottom = Math.floor((ny + size - 1) / TILE_SIZE);

  return (
    isTileWalkable(left, top) &&
    isTileWalkable(right, top) &&
    isTileWalkable(left, bottom) &&
    isTileWalkable(right, bottom)
  );
}

function updatePlayer(dt) {
  let dx = 0;
  let dy = 0;

  if (keys["w"] || keys["arrowup"]) dy -= 1;
  if (keys["s"] || keys["arrowdown"]) dy += 1;
  if (keys["a"] || keys["arrowleft"]) dx -= 1;
  if (keys["d"] || keys["arrowright"]) dx += 1;

  if (dx !== 0 && dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
  }

  const nextX = player.x + dx * player.speed * dt;
  const nextY = player.y + dy * player.speed * dt;

  if (canMoveTo(nextX, player.y, player.size)) player.x = nextX;
  if (canMoveTo(player.x, nextY, player.size)) player.y = nextY;

  const pCenterX = player.x + player.size / 2;
  const pCenterY = player.y + player.size / 2;
  let foundCount = 0;

  for (const clue of CLUES) {
    if (!clue.found) {
      const cx = clue.x * TILE_SIZE + TILE_SIZE / 2;
      const cy = clue.y * TILE_SIZE + TILE_SIZE / 2;
      if (Math.hypot(pCenterX - cx, pCenterY - cy) < 12) {
        clue.found = true;
      }
    }
    if (clue.found) foundCount++;
  }

  clueCountEl.textContent = foundCount;
}

function updateNPC(dt) {
  if (npc.path.length === 0) return;

  const nextStep = npc.path[0];
  const targetX = nextStep.x * TILE_SIZE + (TILE_SIZE - npc.size) / 2;
  const targetY = nextStep.y * TILE_SIZE + (TILE_SIZE - npc.size) / 2;

  const dx = targetX - npc.x;
  const dy = targetY - npc.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 1.5) {
    npc.x = targetX;
    npc.y = targetY;
    npc.path.shift();
    if (npc.path.length === 0) npc.targetTile = null;
  } else {
    npc.x += (dx / dist) * npc.speed * dt;
    npc.y += (dy / dist) * npc.speed * dt;
  }
}

function updateCamera() {
  camera.x = Math.floor(player.x + player.size / 2 - canvas.width / 2);
  camera.y = Math.floor(player.y + player.size / 2 - canvas.height / 2);

  camera.x = Math.max(0, Math.min(camera.x, WORLD_WIDTH - canvas.width));
  camera.y = Math.max(0, Math.min(camera.y, WORLD_HEIGHT - canvas.height));
}

function draw() {
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  for (let y = 0; y < WORLD_MAP.length; y++) {
    for (let x = 0; x < WORLD_MAP[y].length; x++) {
      const tile = WORLD_MAP[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      if (tile === 0) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#242424" : "#212121";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      } else if (tile === 1) {
        ctx.fillStyle = "#4d4d4d";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "#363636";
        ctx.fillRect(px, py + TILE_SIZE - 3, TILE_SIZE, 3);
      } else {
        ctx.fillStyle = "#141414";
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  if (npc.path.length > 0) {
    ctx.fillStyle = "rgba(220, 220, 220, 0.25)";
    for (const step of npc.path) {
      ctx.fillRect(
        step.x * TILE_SIZE + 6,
        step.y * TILE_SIZE + 6,
        4,
        4
      );
    }
  }

  for (const clue of CLUES) {
    if (clue.found) continue;
    const px = clue.x * TILE_SIZE + 4;
    const py = clue.y * TILE_SIZE + 4;

    ctx.fillStyle = clue.color;
    ctx.fillRect(px, py, 8, 8);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(px + 1, py + 1, 2, 2);
  }

  ctx.fillStyle = "#111111";
  ctx.fillRect(Math.round(npc.x) - 1, Math.round(npc.y) - 1, npc.size + 2, npc.size + 2);
  ctx.fillStyle = npc.color;
  ctx.fillRect(Math.round(npc.x), Math.round(npc.y), npc.size, npc.size);
  ctx.fillStyle = "#111111";
  ctx.fillRect(Math.round(npc.x) + 3, Math.round(npc.y) + 4, 2, 2);
  ctx.fillRect(Math.round(npc.x) + 7, Math.round(npc.y) + 4, 2, 2);

  ctx.fillStyle = "#000000";
  ctx.fillRect(Math.round(player.x) - 1, Math.round(player.y) - 1, player.size + 2, player.size + 2);
  ctx.fillStyle = player.color;
  ctx.fillRect(Math.round(player.x), Math.round(player.y), player.size, player.size);
  ctx.fillStyle = "#000000";
  ctx.fillRect(Math.round(player.x) + 3, Math.round(player.y) + 4, 2, 2);
  ctx.fillRect(Math.round(player.x) + 7, Math.round(player.y) + 4, 2, 2);

  ctx.restore();
}

let lastTime = 0;
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  updatePlayer(dt);
  updateNPC(dt);
  updateCamera();
  draw();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
