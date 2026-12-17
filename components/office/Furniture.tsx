import { memo } from 'react';
import { iso, planeX, planeY, planeZ, shade } from '@/lib/office/iso';
import type { Furn } from '@/lib/office/layout';
import { Box, FloorShadow } from './primitives';

/* deterministic pseudo-random so static art never reshuffles */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const BOOK_COLORS = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#a78bfa', '#f472b6', '#e5e7eb', '#22d3ee', '#fb923c'];

function Desk({ f }: { f: Furn }) {
  const backRow = f.id.endsWith('1');
  const top = 0.68;
  const kbY = backRow ? f.y + 0.12 : f.y + f.d - 0.32;
  const seats = [f.x + 1, f.x + 3];
  const r = hash(f.id);
  return (
    <g>
      <FloorShadow x={f.x + f.w / 2} y={f.y + f.d / 2} rx={70} ry={26} opacity={0.25} />
      <Box x={f.x + 0.06} y={f.y + 0.1} w={0.08} d={f.d - 0.2} h={top} color="#1b1d2f" edge={false} />
      <Box x={f.x + f.w / 2 - 0.04} y={f.y + 0.1} w={0.08} d={f.d - 0.2} h={top} color="#1b1d2f" edge={false} />
      <Box x={f.x + f.w - 0.14} y={f.y + 0.1} w={0.08} d={f.d - 0.2} h={top} color="#1b1d2f" edge={false} />
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={0.08} z={top} color="#4a507c" top="#5d6496" />
      {seats.map((sx, i) => (
        <g key={i}>
          <g transform={planeZ(sx - 0.26, kbY, top + 0.081)}>
            <rect x={0} y={0} width={0.52} height={0.18} rx={0.03} fill="#1a1c2c" />
            <rect x={0.03} y={0.03} width={0.46} height={0.12} rx={0.02} fill="#2a2e48" />
          </g>
          <g transform={planeZ(sx + 0.38, kbY + 0.02, top + 0.081)}>
            <ellipse cx={0.06} cy={0.08} rx={0.05} ry={0.08} fill="#1a1c2c" />
          </g>
          {r() > 0.4 && <Mug x={sx - 0.55} y={kbY + 0.05} z={top + 0.08} color={['#f472b6', '#fbbf24', '#e5e7eb', '#22d3ee'][Math.floor(r() * 4)]} />}
          {r() > 0.55 && (
            <g transform={planeZ(sx + 0.55, kbY - (backRow ? -0.05 : 0.15), top + 0.081)}>
              <rect width={0.28} height={0.36} fill="#e5e7eb" opacity={0.85} transform="rotate(12)" />
              <rect width={0.28} height={0.36} x={0.04} y={0.03} fill="#f8fafc" opacity={0.9} transform="rotate(8)" />
            </g>
          )}
        </g>
      ))}
    </g>
  );
}

function Mug({ x, y, z, color }: { x: number; y: number; z: number; color: string }) {
  const [sx, sy] = iso(x, y, z);
  return (
    <g transform={`translate(${sx},${sy})`}>
      <rect x={-3} y={-7} width={6} height={7} rx={1.2} fill={color} />
      <ellipse cx={0} cy={-7} rx={3} ry={1.3} fill={shade(color, 0.6)} />
      <path d="M3,-5.5 q3,1 0,3.5" stroke={color} strokeWidth={1.2} fill="none" />
    </g>
  );
}

function Divider({ f }: { f: Furn }) {
  return (
    <g>
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={f.h} color="#2b3050" left="#30365a" right="#22263f" top="#4b5280" />
      <g transform={planeY(f.x, f.y + f.d, f.h)}>
        <rect x={0.05} y={0.05} width={f.w - 0.1} height={0.035} fill="url(#accent-line)" opacity={0.9} />
        {[0.5, 1.5, 2.5, 3.5].map((p) => (
          <rect key={p} x={p - 0.2} y={0.3} width={0.4} height={0.28} rx={0.02} fill={p < 2 ? '#fde68a' : '#a5f3fc'} opacity={0.18} />
        ))}
      </g>
    </g>
  );
}

