import { memo } from 'react';
import { iso, mix, planeXRev, planeY, planeZ, pts } from '@/lib/office/iso';
import { GRID_H, GRID_W, LIGHTS, WALL_H, ZONES } from '@/lib/office/layout';
import { TYPE_META } from '@/lib/office/content';
import type { TaskStatus, TaskType } from '@/lib/office/types';

const W = GRID_W;
const H = GRID_H;

/* ---------------- sky by time of day ---------------- */
const SKY: [number, string, string][] = [
  [0, '#04050d', '#0b1030'],
  [5 * 60, '#0b1030', '#3b2a5a'],
  [6.5 * 60, '#3b4a8a', '#f5a68b'],
  [8 * 60, '#3b82f6', '#a5d8ff'],
  [12 * 60, '#2563eb', '#bfe3ff'],
  [16 * 60, '#4f46e5', '#fdba74'],
  [18 * 60, '#5b21b6', '#fb7185'],
  [19.5 * 60, '#1e1b4b', '#7c2d12'],
  [21 * 60, '#070a1a', '#141b3d'],
  [24 * 60, '#04050d', '#0b1030'],
];

export function skyAt(min: number): [string, string] {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [m0, t0, b0] = SKY[i];
    const [m1, t1, b1] = SKY[i + 1];
    if (min >= m0 && min <= m1) {
      const t = (min - m0) / (m1 - m0);
      return [mix(t0, t1, t), mix(b0, b1, t)];
    }
  }
  return [SKY[0][1], SKY[0][2]];
}

/** 0 = full daylight, 1 = deep night */
export function nightAt(min: number): number {
  const h = min / 60;
  if (h >= 7.5 && h <= 17) return 0;
  if (h > 17 && h < 20) return (h - 17) / 3;
  if (h >= 20 || h < 5) return 1;
  return 1 - (h - 5) / 2.5;
}

/* ---------------- floor ---------------- */
function rectPts(x: number, y: number, w: number, d: number, z = 0) {
  return pts([iso(x, y, z), iso(x + w, y, z), iso(x + w, y + d, z), iso(x, y + d, z)]);
}

