const TILE_SIZE = 16;

// Seed für die Welt – wenn du die Zahl änderst, entsteht eine komplett neue Stadt
const WORLD_SEED = 42069;

// Schneller, deterministischer Pseudo-Zufallsgenerator für Koordinaten (x, y)
function coordHash(x, y, salt = 0) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(WORLD_SEED + salt, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295; // Wert zwischen 0 und 1
}

// 0 = Straße/Boden, 1 = Gebäude-Wand, 2 = Tiefes Dach/Schatten
function getTile(tx, ty) {
  // 1. Fester Spawn-Bereich (immer identisch!)
  // Eine kleine offene Plaza um (0, 0) bis (8, 8)
  if (tx >= -3 && tx <= 5 && ty >= -3 && ty <= 5) {
    // Dekorative kleine Säulen an den Ecken der Spawn-Plaza
    if ((tx === -2 || tx === 4) && (ty === -2 || ty === 4)) {
      return 1;
    }
    return 0;
  }

  // 2. Stadt-Blöcke in der unendlichen Welt (6x6 Raster mit 2 Kacheln breiten Straßen)
  const blockSize = 6;
  const modX = ((tx % blockSize) + blockSize) % blockSize;
  const modY = ((ty % blockSize) + blockSize) % blockSize;

  // Straßen zwischen den Häuserblocks bleiben immer frei
  if (modX === 0 || modX === 1 || modY === 0 || modY === 1) {
    return 0;
  }

  // Block-Koordinate berechnen, damit ein ganzer Block zusammengehört
  const blockX = Math.floor(tx / blockSize);
  const blockY = Math.floor(ty / blockSize);
  const blockRand = coordHash(blockX, blockY, 1);

  // ~30% der Blocks bleiben offene Plätze oder Gassen
  if (blockRand < 0.3) {
    return 0;
  }

  // Innenteil des Gebäudes = Dach (2), Außenrand = Wand (1)
  if (modX === 3 && modY === 3) {
    return 2;
  }
  return 1;
}

function isTileWalkable(tx, ty) {
  return getTile(tx, ty) === 0;
}

// Die ersten Hinweise spawnen immer rund um die Start-Plaza
const CLUES = [
  { x: 3, y: 0, color: "#e63946", name: "Roter Zettel", found: false },
  { x: -2, y: 2, color: "#0077b6", name: "Blaues Siegel", found: false },
  { x: 1, y: -2, color: "#ffb703", name: "Gelbe Laterne", found: false }
];