export const Monitor = memo(function Monitor({ f, on, color }: { f: Furn; on: boolean; color: string }) {
  const z = f.z ?? 0;
  const cx = f.x + f.w / 2;
  const screenZ = z + 0.1;
  const sh = f.h - 0.1;
  const r = hash(f.id);
  const lines = Array.from({ length: 6 }, (_, i) => ({ w: 0.15 + r() * 0.45, x: 0.08 + (i % 3 === 0 ? 0 : 0.06), d: r() * 2 }));
  return (
    <g>
      <Box x={cx - 0.05} y={f.y} w={0.1} d={0.08} h={0.1} z={z} color="#14151f" edge={false} />
      <Box x={cx - 0.18} y={f.y - 0.1} w={0.36} d={0.26} h={0.015} z={z} color="#14151f" edge={false} />
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={sh} z={screenZ} color="#0e0f18" top="#1b1d2b" />
      {f.face === 'py' ? (
        <g transform={planeY(f.x, f.y + f.d, screenZ + sh)}>
          <rect x={0.035} y={0.035} width={f.w - 0.07} height={sh - 0.07} rx={0.015} fill={on ? `url(#screen-${color.slice(1)})` : '#0a0b12'} />
          {on && (
            <g>
              {lines.map((l, i) => (
                <rect
                  key={i}
                  className="code-line"
                  style={{ animationDelay: `${l.d}s` }}
                  x={l.x}
                  y={0.08 + i * 0.055}
                  width={l.w}
                  height={0.026}
                  rx={0.01}
                  fill={i % 2 ? color : '#e2e8f0'}
                  opacity={0.85}
                />
              ))}
              <rect x={0.035} y={0.035} width={f.w - 0.07} height={sh - 0.07} fill="url(#screen-gloss)" />
            </g>
          )}
        </g>
      ) : (
        <g transform={planeY(f.x, f.y + f.d, screenZ + sh)}>
          <circle cx={f.w / 2} cy={sh / 2} r={0.04} fill={on ? color : '#2a2c3e'} opacity={0.8} />
        </g>
      )}
      {on && (
        <ellipse
          cx={iso(cx, f.y + (f.face === 'py' ? 0.5 : -0.4), screenZ + sh / 2)[0]}
          cy={iso(cx, f.y + (f.face === 'py' ? 0.5 : -0.4), screenZ + sh / 2)[1]}
          rx={30}
          ry={16}
          fill={color}
          opacity={0.13}
          className="screen-glow"
        />
      )}
    </g>
  );
});

function Chair({ f }: { f: Furn }) {
  const cx = f.x + f.w / 2;
  const cy = f.y + f.d / 2;
  const tint = f.tint ?? '#2a2d44';
  const [bx, by] = iso(cx, cy, 0);
  return (
    <g>
      <ellipse cx={bx} cy={by} rx={14} ry={7} fill="#000" opacity={0.3} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return <line key={i} x1={bx} y1={by - 2} x2={bx + Math.cos(a) * 11} y2={by - 2 + Math.sin(a) * 5.5} stroke="#101119" strokeWidth={2} strokeLinecap="round" />;
      })}
      <Box x={cx - 0.04} y={cy - 0.04} w={0.08} d={0.08} h={0.4} color="#15161f" edge={false} />
      {f.back === 'ny' && <Box x={f.x + 0.04} y={f.y - 0.02} w={f.w - 0.08} d={0.08} h={0.6} z={0.46} color={tint} top={shade(tint, 1.35)} />}
      {f.back === 'nx' && <Box x={f.x - 0.02} y={f.y + 0.04} w={0.08} d={f.d - 0.08} h={0.6} z={0.46} color={tint} top={shade(tint, 1.35)} />}
      <Box x={f.x + 0.03} y={f.y + 0.03} w={f.w - 0.06} d={f.d - 0.06} h={0.08} z={0.4} color={shade(tint, 1.15)} top={shade(tint, 1.3)} />
    </g>
  );
}

function ChairBack({ f }: { f: Furn }) {
  const tint = f.tint ?? '#2a2d44';
  return <Box x={f.x} y={f.y} w={f.w} d={f.d} h={0.34} z={0.5} color={shade(tint, 1.25)} top={shade(tint, 1.6)} left={shade(tint, 1.15)} />;
}

