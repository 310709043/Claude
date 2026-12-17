/**
 * Static floor plan of the office: furniture, seats and points of interest.
 *
 *   back walls run along y = 0 (right) and x = 0 (left)
 *   ┌──────────────┬─────────────┐
 *   │ servers      │  meeting    │
 *   │   pods A  B  ├─────────────┤
 *   │ library      │  lounge     │
 *   └──────────────┴─────────────┘
 */
import type { Facing, Spot, Vec } from './types';

export const GRID_W = 24;
export const GRID_H = 18;
export const WALL_H = 3;

export type FurnKind =
  | 'desk'
  | 'divider'
  | 'monitor'
  | 'chair'
  | 'chairBack'
  | 'rack'
  | 'shelf'
  | 'plant'
  | 'counter'
  | 'coffeeMachine'
  | 'sofa'
  | 'coffeeTable'
  | 'armchair'
  | 'armchairBack'
  | 'beanbag'
  | 'glass'
  | 'cooler'
  | 'meetingTable'
  | 'holo';

export interface Furn {
  id: string;
  kind: FurnKind;
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  block?: boolean;
  bias?: number;
  /** side of the backrest for seats */
  back?: Facing;
  /** desk owner for monitors */
  deskId?: string;
  /** which way a screen faces */
  face?: 'py' | 'ny';
  size?: number;
  tint?: string;
}

export interface DeskDef {
  id: string;
  seat: Spot;
  visit: Spot;
}

const furniture: Furn[] = [];
const add = (f: Furn) => furniture.push(f);

/* ---------- seats: a chair (and a separate backrest when it faces the viewer) ---------- */
function chair(id: string, pos: Vec, facing: Facing, tint = '#2a2d44') {
  // backrest sits opposite to the facing direction
  const back: Facing =
    facing === 'px' ? 'nx' : facing === 'nx' ? 'px' : facing === 'py' ? 'ny' : 'py';
  add({
    id,
    kind: 'chair',
    x: pos.x - 0.28,
    y: pos.y - 0.28,
    w: 0.56,
    d: 0.56,
    h: 0.5,
    block: true,
    bias: -1,
    back,
    tint,
  });
  if (back === 'py') {
    add({ id: `${id}-back`, kind: 'chairBack', x: pos.x - 0.25, y: pos.y + 0.24, w: 0.5, d: 0.07, h: 1.05, back, tint });
  } else if (back === 'px') {
    add({ id: `${id}-back`, kind: 'chairBack', x: pos.x + 0.24, y: pos.y - 0.25, w: 0.07, d: 0.5, h: 1.05, back, tint });
  }
}

/* ---------- desk pods ---------- */
export const DESKS: DeskDef[] = [];
const PODS = [
  { id: 'A', x: 3 },
  { id: 'B', x: 8 },
];
for (const pod of PODS) {
  // back row (agents face the viewer), front row (agents face the screens)
  add({ id: `desk-${pod.id}1`, kind: 'desk', x: pod.x, y: 8, w: 4, d: 0.95, h: 0.76, block: true });
  add({ id: `desk-${pod.id}2`, kind: 'desk', x: pod.x, y: 9.05, w: 4, d: 0.95, h: 0.76, block: true });
  add({ id: `divider-${pod.id}`, kind: 'divider', x: pod.x, y: 8.95, w: 4, d: 0.1, h: 1.22, block: true });
  for (let col = 0; col < 2; col++) {
    const sx = pod.x + 1 + col * 2;
    const back = `${pod.id}${col + 1}`;
    const front = `${pod.id}${col + 3}`;
    DESKS.push({
      id: back,
      seat: { id: `seat-${back}`, pos: { x: sx, y: 7.5 }, facing: 'py', seated: true },
      visit: { id: `visit-${back}`, pos: { x: sx + 0.78, y: 6.55 }, facing: 'py', seated: false },
    });
    DESKS.push({
      id: front,
      seat: { id: `seat-${front}`, pos: { x: sx, y: 10.5 }, facing: 'ny', seated: true },
      visit: { id: `visit-${front}`, pos: { x: sx + 0.78, y: 11.45 }, facing: 'ny', seated: false },
    });
    chair(`chair-${back}`, { x: sx, y: 7.5 }, 'py');
    chair(`chair-${front}`, { x: sx, y: 10.5 }, 'ny');
    add({ id: `mon-${back}`, kind: 'monitor', x: sx - 0.42, y: 8.56, w: 0.84, d: 0.1, h: 0.56, z: 0.76, bias: 1, deskId: back, face: 'ny' });
    add({ id: `mon-${front}`, kind: 'monitor', x: sx - 0.42, y: 9.3, w: 0.84, d: 0.1, h: 0.56, z: 0.76, bias: 1, deskId: front, face: 'py' });
  }
}
export const deskById = (id: string) => DESKS.find((d) => d.id === id)!;

