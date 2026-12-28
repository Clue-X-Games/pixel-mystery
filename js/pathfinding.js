function findPath(start, goal, maxSteps = 400) {
  if (!isTileWalkable(start.x, start.y) || !isTileWalkable(goal.x, goal.y)) {
    return [];
  }

  if (start.x === goal.x && start.y === goal.y) {
    return [{ x: goal.x, y: goal.y }];
  }

  function heuristic(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  function key(x, y) {
    return `${x},${y}`;
  }

  const openSet = [];
  const closedSet = new Set();

  openSet.push({
    x: start.x,
    y: start.y,
    g: 0,
    h: heuristic(start, goal),
    f: heuristic(start, goal),
    parent: null
  });

  const dirs = [
    { x: 0, y: -1 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 }
  ];

  let steps = 0;

  while (openSet.length > 0 && steps < maxSteps) {
    steps++;
    openSet.sort((a, b) => a.f - b.f || a.h - b.h);
    const current = openSet.shift();

    if (current.x === goal.x && current.y === goal.y) {
      const path = [];
      let curr = current;
      while (curr) {
        path.push({ x: curr.x, y: curr.y });
        curr = curr.parent;
      }
      return path.reverse();
    }

    closedSet.add(key(current.x, current.y));

    for (const d of dirs) {
      const nx = current.x + d.x;
      const ny = current.y + d.y;

      if (!isTileWalkable(nx, ny) || closedSet.has(key(nx, ny))) {
        continue;
      }

      const tentativeG = current.g + 1;
      let neighbor = openSet.find((n) => n.x === nx && n.y === ny);

      if (!neighbor) {
        neighbor = {
          x: nx,
          y: ny,
          g: tentativeG,
          h: heuristic({ x: nx, y: ny }, goal),
          f: 0,
          parent: current
        };
        neighbor.f = neighbor.g + neighbor.h;
        openSet.push(neighbor);
      } else if (tentativeG < neighbor.g) {
        neighbor.g = tentativeG;
        neighbor.f = neighbor.g + neighbor.h;
        neighbor.parent = current;
      }
    }
  }

  return [];
}