function FloorBase() {
  const grid: JSX.Element[] = [];
  for (let x = 1; x < W; x++) {
    const [x1, y1] = iso(x, 0);
    const [x2, y2] = iso(x, H);
    grid.push(<line key={`gx${x}`} x1={x1} y1={y1} x2={x2} y2={y2} />);
  }
  for (let y = 1; y < H; y++) {
    const [x1, y1] = iso(0, y);
    const [x2, y2] = iso(W, y);
    grid.push(<line key={`gy${y}`} x1={x1} y1={y1} x2={x2} y2={y2} />);
  }
  const z = ZONES;
  const planks: JSX.Element[] = [];
  for (let i = 0; i < 18; i++) {
    const y = z.meeting.y + i * 0.42;
    const [a1, b1] = iso(z.meeting.x, y);
    const [a2, b2] = iso(z.meeting.x + z.meeting.w, y);
    planks.push(<line key={`pl${i}`} x1={a1} y1={b1} x2={a2} y2={b2} />);
  }
  return (
    <g>
      {/* slab sides */}
      <polygon points={pts([iso(0, H, 0), iso(W, H, 0), iso(W, H, -0.4), iso(0, H, -0.4)])} fill="#11131f" />
      <polygon points={pts([iso(W, 0, 0), iso(W, H, 0), iso(W, H, -0.4), iso(W, 0, -0.4)])} fill="#0b0c16" />
      <polyline points={pts([iso(0, H, 0), iso(W, H, 0), iso(W, 0, 0)])} fill="none" stroke="url(#accent-line)" strokeWidth={1.5} opacity={0.6} />
      {/* main floor */}
      <polygon points={rectPts(0, 0, W, H)} fill="url(#floor-main)" />
      {/* zones */}
      <polygon points={rectPts(z.servers.x, z.servers.y, z.servers.w, z.servers.d)} fill="#0e1220" />
      <polygon points={rectPts(z.meeting.x, z.meeting.y, z.meeting.w, z.meeting.d)} fill="#2a2030" />
      <g stroke="#352939" strokeWidth={1}>{planks}</g>
      <polygon points={rectPts(z.lounge.x, z.lounge.y, z.lounge.w, z.lounge.d)} fill="#1a1530" />
      <g stroke="rgba(255,255,255,0.035)" strokeWidth={1}>{grid}</g>
      {/* server floor: glowing grid */}
      <g transform={planeZ(z.servers.x, z.servers.y)} opacity={0.5}>
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`s${i}`} x1={i * 0.5} y1={0} x2={i * 0.5} y2={z.servers.d} stroke="#22d3ee" strokeWidth={0.012} opacity={0.35} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <line key={`t${i}`} x1={0} y1={i * 0.5} x2={z.servers.w} y2={i * 0.5} stroke="#22d3ee" strokeWidth={0.012} opacity={0.35} />
        ))}
      </g>
      {/* lounge rug */}
      <g transform={planeZ(15.2, 10.2)}>
        <rect width={6.2} height={6.2} rx={0.3} fill="#2a1f4d" />
        <rect x={0.2} y={0.2} width={5.8} height={5.8} rx={0.2} fill="none" stroke="#f0abfc" strokeWidth={0.04} opacity={0.35} />
        <rect x={0.45} y={0.45} width={5.3} height={5.3} rx={0.15} fill="none" stroke="#f0abfc" strokeWidth={0.015} opacity={0.25} />
      </g>
      {/* library rug */}
      <g transform={planeZ(0.8, 10.6)}>
        <ellipse cx={1.1} cy={1.9} rx={1.05} ry={1.8} fill="#3b2a24" />
        <ellipse cx={1.1} cy={1.9} rx={0.85} ry={1.55} fill="none" stroke="#fbbf24" strokeWidth={0.03} opacity={0.35} />
      </g>
      {/* lab floor ring */}
      <g transform={planeZ(6.5, 12.5)}>
        <circle cx={2} cy={2} r={1.95} fill="#0b1324" opacity={0.8} />
        <circle cx={2} cy={2} r={1.9} fill="none" stroke="#22d3ee" strokeWidth={0.025} opacity={0.45} />
        <circle cx={2} cy={2} r={1.6} fill="none" stroke="#22d3ee" strokeWidth={0.01} strokeDasharray="0.1 0.08" opacity={0.4} />
      </g>
      {/* walkway strip */}
      <g transform={planeZ(0.6, 5.7)}>
        <rect width={13.4} height={0.6} fill="#7c5cff" opacity={0.05} />
      </g>
      {/* meeting room door mat */}
      <g transform={planeZ(14.6, 5.1)}>
        <rect width={0.8} height={0.8} rx={0.05} fill="#0f0f17" opacity={0.6} />
      </g>
    </g>
  );
}

function LightPools({ night }: { night: number }) {
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      {LIGHTS.map(([x, y, r, c], i) => {
        const [sx, sy] = iso(x, y);
        return (
          <ellipse key={i} cx={sx} cy={sy} rx={r * 46} ry={r * 23} fill={`url(#pool-${c.slice(1)})`} opacity={0.18 + night * 0.45} />
        );
      })}
    </g>
  );
}

/* ---------------- walls ---------------- */
const WINDOWS: [number, number][] = [
  [5.2, 7.6],
  [8.0, 10.4],
  [10.8, 13.2],
];

function Skyline({ u1, u2, night, seed }: { u1: number; u2: number; night: number; seed: number }) {
  const out: JSX.Element[] = [];
  let p = u1 - 0.1;
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  while (p < u2) {
    const w = 0.25 + rnd() * 0.45;
    const h = 0.35 + rnd() * 0.85;
    const top = 2.18 - h;
    out.push(<rect key={`b${p}`} x={p} y={top} width={w} height={h + 0.1} fill={mix('#1e2a4a', '#070912', 0.3 + night * 0.7)} />);
    for (let yy = top + 0.08; yy < 2.1; yy += 0.12) {
      for (let xx = p + 0.06; xx < p + w - 0.05; xx += 0.1) {
        if (rnd() > 0.55) out.push(<rect key={`w${xx}-${yy}`} x={xx} y={yy} width={0.04} height={0.05} fill="#fde68a" opacity={night * 0.8} />);
      }
    }
    p += w + 0.02;
  }
  return <g>{out}</g>;
}

interface WallProps {
  minute: number;
  counts: Record<TaskStatus, number>;
  board: { status: TaskStatus; type: TaskType }[];
  throughput: number[];
}