/* ---------- server corner ---------- */
[0.55, 1.85, 3.15].forEach((x, i) =>
  add({ id: `rack-${i}`, kind: 'rack', x, y: 0.08, w: 1.2, d: 0.88, h: 2.35, block: true }),
);

/* ---------- library ---------- */
add({ id: 'shelf', kind: 'shelf', x: 0.05, y: 10, w: 0.6, d: 5, h: 2.3, block: true });

/* ---------- water cooler ---------- */
add({ id: 'cooler', kind: 'cooler', x: 12.72, y: 0.18, w: 0.56, d: 0.56, h: 1.15, block: true });

/* ---------- meeting room ---------- */
add({ id: 'mtable', kind: 'meetingTable', x: 17, y: 2.6, w: 4, d: 1.8, h: 0.74, block: true });
export const MEETING_SEATS: Spot[] = [];
[17.5, 18.5, 19.5, 20.5].forEach((x, i) => {
  const n: Spot = { id: `meet-n${i}`, pos: { x, y: 1.95 }, facing: 'py', seated: true };
  const s: Spot = { id: `meet-s${i}`, pos: { x, y: 5.05 }, facing: 'ny', seated: true };
  MEETING_SEATS.push(n, s);
  chair(`mchair-n${i}`, n.pos, 'py', '#33284a');
  chair(`mchair-s${i}`, s.pos, 'ny', '#33284a');
});

/* glass partitions (door gaps at (14,5) and (18,7)) */
for (let y = 0; y < 7; y++) {
  if (y === 5) continue;
  add({ id: `glass-c${y}`, kind: 'glass', x: 14.44, y, w: 0.12, d: 1, h: 1.9, block: true });
}
for (let x = 14; x < GRID_W; x++) {
  if (x === 18) continue;
  add({ id: `glass-r${x}`, kind: 'glass', x, y: 7.44, w: 1, d: 0.12, h: 1.9, block: true });
}

/* ---------- lounge ---------- */
add({ id: 'counter', kind: 'counter', x: 20.2, y: 8.15, w: 3.4, d: 0.8, h: 0.98, block: true });
add({ id: 'coffee', kind: 'coffeeMachine', x: 22.55, y: 8.28, w: 0.62, d: 0.5, h: 0.62, z: 0.98, bias: 1 });
add({ id: 'sofa', kind: 'sofa', x: 15.65, y: 10.55, w: 4.3, d: 1.3, h: 0.95, block: true, bias: -1, tint: '#4c3a8f' });
add({ id: 'ctable', kind: 'coffeeTable', x: 16.9, y: 13.1, w: 2.2, d: 0.7, h: 0.4, block: true });
add({ id: 'arm-l', kind: 'armchair', x: 15.25, y: 13.1, w: 0.7, d: 0.7, h: 0.45, block: true, bias: -1, back: 'nx', tint: '#0e7490' });
add({ id: 'arm-r', kind: 'armchair', x: 20.05, y: 13.1, w: 0.7, d: 0.7, h: 0.45, block: true, bias: -1, back: 'px', tint: '#0e7490' });
add({ id: 'arm-r-back', kind: 'armchairBack', x: 20.72, y: 13.08, w: 0.16, d: 0.74, h: 0.95, tint: '#0e7490' });
add({ id: 'bag-1', kind: 'beanbag', x: 16.85, y: 14.95, w: 0.7, d: 0.7, h: 0.4, block: true, bias: -1, tint: '#db2777' });
add({ id: 'bag-2', kind: 'beanbag', x: 18.45, y: 14.95, w: 0.7, d: 0.7, h: 0.4, block: true, bias: -1, tint: '#f59e0b' });

/* ---------- AI lab: holographic model projector ---------- */
add({ id: 'holo', kind: 'holo', x: 7.85, y: 13.85, w: 1.3, d: 1.3, h: 2.2, block: true });

/* ---------- plants ---------- */
const plant = (id: string, x: number, y: number, size = 1) =>
  add({ id, kind: 'plant', x: x - 0.28 * size, y: y - 0.28 * size, w: 0.56 * size, d: 0.56 * size, h: 1.3 * size, block: true, size });
