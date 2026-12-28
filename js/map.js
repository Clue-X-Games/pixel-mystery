// Karten-Konfiguration
const TILE_SIZE = 16;

// 0 = Straße / begehbar (Dunkelgrau)
// 1 = Wand / Gebäude (Mittelgrau)
// 2 = Tiefes Dach / Hindernis (Fast Schwarz)
const WORLD_MAP = [
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
  [2,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,2],
  [2,0,1,1,1,0,0,0,0,1,2,2,1,0,0,0,1,1,1,1,0,0,0,2],
  [2,0,1,2,1,0,0,0,0,1,1,1,1,0,0,0,1,2,2,1,0,0,0,2],
  [2,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,2],
  [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
  [2,0,0,0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,2],
  [2,0,0,0,0,0,1,2,1,0,0,0,0,1,2,1,0,0,0,1,1,0,0,2],
  [2,0,0,0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0,1,1,0,0,2],
  [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
  [2,0,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,2],
  [2,0,1,1,0,0,0,0,0,0,1,2,1,0,0,0,1,1,1,0,0,0,0,2],
  [2,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,1,2,1,0,0,0,0,2],
  [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,2],
  [2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2],
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2]
];

// Die einzigen Primärfarben im Spiel: seltene Hinweise!
const CLUES = [
  { x: 5, y: 2, color: "#e63946", name: "Roter Zettel", found: false },
  { x: 14, y: 5, color: "#0077b6", name: "Blaues Siegel", found: false },
  { x: 20, y: 12, color: "#ffb703", name: "Gelbe Laterne", found: false }
];

// Hilfsfunktion: Ist die Kachel begehbar?
function isTileWalkable(tileX, tileY) {
  if (
    tileY < 0 ||
    tileY >= WORLD_MAP.length ||
    tileX < 0 ||
    tileX >= WORLD_MAP[0].length
  ) {
    return false;
  }
  return WORLD_MAP[tileY][tileX] === 0;
}