export const Walls = memo(function Walls({ minute, counts, board, throughput }: WallProps) {
  const [skyTop, skyBottom] = skyAt(minute);
  const night = nightAt(minute);
  const ang = ((minute % 720) / 720) * Math.PI * 2;
  const mAng = ((minute % 60) / 60) * Math.PI * 2;

  const cols: TaskStatus[] = ['backlog', 'in_progress', 'review', 'done'];
  const colLabel = ['TODO', 'DOING', 'REVIEW', 'DONE'];

  const maxT = Math.max(1, ...throughput);

  return (
    <g>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBottom} />
        </linearGradient>
      </defs>

      {/* right wall (y = 0) */}
      <polygon points={pts([iso(0, 0, 0), iso(W, 0, 0), iso(W, 0, WALL_H), iso(0, 0, WALL_H)])} fill="url(#wall-right)" />
      <polygon points={pts([iso(0, -0.2, WALL_H), iso(W, -0.2, WALL_H), iso(W, 0, WALL_H), iso(0, 0, WALL_H)])} fill="#2e3150" />
      <polygon points={pts([iso(W, -0.2, 0), iso(W, 0, 0), iso(W, 0, WALL_H), iso(W, -0.2, WALL_H)])} fill="#1d2034" />
      <polygon points={pts([iso(0, 0, 0), iso(W, 0, 0), iso(W, 0, 0.1), iso(0, 0, 0.1)])} fill="#0c0d16" />

      {/* left wall (x = 0) */}
      <polygon points={pts([iso(0, 0, 0), iso(0, H, 0), iso(0, H, WALL_H), iso(0, 0, WALL_H)])} fill="url(#wall-left)" />
      <polygon points={pts([iso(-0.2, -0.2, WALL_H), iso(-0.2, H, WALL_H), iso(0, H, WALL_H), iso(0, 0, WALL_H)])} fill="#2a2d49" />
      <polygon points={pts([iso(-0.2, H, 0), iso(0, H, 0), iso(0, H, WALL_H), iso(-0.2, H, WALL_H)])} fill="#25283f" />
      <polygon points={pts([iso(0, 0, 0), iso(0, H, 0), iso(0, H, 0.1), iso(0, 0, 0.1)])} fill="#0c0d16" />

      {/* windows on the right wall */}
      <g transform={planeY(0, 0, WALL_H)}>
        {WINDOWS.map(([u1, u2], i) => (
          <g key={i}>
            <clipPath id={`win-${i}`}>
              <rect x={u1} y={0.4} width={u2 - u1} height={1.78} />
            </clipPath>
            <rect x={u1 - 0.07} y={0.33} width={u2 - u1 + 0.14} height={1.92} fill="#2b2e48" />
            <g clipPath={`url(#win-${i})`}>
              <rect x={u1} y={0.4} width={u2 - u1} height={1.78} fill="url(#sky)" />
              {night > 0.3 &&
                Array.from({ length: 10 }, (_, k) => (
                  <circle key={k} cx={u1 + ((k * 0.37 + i * 0.21) % (u2 - u1))} cy={0.5 + ((k * 0.23) % 0.7)} r={0.012} fill="#fff" opacity={night * 0.9} />
                ))}
              {i === 1 && (
                <circle cx={u1 + 1.6} cy={0.75} r={0.16} fill={night > 0.5 ? '#f8fafc' : '#fef3c7'} opacity={night > 0.5 ? 0.9 : 0.55 * (1 - night)} />
              )}
              <Skyline u1={u1} u2={u2} night={night} seed={i * 97 + 13} />
              <polygon points={`${u1 + 0.3},0.4 ${u1 + 0.8},0.4 ${u1 + 0.2},2.18 ${u1 - 0.3},2.18`} fill="#fff" opacity={0.05} />
            </g>
            <rect x={(u1 + u2) / 2 - 0.025} y={0.4} width={0.05} height={1.78} fill="#2b2e48" />
            <rect x={u1} y={1.25} width={u2 - u1} height={0.04} fill="#2b2e48" />
            <rect x={u1 - 0.1} y={2.18} width={u2 - u1 + 0.2} height={0.08} fill="#3a3e60" />
          </g>
        ))}

        {/* wall clock */}
        <g transform="translate(4.8 0.42)">
          <circle r={0.26} fill="#0f1020" stroke="#3a3e60" strokeWidth={0.035} />
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2;
            return <circle key={k} cx={Math.sin(a) * 0.2} cy={-Math.cos(a) * 0.2} r={0.012} fill="#94a3b8" />;
          })}
          <line x1={0} y1={0} x2={Math.sin(ang) * 0.12} y2={-Math.cos(ang) * 0.12} stroke="#e2e8f0" strokeWidth={0.03} strokeLinecap="round" />
          <line x1={0} y1={0} x2={Math.sin(mAng) * 0.19} y2={-Math.cos(mAng) * 0.19} stroke="#22d3ee" strokeWidth={0.018} strokeLinecap="round" />
          <circle r={0.02} fill="#f472b6" />
        </g>

        {/* meeting room screen */}
        <g>
          <rect x={16.75} y={0.55} width={4.5} height={1.45} rx={0.04} fill="#06070d" />
          <rect x={16.82} y={0.61} width={4.36} height={1.33} fill="url(#screen-bg)" />
          <text x={16.98} y={0.83} fontSize={0.15} fontWeight={700} fill="#e2e8f0" fontFamily="var(--font-mono)">
            SPRINT 42 · LIVE
          </text>
          <circle cx={18.72} cy={0.78} r={0.035} fill="#ef4444" className="led" />
          {cols.map((c, k) => {
            const n = counts[c];
            const bh = Math.min(0.75, n * 0.09);
            const colors = ['#94a3b8', '#60a5fa', '#fbbf24', '#34d399'];
            return (
              <g key={c}>
                <rect x={17.0 + k * 0.42} y={1.78 - bh} width={0.28} height={bh} fill={colors[k]} rx={0.02} />
                <text x={17.14 + k * 0.42} y={1.9} fontSize={0.075} textAnchor="middle" fill="#94a3b8" fontFamily="var(--font-mono)">
                  {colLabel[k]}
                </text>
              </g>
            );
          })}
          <polyline
            points={throughput.map((v, k) => `${18.9 + k * (2.1 / Math.max(1, throughput.length - 1))},${1.75 - (v / maxT) * 0.7}`).join(' ')}
            fill="none"
            stroke="#22d3ee"
            strokeWidth={0.025}
          />
          <text x={18.9} y={0.98} fontSize={0.085} fill="#94a3b8" fontFamily="var(--font-mono)">
            THROUGHPUT / HR
          </text>
          <rect x={16.82} y={0.61} width={4.36} height={1.33} fill="url(#screen-gloss)" />
        </g>

        {/* small logo plate in the meeting room */}
        <g transform="translate(22.4 0.75)">
          <rect width={1.2} height={0.5} rx={0.05} fill="#151729" />
          <text x={0.6} y={0.31} fontSize={0.16} textAnchor="middle" fill="#a78bfa" fontWeight={700} fontFamily="var(--font-mono)">
            FOCUS
          </text>
        </g>
      </g>

      {/* left wall artwork (reading direction) */}
      <g transform={planeXRev(0, H, WALL_H)}>
        {/* neon sign */}
        <g filter="url(#neon)">
          <text x={16.3} y={1.05} fontSize={0.46} fontWeight={800} textAnchor="middle" fill="url(#neon-grad)" letterSpacing={0.04} fontFamily="var(--font-sans)">
            AGENT OFFICE
          </text>
        </g>
        <text x={16.3} y={1.38} fontSize={0.14} textAnchor="middle" fill="#94a3b8" letterSpacing={0.08} fontFamily="var(--font-mono)">
          AUTONOMOUS · COLLABORATIVE · 24/7
        </text>

        {/* whiteboard kanban */}
        <g>
          <rect x={9.4} y={0.55} width={4.4} height={1.65} rx={0.04} fill="#9ca3af" />
          <rect x={9.47} y={0.61} width={4.26} height={1.53} fill="#f4f4f8" />
          {cols.map((c, k) => {
            const items = board.filter((b) => (c === 'backlog' ? b.status === 'backlog' || b.status === 'assigned' : b.status === c)).slice(-6);
            const x0 = 9.58 + k * 1.05;
            return (
              <g key={c}>
                <text x={x0} y={0.78} fontSize={0.1} fontWeight={700} fill="#334155" fontFamily="var(--font-mono)">
                  {colLabel[k]}
                </text>
                {k > 0 && <line x1={x0 - 0.07} y1={0.68} x2={x0 - 0.07} y2={2.08} stroke="#cbd5e1" strokeWidth={0.01} />}
                {items.map((it, j) => (
                  <rect
                    key={j}
                    x={x0 + (j % 2) * 0.44}
                    y={0.86 + Math.floor(j / 2) * 0.38}
                    width={0.38}
                    height={0.3}
                    fill={TYPE_META[it.type].color}
                    opacity={0.85}
                    transform={`rotate(${((j * 37) % 7) - 3} ${x0 + (j % 2) * 0.44 + 0.19} ${0.86 + Math.floor(j / 2) * 0.38 + 0.15})`}
                  />
                ))}
              </g>
            );
          })}
          <rect x={9.6} y={2.2} width={4} height={0.05} fill="#6b7280" />
          <rect x={10} y={2.15} width={0.25} height={0.05} fill="#ef4444" />
          <rect x={10.35} y={2.15} width={0.25} height={0.05} fill="#3b82f6" />
        </g>

        {/* library label */}
        <text x={5.5} y={0.45} fontSize={0.17} textAnchor="middle" fill="#fbbf24" opacity={0.75} letterSpacing={0.1} fontFamily="var(--font-mono)">
          KNOWLEDGE BASE
        </text>

        {/* poster */}
        <g>
          <rect x={0.7} y={0.7} width={1.6} height={1.2} fill="#0f172a" stroke="#475569" strokeWidth={0.03} />
          <circle cx={1.25} cy={1.2} r={0.32} fill="#7c5cff" opacity={0.9} />
          <circle cx={1.6} cy={1.35} r={0.26} fill="#22d3ee" opacity={0.8} />
          <circle cx={1.85} cy={1.05} r={0.14} fill="#f472b6" opacity={0.9} />
          <text x={1.5} y={1.78} fontSize={0.09} textAnchor="middle" fill="#cbd5e1" fontFamily="var(--font-mono)">
            SHIP IT
          </text>
        </g>
      </g>

      {/* corner post */}
      <polygon points={pts([iso(-0.2, -0.2, WALL_H), iso(0, -0.2, WALL_H), iso(0, 0, WALL_H), iso(-0.2, 0, WALL_H)])} fill="#34385a" />
    </g>
  );
});

