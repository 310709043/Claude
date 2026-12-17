import { iso, pts, shade } from '@/lib/office/iso';

export interface BoxProps {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
  color: string;
  top?: string;
  left?: string;
  right?: string;
  opacity?: number;
  edge?: boolean;
}

/** An axis-aligned box; draws the three faces visible from the camera. */
export function Box({ x, y, w, d, h, z = 0, color, top, left, right, opacity, edge = true }: BoxProps) {
  const t = z + h;
  const T: [number, number][] = [iso(x, y, t), iso(x + w, y, t), iso(x + w, y + d, t), iso(x, y + d, t)];
  const L: [number, number][] = [iso(x, y + d, t), iso(x + w, y + d, t), iso(x + w, y + d, z), iso(x, y + d, z)];
  const R: [number, number][] = [iso(x + w, y, t), iso(x + w, y + d, t), iso(x + w, y + d, z), iso(x + w, y, z)];
  return (
    <g opacity={opacity}>
      <polygon points={pts(L)} fill={left ?? shade(color, 0.72)} />
      <polygon points={pts(R)} fill={right ?? shade(color, 0.55)} />
      <polygon points={pts(T)} fill={top ?? color} />
      {edge && (
        <polyline
          points={pts([iso(x, y + d, t), iso(x + w, y + d, t), iso(x + w, y, t)])}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth={0.8}
        />
      )}
    </g>
  );
}

/** Soft elliptical floor shadow under an object. */
export function FloorShadow({ x, y, rx, ry, opacity = 0.35 }: { x: number; y: number; rx: number; ry: number; opacity?: number }) {
  const [sx, sy] = iso(x, y, 0);
  return <ellipse cx={sx} cy={sy} rx={rx} ry={ry} fill="#000" opacity={opacity} />;
}