function Rack({ f }: { f: Furn }) {
  const r = hash(f.id);
  const rows = Array.from({ length: 8 }, (_, i) => i);
  return (
    <g>
      <FloorShadow x={f.x + f.w / 2} y={f.y + f.d + 0.1} rx={34} ry={12} opacity={0.35} />
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={f.h} color="#171a2a" top="#262a40" left="#1b1e30" right="#121424" />
      <g transform={planeY(f.x, f.y + f.d, f.h)}>
        <rect x={0.06} y={0.08} width={f.w - 0.12} height={f.h - 0.16} fill="#0b0d16" rx={0.02} />
        {rows.map((i) => (
          <g key={i}>
            <rect x={0.1} y={0.16 + i * 0.26} width={f.w - 0.2} height={0.18} fill="#151827" rx={0.015} />
            {[0, 1, 2, 3].map((k) => (
              <rect
                key={k}
                className="led"
                style={{ animationDelay: `${(r() * 3).toFixed(2)}s`, animationDuration: `${(0.6 + r() * 2).toFixed(2)}s` }}
                x={0.16 + k * 0.09}
                y={0.22 + i * 0.26}
                width={0.045}
                height={0.035}
                fill={['#22d3ee', '#34d399', '#a78bfa', '#22d3ee'][k]}
              />
            ))}
            <rect x={f.w - 0.42} y={0.215 + i * 0.26} width={0.25} height={0.05} fill="#1f2337" />
          </g>
        ))}
      </g>
      <g transform={planeX(f.x + f.w, f.y, f.h)}>
        <rect x={0.1} y={0.1} width={0.04} height={f.h - 0.2} fill="#22d3ee" opacity={0.35} className="led-soft" />
      </g>
    </g>
  );
}

function Shelf({ f }: { f: Furn }) {
  const r = hash(f.id);
  const levels = 4;
  const lh = (f.h - 0.1) / levels;
  return (
    <g>
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={f.h} color="#3b2c25" top="#5a4337" right="#2e221d" left="#46342b" />
      <g transform={planeX(f.x + f.w, f.y, f.h)}>
        <rect x={0.05} y={0.05} width={f.d - 0.1} height={f.h - 0.1} fill="#1f1714" />
        {Array.from({ length: levels }, (_, lv) => {
          const books: JSX.Element[] = [];
          let p = 0.1;
          while (p < f.d - 0.25) {
            const w = 0.07 + r() * 0.08;
            const h = lh * (0.62 + r() * 0.3);
            const lean = r() > 0.93;
            books.push(
              <rect
                key={p}
                x={p}
                y={0.05 + lh * (lv + 1) - h}
                width={w}
                height={h}
                fill={BOOK_COLORS[Math.floor(r() * BOOK_COLORS.length)]}
                opacity={0.88}
                transform={lean ? `rotate(-8 ${p} ${0.05 + lh * (lv + 1)})` : undefined}
              />,
            );
            p += w + 0.012 + (r() > 0.88 ? 0.25 : 0);
          }
          return (
            <g key={lv}>
              {books}
              <rect x={0.05} y={0.05 + lh * (lv + 1)} width={f.d - 0.1} height={0.035} fill="#5a4337" />
            </g>
          );
        })}
      </g>
    </g>
  );
}

function Plant({ f }: { f: Furn }) {
  const s = f.size ?? 1;
  const cx = f.x + f.w / 2;
  const cy = f.y + f.d / 2;
  const potH = 0.42 * s;
  const [px, py] = iso(cx, cy, potH);
  const r = hash(f.id);
  const leaves = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + r();
    const rad = (6 + r() * 9) * s;
    return {
      x: Math.cos(a) * rad,
      y: -14 * s - Math.abs(Math.sin(a)) * rad * 0.6 - r() * 16 * s,
      rx: (7 + r() * 4) * s,
      ry: (3.5 + r() * 2) * s,
      rot: (a * 180) / Math.PI + 20,
      c: ['#16a34a', '#22c55e', '#15803d', '#4ade80'][Math.floor(r() * 4)],
    };
  });
  return (
    <g>
      <FloorShadow x={cx} y={cy + 0.05} rx={16 * s} ry={7 * s} opacity={0.35} />
      <Box x={cx - 0.2 * s} y={cy - 0.2 * s} w={0.4 * s} d={0.4 * s} h={potH} color="#d6d3d1" top="#3f2d22" left="#e7e5e4" right="#a8a29e" />
      <g transform={`translate(${px},${py})`}>
        <path d={`M0,0 C${-2 * s},${-10 * s} ${3 * s},${-18 * s} 0,${-26 * s}`} stroke="#166534" strokeWidth={1.6} fill="none" />
        {leaves.map((l, i) => (
          <ellipse key={i} cx={l.x} cy={l.y} rx={l.rx} ry={l.ry} fill={l.c} transform={`rotate(${l.rot} ${l.x} ${l.y})`} />
        ))}
        {leaves.slice(0, 4).map((l, i) => (
          <ellipse key={`h${i}`} cx={l.x - 1} cy={l.y - 1} rx={l.rx * 0.5} ry={l.ry * 0.35} fill="#bbf7d0" opacity={0.25} transform={`rotate(${l.rot} ${l.x} ${l.y})`} />
        ))}
      </g>
    </g>
  );
}

