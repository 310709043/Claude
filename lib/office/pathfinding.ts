import { BLOCKED, GRID_H, GRID_W } from './layout';
import type { Vec } from './types';

const SQRT2 = Math.SQRT2;
const DIRS: [number, number, number][] = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, SQRT2],
  [1, -1, SQRT2],
  [-1, 1, SQRT2],
  [-1, -1, SQRT2],
];

const inside = (i: number, j: number) => i >= 0 && j >= 0 && i < GRID_W && j < GRID_H;
const tileOf = (v: Vec): [number, number] => [
  Math.max(0, Math.min(GRID_W - 1, Math.floor(v.x))),
  Math.max(0, Math.min(GRID_H - 1, Math.floor(v.y))),
];

/** 8-directional A* over the tile grid with smoothed output (world points). */
export function findPath(from: Vec, to: Vec): Vec[] {
  const [sx, sy] = tileOf(from);
  const [gx, gy] = tileOf(to);
  if (sx === gx && sy === gy) return [to];

  const free = (i: number, j: number) =>
    inside(i, j) && (!BLOCKED[i][j] || (i === gx && j === gy) || (i === sx && j === sy));

  const idx = (i: number, j: number) => i * GRID_H + j;
  const N = GRID_W * GRID_H;
  const g = new Float64Array(N).fill(Infinity);
  const f = new Float64Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const h = (i: number, j: number) => {
    const dx = Math.abs(i - gx);
    const dy = Math.abs(j - gy);
    return dx + dy + (SQRT2 - 2) * Math.min(dx, dy);
  };

  const open: number[] = [idx(sx, sy)];
  g[idx(sx, sy)] = 0;
  f[idx(sx, sy)] = h(sx, sy);
  let found = false;

  while (open.length) {
    let bi = 0;
    for (let k = 1; k < open.length; k++) if (f[open[k]] < f[open[bi]]) bi = k;
    const cur = open[bi];
    open.splice(bi, 1);
    if (closed[cur]) continue;
    closed[cur] = 1;
    const ci = Math.floor(cur / GRID_H);
    const cj = cur % GRID_H;
    if (ci === gx && cj === gy) {
      found = true;
      break;
    }
    for (const [dx, dy, cost] of DIRS) {
      const ni = ci + dx;
      const nj = cj + dy;
      if (!free(ni, nj)) continue;
      if (dx !== 0 && dy !== 0 && (!free(ci + dx, cj) || !free(ci, cj + dy))) continue;
      const n = idx(ni, nj);
      if (closed[n]) continue;
      const ng = g[cur] + cost;
      if (ng < g[n]) {
        g[n] = ng;
        f[n] = ng + h(ni, nj);
        came[n] = cur;
        open.push(n);
      }
    }
  }

  if (!found) return [to];

  const tiles: Vec[] = [];
  for (let c = idx(gx, gy); c !== -1; c = came[c]) {
    tiles.push({ x: Math.floor(c / GRID_H) + 0.5, y: (c % GRID_H) + 0.5 });
  }
  tiles.reverse();
  tiles[0] = { ...from };
  tiles[tiles.length - 1] = { ...to };
  return smooth(tiles, free);
}

/** Greedy string-pulling: skip waypoints while there is clear line of sight. */
function smooth(p: Vec[], free: (i: number, j: number) => boolean): Vec[] {
  const out: Vec[] = [];
  let a = 0;
  while (a < p.length - 1) {
    let b = p.length - 1;
    while (b > a + 1 && !clear(p[a], p[b], free)) b--;
    out.push(p[b]);
    a = b;
  }
  return out;
}

function clear(a: Vec, b: Vec, free: (i: number, j: number) => boolean): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  const steps = Math.ceil(len / 0.12);
  const nx = len ? -dy / len : 0;
  const ny = len ? dx / len : 0;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const x = a.x + dx * t;
    const y = a.y + dy * t;
    for (const o of [-0.24, 0, 0.24]) {
      if (!free(Math.floor(x + nx * o), Math.floor(y + ny * o))) return false;
    }
  }
  return true;
}