export const Floor = memo(function Floor({ night }: { night: number }) {
  return (
    <g>
      <FloorBase />
      <LightPools night={night} />
    </g>
  );
});

export function SceneDefs({ colors }: { colors: string[] }) {
  const pool = Array.from(new Set(LIGHTS.map((l) => l[3])));
  return (
    <defs>
      <linearGradient id="floor-main" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#191b2c" />
        <stop offset="1" stopColor="#12131f" />
      </linearGradient>
      <linearGradient id="wall-right" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#1a1c2e" />
        <stop offset="1" stopColor="#222540" />
      </linearGradient>
      <linearGradient id="wall-left" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#141627" />
        <stop offset="1" stopColor="#1b1d33" />
      </linearGradient>
      <linearGradient id="holo-beam" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#22d3ee" stopOpacity={0.5} />
        <stop offset="1" stopColor="#22d3ee" stopOpacity={0} />
      </linearGradient>
      <linearGradient id="accent-line" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7c5cff" />
        <stop offset="1" stopColor="#22d3ee" />
      </linearGradient>
      <linearGradient id="neon-grad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a78bfa" />
        <stop offset="0.5" stopColor="#f0abfc" />
        <stop offset="1" stopColor="#67e8f9" />
      </linearGradient>
      <linearGradient id="screen-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#0f172a" />
        <stop offset="1" stopColor="#1e1b4b" />
      </linearGradient>
      <linearGradient id="screen-gloss" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity={0.12} />
        <stop offset="0.45" stopColor="#fff" stopOpacity={0.02} />
        <stop offset="1" stopColor="#fff" stopOpacity={0} />
      </linearGradient>
      {colors.map((c) => (
        <linearGradient key={c} id={`screen-${c.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1020" />
          <stop offset="1" stopColor={c} stopOpacity={0.45} />
        </linearGradient>
      ))}
      {pool.map((c) => (
        <radialGradient key={c} id={`pool-${c.slice(1)}`}>
          <stop offset="0" stopColor={c} stopOpacity={0.55} />
          <stop offset="0.5" stopColor={c} stopOpacity={0.15} />
          <stop offset="1" stopColor={c} stopOpacity={0} />
        </radialGradient>
      ))}
      <filter id="neon" x="-20%" y="-50%" width="140%" height="200%">
        <feGaussianBlur stdDeviation="0.06" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" />
      </filter>
    </defs>
  );
}