function Counter({ f }: { f: Furn }) {
  return (
    <g>
      <FloorShadow x={f.x + f.w / 2} y={f.y + f.d + 0.1} rx={70} ry={18} opacity={0.3} />
      <Box x={f.x + 0.05} y={f.y + 0.05} w={f.w - 0.1} d={f.d - 0.1} h={f.h - 0.06} color="#2b2740" left="#3a3456" right="#221f33" />
      <g transform={planeY(f.x + 0.05, f.y + f.d - 0.05, f.h - 0.06)}>
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={0.1 + i * 0.205} y={0.05} width={0.012} height={f.h - 0.16} fill="#000" opacity={0.25} />
        ))}
        <rect x={0} y={f.h - 0.2} width={f.w - 0.1} height={0.04} fill="#fbbf24" opacity={0.5} className="led-soft" />
      </g>
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={0.06} z={f.h - 0.06} color="#e9e7f1" top="#f4f2fa" left="#cfcbe0" right="#b8b3cc" />
      <Mug x={f.x + 0.6} y={f.y + 0.4} z={f.h} color="#f472b6" />
      <Mug x={f.x + 0.9} y={f.y + 0.5} z={f.h} color="#e5e7eb" />
      <g transform={`translate(${iso(f.x + 1.6, f.y + 0.4, f.h)[0]},${iso(f.x + 1.6, f.y + 0.4, f.h)[1]})`}>
        <ellipse cx={0} cy={0} rx={9} ry={4} fill="#d97706" />
        <circle cx={-3} cy={-2} r={2.6} fill="#ef4444" />
        <circle cx={2} cy={-2.5} r={2.6} fill="#facc15" />
        <circle cx={0} cy={-4.5} r={2.4} fill="#84cc16" />
      </g>
    </g>
  );
}

function CoffeeMachine({ f }: { f: Furn }) {
  const z = f.z ?? 0;
  const [sx, sy] = iso(f.x + f.w / 2, f.y + f.d + 0.05, z + 0.2);
  return (
    <g>
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={f.h} z={z} color="#1d1d27" top="#2d2d3a" left="#26262f" right="#15151c" />
      <g transform={planeY(f.x, f.y + f.d, z + f.h)}>
        <rect x={0.08} y={0.08} width={0.24} height={0.12} rx={0.02} fill="#0f172a" />
        <rect x={0.1} y={0.1} width={0.14} height={0.04} fill="#22d3ee" opacity={0.8} />
        <circle cx={0.48} cy={0.13} r={0.035} fill="#34d399" className="led" />
        <rect x={0.2} y={0.3} width={0.22} height={0.04} fill="#475569" />
      </g>
      <g transform={`translate(${sx},${sy})`}>
        <rect x={-2.5} y={-5} width={5} height={5} rx={1} fill="#e5e7eb" />
        <path className="steam" d="M0,-8 q-3,-4 0,-8 q3,-4 0,-8" stroke="#fff" strokeWidth={1.2} fill="none" opacity={0.5} />
      </g>
    </g>
  );
}

