/**
 * Isometric projection helpers + painter's-order depth sorting.
 *
 * World space: x grows toward the screen's lower-right, y toward the lower-left,
 * z is height. One tile = 1 unit in x/y; ZU pixels per unit of height.
 */
import type { ReactNode } from 'react';

export const TW = 64;
export const TH = 32;
export const ZU = 36;
const HW = TW / 2;
const HH = TH / 2;

export function iso(x: number, y: number, z = 0): [number, number] {
  return [(x - y) * HW, (x + y) * HH - z * ZU];
}

export function pts(arr: [number, number][]): string {
  return arr.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(' ');
}

/* ---------------- plane transforms ----------------
 * Each returns an SVG `matrix(...)` that maps 2D local (p, q) coordinates
 * (in world units, q pointing *down*) onto a world plane, so flat artwork
 * (windows, screens, LEDs, decals) can be drawn in plain 2D.
 */

/** Plane y = const, seen from +y. p runs along +x from x0, q runs down from zTop. */
export function planeY(x0: number, y: number, zTop: number): string {
  const [sx, sy] = iso(x0, y, zTop);
  return `matrix(${HW},${HH},0,${ZU},${sx},${sy})`;
}

/** Plane x = const, seen from +x. p runs along +y from y0 (mirrored for text). */
export function planeX(x: number, y0: number, zTop: number): string {
  const [sx, sy] = iso(x, y0, zTop);
  return `matrix(${-HW},${HH},0,${ZU},${sx},${sy})`;
}

/** Plane x = const, seen from +x, reading direction. p runs along -y from y1. */
export function planeXRev(x: number, y1: number, zTop: number): string {
  const [sx, sy] = iso(x, y1, zTop);
  return `matrix(${HW},${-HH},0,${ZU},${sx},${sy})`;
}

/** Horizontal plane z = const. p along +x, q along +y. */
export function planeZ(x0: number, y0: number, z = 0): string {
  const [sx, sy] = iso(x0, y0, z);
  return `matrix(${HW},${HH},${-HW},${HH},${sx},${sy})`;
}

/* ---------------- colour helpers ---------------- */

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (x: number) =>
    Math.max(0, Math.min(255, Math.round(x)))
      .toString(16)
      .padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** f < 1 darkens, f > 1 lightens toward white. */
export function shade(hex: string, f: number): string {
  const [r, g, b] = hexToRgb(hex);
  if (f <= 1) return rgbToHex(r * f, g * f, b * f);
  const t = f - 1;
  return rgbToHex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t);
}

export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/* ---------------- depth sorting ---------------- */

export interface Drawable {
  key: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  /** height in world units (for screen-overlap test) */
  h: number;
  z?: number;
  /** tie-breaker when footprints overlap: lower draws first */
  bias?: number;
  node: ReactNode;
}

const EPS = 1e-4;

function behind(a: Drawable, b: Drawable): number {
  if (a.maxX <= b.minX + EPS) return -1;
  if (b.maxX <= a.minX + EPS) return 1;
  if (a.maxY <= b.minY + EPS) return -1;
  if (b.maxY <= a.minY + EPS) return 1;
  const ba = a.bias ?? 0;
  const bb = b.bias ?? 0;
  if (ba !== bb) return ba - bb;
  const za = a.z ?? 0;
  const zb = b.z ?? 0;
  if (za !== zb) return za - zb;
  return a.minX + a.maxX + a.minY + a.maxY - (b.minX + b.maxX + b.minY + b.maxY);
}

/**
 * Topological painter's sort. Only pairs whose screen boxes overlap get an
 * ordering edge, so unrelated objects never create cycles; any residual cycle
 * is broken by drawing the farthest remaining object first.
 */
export function depthSort(ds: Drawable[]): Drawable[] {
  const n = ds.length;
  const sb = ds.map((d) => {
    const z = d.z ?? 0;
    return {
      l: (d.minX - d.maxY) * HW,
      r: (d.maxX - d.minY) * HW,
      t: (d.minX + d.minY) * HH - (z + d.h) * ZU,
      b: (d.maxX + d.maxY) * HH - z * ZU,
    };
  });
  const indeg = new Array<number>(n).fill(0);
  const adj: number[][] = ds.map(() => []);
  for (let i = 0; i < n; i++) {
    const a = sb[i];
    for (let j = i + 1; j < n; j++) {
      const b = sb[j];
      if (a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t) continue;
      const c = behind(ds[i], ds[j]);
      if (c < 0) {
        adj[i].push(j);
        indeg[j]++;
      } else if (c > 0) {
        adj[j].push(i);
        indeg[i]++;
      }
    }
  }
  const depth = ds.map((d) => d.minX + d.maxX + d.minY + d.maxY);
  const done = new Array<boolean>(n).fill(false);
  const out: Drawable[] = [];
  for (let k = 0; k < n; k++) {
    let pick = -1;
    for (let i = 0; i < n; i++) {
      if (done[i] || indeg[i] > 0) continue;
      if (pick < 0 || depth[i] < depth[pick]) pick = i;
    }
    if (pick < 0) {
      // cycle: fall back to the farthest remaining object
      for (let i = 0; i < n; i++) {
        if (done[i]) continue;
        if (pick < 0 || depth[i] < depth[pick]) pick = i;
      }
    }
    done[pick] = true;
    out.push(ds[pick]);
    for (const j of adj[pick]) indeg[j]--;
  }
  return out;
}
