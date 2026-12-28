const TILE_SIZE = 16;
const WORLD_SEED = 42069;

function coordHash(x, y, salt = 0) {
  let n =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(WORLD_SEED + salt, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

// 0 = Straße/Boden, 1 = Wand, 2 = Dach/Tiefe
function getTile(tx, ty) {
  // Fester Spawn-Bereich rund um (0, 0)
  if (tx >= -3 && tx <= 5 && ty >= -3 && ty <= 5) {
    if ((tx === -2 || tx === 4) && (ty === -2 || ty === 4)) {
      return 1;
    }
    return 0;
  }

  // Unendliche Stadt-Blocks
  const blockSize = 6;
  const modX = ((tx % blockSize) + blockSize) % blockSize;
  const modY = ((ty % blockSize) + blockSize) % blockSize;

  if (modX === 0 || modX === 1 || modY === 0 || modY === 1) {
    return 0;
  }

  const blockX = Math.floor(tx / blockSize);
  const blockY = Math.floor(ty / blockSize);
  const blockRand = coordHash(blockX, blockY, 1);

  if (blockRand < 0.3) {
    return 0;
  }

  if (modX === 3 && modY === 3) {
    return 2;
  }
  return 1;
}

function isTileWalkable(tx, ty) {
  return getTile(tx, ty) === 0;
}

const CLUES = [
  { x: 3, y: 0, name: "Notiz am Boden", found: false },
  { x: -2, y: 2, name: "Zerbrochenes Siegel", found: false },
  { x: 1, y: -2, name: "Altes Symbol", found: false }
];