function Sofa({ f }: { f: Furn }) {
  const tint = f.tint ?? '#4c3a8f';
  const light = shade(tint, 1.2);
  const arm = 0.25;
  return (
    <g>
      <FloorShadow x={f.x + f.w / 2} y={f.y + f.d / 2 + 0.2} rx={90} ry={30} opacity={0.3} />
      <Box x={f.x + arm} y={f.y} w={f.w - arm * 2} d={0.3} h={0.95} color={tint} top={light} />
      <Box x={f.x} y={f.y} w={arm} d={f.d} h={0.68} color={tint} top={light} />
      <Box x={f.x + arm} y={f.y + 0.3} w={f.w - arm * 2} d={f.d - 0.3} h={0.45} color={shade(tint, 1.08)} top={shade(tint, 1.3)} />
      {[1, 2].map((i) => {
        const [x1, y1] = iso(f.x + arm + ((f.w - arm * 2) / 3) * i, f.y + 0.32, 0.45);
        const [x2, y2] = iso(f.x + arm + ((f.w - arm * 2) / 3) * i, f.y + f.d, 0.45);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={shade(tint, 0.8)} strokeWidth={1} />;
      })}
      <Box x={f.x + arm + 0.08} y={f.y + 0.3} w={0.42} d={0.16} h={0.36} z={0.45} color="#f9a8d4" top="#fbcfe8" />
      <Box x={f.x + f.w - arm - 0.5} y={f.y + 0.3} w={0.42} d={0.16} h={0.36} z={0.45} color="#67e8f9" top="#a5f3fc" />
      <Box x={f.x + f.w - arm} y={f.y} w={arm} d={f.d} h={0.68} color={tint} top={light} />
    </g>
  );
}

function CoffeeTable({ f }: { f: Furn }) {
  return (
    <g>
      <FloorShadow x={f.x + f.w / 2} y={f.y + f.d / 2 + 0.1} rx={44} ry={15} opacity={0.3} />
      <Box x={f.x + 0.15} y={f.y + 0.12} w={f.w - 0.3} d={f.d - 0.24} h={f.h - 0.06} color="#1c1a26" edge={false} />
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={0.06} z={f.h - 0.06} color="#c9a27e" top="#e0b994" />
      <g transform={planeZ(f.x + 0.4, f.y + 0.15, f.h + 0.001)}>
        <rect width={0.55} height={0.4} rx={0.03} fill="#0f172a" transform="rotate(-6)" />
        <rect x={0.04} y={0.04} width={0.47} height={0.3} fill="#334155" transform="rotate(-6)" />
      </g>
      <Mug x={f.x + 1.5} y={f.y + 0.35} z={f.h} color="#fbbf24" />
      <Mug x={f.x + 1.75} y={f.y + 0.25} z={f.h} color="#22d3ee" />
    </g>
  );
}

function Armchair({ f }: { f: Furn }) {
  const tint = f.tint ?? '#0e7490';
  const light = shade(tint, 1.25);
  return (
    <g>
      <FloorShadow x={f.x + f.w / 2} y={f.y + f.d / 2 + 0.1} rx={22} ry={10} opacity={0.3} />
      {f.back === 'nx' && <Box x={f.x - 0.15} y={f.y} w={0.15} d={f.d} h={0.95} color={tint} top={light} />}
      <Box x={f.x} y={f.y} w={f.w} d={0.12} h={0.62} color={tint} top={light} />
      <Box x={f.x} y={f.y + 0.12} w={f.w} d={f.d - 0.24} h={0.42} color={shade(tint, 1.1)} top={shade(tint, 1.35)} />
      <Box x={f.x} y={f.y + f.d - 0.12} w={f.w} d={0.12} h={0.62} color={tint} top={light} />
    </g>
  );
}

function Beanbag({ f }: { f: Furn }) {
  const tint = f.tint ?? '#db2777';
  const [sx, sy] = iso(f.x + f.w / 2, f.y + f.d / 2, 0);
  return (
    <g transform={`translate(${sx},${sy})`}>
      <ellipse cx={0} cy={3} rx={22} ry={9} fill="#000" opacity={0.3} />
      <path d="M-21,0 C-24,-14 -10,-22 0,-21 C12,-22 24,-14 21,0 C16,7 -16,7 -21,0 Z" fill={tint} />
      <path d="M-14,-10 C-8,-17 8,-17 14,-10 C8,-6 -8,-6 -14,-10 Z" fill={shade(tint, 1.3)} opacity={0.7} />
      <path d="M-21,0 C-16,7 16,7 21,0" fill="none" stroke={shade(tint, 0.6)} strokeWidth={1} />
    </g>
  );
}