plant('plant-1', 2.45, 9.0, 0.9);
plant('plant-2', 12.55, 9.0, 0.9);
plant('plant-3', 0.6, 16.6, 1.3);
plant('plant-4', 13.3, 16.7, 1.1);
plant('plant-5', 23.35, 16.6, 1.2);
plant('plant-6', 23.35, 11.6, 1);
plant('plant-7', 13.35, 3.2, 0.9);
plant('plant-8', 23.4, 0.6, 1.1);

export const FURNITURE = furniture;

/* ---------- points of interest ---------- */
export const BREAK_SPOTS: Spot[] = [
  { id: 'sofa-1', pos: { x: 16.6, y: 11.45 }, facing: 'py', seated: true },
  { id: 'sofa-2', pos: { x: 17.8, y: 11.45 }, facing: 'py', seated: true },
  { id: 'sofa-3', pos: { x: 19.0, y: 11.45 }, facing: 'py', seated: true },
  { id: 'arm-l', pos: { x: 15.6, y: 13.45 }, facing: 'px', seated: true },
  { id: 'arm-r', pos: { x: 20.4, y: 13.45 }, facing: 'nx', seated: true },
  { id: 'bag-1', pos: { x: 17.2, y: 15.3 }, facing: 'ny', seated: true },
  { id: 'bag-2', pos: { x: 18.8, y: 15.3 }, facing: 'ny', seated: true },
  { id: 'coffee-1', pos: { x: 21.2, y: 9.7 }, facing: 'ny', seated: false },
  { id: 'coffee-2', pos: { x: 22.75, y: 9.7 }, facing: 'ny', seated: false },
];

export const WANDER_SPOTS: Spot[] = [
  { id: 'whiteboard', pos: { x: 1.2, y: 6.3 }, facing: 'nx', seated: false },
  { id: 'library', pos: { x: 1.3, y: 12.5 }, facing: 'nx', seated: false },
  { id: 'servers', pos: { x: 2.5, y: 1.55 }, facing: 'ny', seated: false },
  { id: 'window', pos: { x: 9.2, y: 0.75 }, facing: 'ny', seated: false },
  { id: 'window-2', pos: { x: 6.3, y: 0.75 }, facing: 'ny', seated: false },
  { id: 'cooler', pos: { x: 13.0, y: 1.45 }, facing: 'ny', seated: false },
  { id: 'coffee-w', pos: { x: 21.2, y: 9.7 }, facing: 'ny', seated: false },
  { id: 'holo-n', pos: { x: 8.5, y: 13.1 }, facing: 'py', seated: false },
  { id: 'holo-w', pos: { x: 7.15, y: 14.5 }, facing: 'px', seated: false },
  { id: 'holo-e', pos: { x: 9.85, y: 14.5 }, facing: 'nx', seated: false },
  { id: 'holo-s', pos: { x: 8.5, y: 15.9 }, facing: 'ny', seated: false },
];

/* ---------- walkability grid ---------- */
export const BLOCKED: boolean[][] = Array.from({ length: GRID_W }, () =>
  new Array<boolean>(GRID_H).fill(false),
);
for (const f of furniture) {
  if (!f.block) continue;
  for (let i = 0; i < GRID_W; i++) {
    for (let j = 0; j < GRID_H; j++) {
      const ix = Math.min(f.x + f.w, i + 0.85) - Math.max(f.x, i + 0.15);
      const iy = Math.min(f.y + f.d, j + 0.85) - Math.max(f.y, j + 0.15);
      if (ix > 0 && iy > 0) BLOCKED[i][j] = true;
    }
  }
}

/* ---------- zones (floor materials) ---------- */
export const ZONES = {
  servers: { x: 0, y: 0, w: 5, d: 3 },
  meeting: { x: 14.5, y: 0, w: GRID_W - 14.5, d: 7.5 },
  lounge: { x: 14.5, y: 7.5, w: GRID_W - 14.5, d: GRID_H - 7.5 },
  library: { x: 0, y: 9.6, w: 3, d: 6 },
};

/** Pools of light on the floor: [x, y, radius, colour] */
export const LIGHTS: [number, number, number, string][] = [
  [5, 9, 3.2, '#7c5cff'],
  [10, 9, 3.2, '#22d3ee'],
  [19, 3.5, 3, '#f5d0fe'],
  [18, 12.5, 3.4, '#fbbf24'],
  [1.6, 12.5, 2.2, '#fde68a'],
  [2.4, 1.5, 2, '#22d3ee'],
  [8.5, 14.5, 2.6, '#22d3ee'],
];