function Glass({ f }: { f: Furn }) {
  const vertical = f.w < f.d;
  return (
    <g>
      <Box
        x={f.x}
        y={f.y}
        w={f.w}
        d={f.d}
        h={f.h}
        color="#000"
        top="rgba(190,220,255,0.55)"
        left="rgba(148,197,255,0.09)"
        right="rgba(148,197,255,0.06)"
        edge={false}
      />
      {vertical ? (
        <g transform={planeX(f.x + f.w, f.y, f.h)}>
          <rect x={0} y={0} width={f.d} height={0.05} fill="#94a3b8" opacity={0.6} />
          <rect x={0} y={f.h - 0.08} width={f.d} height={0.08} fill="#475569" opacity={0.8} />
          <line x1={0.15} y1={0.3} x2={0.55} y2={1.2} stroke="#fff" strokeWidth={0.02} opacity={0.18} />
          <rect x={0} y={0.95} width={f.d} height={0.06} fill="#a78bfa" opacity={0.35} />
        </g>
      ) : (
        <g transform={planeY(f.x, f.y + f.d, f.h)}>
          <rect x={0} y={0} width={f.w} height={0.05} fill="#94a3b8" opacity={0.6} />
          <rect x={0} y={f.h - 0.08} width={f.w} height={0.08} fill="#475569" opacity={0.8} />
          <line x1={0.2} y1={0.3} x2={0.6} y2={1.3} stroke="#fff" strokeWidth={0.02} opacity={0.18} />
          <rect x={0} y={0.95} width={f.w} height={0.06} fill="#a78bfa" opacity={0.35} />
        </g>
      )}
    </g>
  );
}

function Cooler({ f }: { f: Furn }) {
  const cx = f.x + f.w / 2;
  const cy = f.y + f.d / 2;
  return (
    <g>
      <FloorShadow x={cx} y={cy + 0.1} rx={14} ry={6} />
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={0.78} color="#e2e8f0" top="#f8fafc" left="#cbd5e1" right="#94a3b8" />
      <g transform={planeY(f.x, f.y + f.d, 0.78)}>
        <rect x={0.18} y={0.15} width={0.2} height={0.1} fill="#0f172a" />
        <circle cx={0.22} cy={0.35} r={0.03} fill="#ef4444" />
        <circle cx={0.34} cy={0.35} r={0.03} fill="#3b82f6" />
      </g>
      <Box x={cx - 0.17} y={cy - 0.17} w={0.34} d={0.34} h={0.36} z={0.78} color="#7dd3fc" opacity={0.75} top="#bae6fd" />
    </g>
  );
}

function MeetingTable({ f }: { f: Furn }) {
  const top = 0.68;
  return (
    <g>
      <FloorShadow x={f.x + f.w / 2} y={f.y + f.d / 2 + 0.2} rx={84} ry={34} opacity={0.3} />
      <Box x={f.x + 0.8} y={f.y + 0.6} w={0.3} d={f.d - 1.2} h={top} color="#1d1b27" edge={false} />
      <Box x={f.x + f.w - 1.1} y={f.y + 0.6} w={0.3} d={f.d - 1.2} h={top} color="#1d1b27" edge={false} />
      <Box x={f.x} y={f.y} w={f.w} d={f.d} h={0.07} z={top} color="#d9d5e6" top="#efecf7" left="#b9b3cc" right="#9f98b6" />
      {[0.5, 1.5, 2.5, 3.5].map((p) => (
        <g key={p}>
          <g transform={planeZ(f.x + p - 0.2, f.y + 0.12, top + 0.071)}>
            <rect width={0.4} height={0.28} rx={0.03} fill="#cbd5e1" />
            <rect x={0.03} y={0.03} width={0.34} height={0.22} rx={0.02} fill="#94a3b8" />
          </g>
          <g transform={planeZ(f.x + p - 0.15, f.y + f.d - 0.38, top + 0.071)}>
            <rect width={0.3} height={0.22} fill="#ffffff" opacity={0.9} />
            <rect x={0.04} y={0.04} width={0.2} height={0.02} fill="#94a3b8" />
            <rect x={0.04} y={0.09} width={0.15} height={0.02} fill="#94a3b8" />
          </g>
        </g>
      ))}
      <g transform={`translate(${iso(f.x + f.w / 2, f.y + f.d / 2, top + 0.07)[0]},${iso(f.x + f.w / 2, f.y + f.d / 2, top + 0.07)[1]})`}>
        <ellipse cx={0} cy={0} rx={10} ry={5} fill="#1e293b" />
        <ellipse cx={0} cy={-1.5} rx={8} ry={3.5} fill="#334155" />
        <circle cx={0} cy={-2} r={1.4} fill="#22d3ee" className="led" />
      </g>
    </g>
  );
}

function Holo({ f }: { f: Furn }) {
  const cx = f.x + f.w / 2;
  const cy = f.y + f.d / 2;
  const [bx, by] = iso(cx, cy, 0.32);
  const [gx, gy] = iso(cx, cy, 1.55);
  return (
    <g>
      <FloorShadow x={cx} y={cy} rx={44} ry={20} opacity={0.4} />
      <Box x={f.x + 0.1} y={f.y + 0.1} w={f.w - 0.2} d={f.d - 0.2} h={0.32} color="#1a1d30" top="#262a44" />
      <ellipse cx={bx} cy={by} rx={26} ry={13} fill="#22d3ee" opacity={0.25} />
      <ellipse cx={bx} cy={by} rx={18} ry={9} fill="none" stroke="#67e8f9" strokeWidth={1.2} opacity={0.8} className="led-soft" />
      <path d={`M${bx - 18},${by} L${gx - 30},${gy} L${gx + 30},${gy} L${bx + 18},${by} Z`} fill="url(#holo-beam)" opacity={0.55} />
      <g transform={`translate(${gx},${gy})`} style={{ mixBlendMode: 'screen' }}>
        <circle r={22} fill="#22d3ee" opacity={0.08} />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} rx={22} ry={8} fill="none" stroke={['#67e8f9', '#a78bfa', '#f0abfc'][i]} strokeWidth={1.1} opacity={0.75} transform={`rotate(${i * 60})`}>
            <animate attributeName="ry" values="22;3;22" dur={`${4 + i}s`} repeatCount="indefinite" />
          </ellipse>
        ))}
        <ellipse rx={22} ry={22} fill="none" stroke="#67e8f9" strokeWidth={0.8} opacity={0.5}>
          <animate attributeName="rx" values="22;2;22" dur="5s" repeatCount="indefinite" />
        </ellipse>
        <circle r={4} fill="#ecfeff" opacity={0.9} className="led-soft" />
        <circle r={2} fill="#f0abfc">
          <animateMotion dur="3s" repeatCount="indefinite" path="M22,0 A22,8 0 1 1 -22,0 A22,8 0 1 1 22,0" />
        </circle>
        <circle r={1.6} fill="#a3e635">
          <animateMotion dur="4.5s" repeatCount="indefinite" path="M-20,-8 A20,10 30 1 1 20,8 A20,10 30 1 1 -20,-8" />
        </circle>
      </g>
      <text x={bx} y={by + 26} textAnchor="middle" fontSize={7} letterSpacing={1.5} fill="#67e8f9" opacity={0.7} fontFamily="var(--font-mono)">
        MODEL LAB
      </text>
    </g>
  );
}

export function renderFurniture(f: Furn): JSX.Element | null {
  switch (f.kind) {
    case 'holo':
      return <Holo f={f} />;
    case 'desk':
      return <Desk f={f} />;
    case 'divider':
      return <Divider f={f} />;
    case 'chair':
      return <Chair f={f} />;
    case 'chairBack':
      return <ChairBack f={f} />;
    case 'rack':
      return <Rack f={f} />;
    case 'shelf':
      return <Shelf f={f} />;
    case 'plant':
      return <Plant f={f} />;
    case 'counter':
      return <Counter f={f} />;
    case 'coffeeMachine':
      return <CoffeeMachine f={f} />;
    case 'sofa':
      return <Sofa f={f} />;
    case 'coffeeTable':
      return <CoffeeTable f={f} />;
    case 'armchair':
      return <Armchair f={f} />;
    case 'armchairBack': {
      const tint = f.tint ?? '#0e7490';
      return <Box x={f.x} y={f.y} w={f.w} d={f.d} h={f.h} color={tint} top={shade(tint, 1.25)} />;
    }
    case 'beanbag':
      return <Beanbag f={f} />;
    case 'glass':
      return <Glass f={f} />;
    case 'cooler':
      return <Cooler f={f} />;
    case 'meetingTable':
      return <MeetingTable f={f} />;
    default:
      return null;
  }
}

