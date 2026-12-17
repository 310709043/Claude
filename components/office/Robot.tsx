import { memo } from 'react';
import { shade } from '@/lib/office/iso';
import type { AgentDef, AgentStatus, Facing } from '@/lib/office/types';

export interface RobotProps {
  def: AgentDef;
  facing: Facing;
  status: AgentStatus;
  seated: boolean;
  walkPhase: number;
  /** coarse animation clock (seconds) */
  t: number;
  energy: number;
  talking: boolean;
  selected?: boolean;
}

function idHash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  return h / 997;
}

/**
 * A chunky little robot drawn around its feet at (0,0). Facing px/py shows the
 * face; nx/ny shows the back with a battery pack. py/nx are mirrored.
 */
export const Robot = memo(function Robot({ def, facing, status, seated, walkPhase, t, energy, talking, selected }: RobotProps) {
  const front = facing === 'px' || facing === 'py';
  const flip = facing === 'py' || facing === 'nx';
  const { color, style, id } = def;
  const dark = shade(color, 0.62);
  const walking = status === 'walking';
  const typing = status === 'working' && seated;
  const off = idHash(id) * 10;

  const swing = walking ? Math.sin(walkPhase) : 0;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 1.8 : Math.sin(t * 2 + off) * 0.5;
  const sit = seated ? 9 : 0;
  const by = -bob + sit; // body offset (positive = down)

  const blink = (t + off) % 3.8 < 0.13;
  const tired = energy < 22;
  const happy = status === 'break' || (talking && status !== 'working');
  const lookDown = typing;
  const headTilt = talking ? Math.sin(t * 6 + off) * 2 : typing ? Math.sin(t * 1.3 + off) * 1.2 : 0;
  const typeA = typing ? Math.sin(t * 22 + off) * 1.4 : 0;

  // head geometry
  const hw = style.head === 'wide' ? 32 : 28;
  const hh = style.head === 'dome' ? 25 : style.head === 'wide' ? 21 : 23;
  const hr = style.head === 'square' ? 6 : style.head === 'dome' ? 12 : 10;
  const headY = -38 - hh + by;
  const faceShift = front ? 2.5 : 0;

  const shell = style.shell;
  const shellDark = shade(shell, 0.82);
  const glow = color;

  const eyes = () => {
    if (style.accessory === 'visor') {
      const scan = ((t * 1.6 + off) % 2) / 2;
      return (
        <g>
          <rect x={-10 + faceShift} y={headY + hh * 0.4} width={20} height={6} rx={3} fill={shade(color, 0.35)} />
          <rect x={-9 + faceShift + scan * 13} y={headY + hh * 0.4 + 1} width={5} height={4} rx={2} fill={glow} />
        </g>
      );
    }
    const ey = headY + hh * 0.5 + (lookDown ? 1.5 : 0);
    const ex = [-5 + faceShift, 5 + faceShift];
    if (blink || tired)
      return ex.map((x, i) => <rect key={i} x={x - 2.6} y={ey - 0.6} width={5.2} height={1.4} rx={0.7} fill={glow} />);
    if (happy)
      return ex.map((x, i) => (
        <path key={i} d={`M${x - 2.6},${ey + 1} Q${x},${ey - 2.6} ${x + 2.6},${ey + 1}`} stroke={glow} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      ));
    return ex.map((x, i) => <rect key={i} x={x - 2} y={ey - 2.6 + (lookDown ? 0.8 : 0)} width={4} height={lookDown ? 3.6 : 5.2} rx={2} fill={glow} />);
  };

  const antenna = () => {
    const ax = 0;
    const ay = headY;
    const pulse = status === 'working' || status === 'thinking' ? 0.6 + 0.4 * Math.sin(t * 5 + off) : 0.85;
    switch (style.antenna) {
      case 'double':
        return (
          <g>
            <line x1={-6} y1={ay + 1} x2={-8} y2={ay - 7} stroke={shellDark} strokeWidth={1.6} />
            <line x1={6} y1={ay + 1} x2={8} y2={ay - 7} stroke={shellDark} strokeWidth={1.6} />
            <circle cx={-8} cy={ay - 8} r={2.4} fill={glow} opacity={pulse} />
            <circle cx={8} cy={ay - 8} r={2.4} fill={glow} opacity={pulse} />
          </g>
        );
      case 'dish':
        return (
          <g>
            <line x1={ax + 4} y1={ay + 1} x2={ax + 7} y2={ay - 6} stroke={shellDark} strokeWidth={1.6} />
            <path d={`M${ax + 2},${ay - 7} Q${ax + 7},${ay - 1} ${ax + 13},${ay - 8}`} fill={shellDark} />
            <circle cx={ax + 7.5} cy={ay - 7.5} r={1.6} fill={glow} opacity={pulse} />
          </g>
        );
      case 'halo':
        return <ellipse cx={0} cy={ay - 5} rx={10} ry={3} fill="none" stroke={glow} strokeWidth={1.6} opacity={pulse} />;
      default:
        return (
          <g>
            <line x1={ax} y1={ay + 1} x2={ax} y2={ay - 7} stroke={shellDark} strokeWidth={1.6} />
            <circle cx={ax} cy={ay - 9} r={2.8} fill={glow} opacity={pulse} />
            <circle cx={ax - 0.8} cy={ay - 9.8} r={0.9} fill="#fff" opacity={0.7} />
          </g>
        );
    }
  };

  const accessoryBehindHead = () => {
    if (style.accessory === 'hood')
      return <path d={`M${-hw / 2 - 3},${headY + hh + 4} C${-hw / 2 - 5},${headY + 4} ${hw / 2 + 5},${headY + 4} ${hw / 2 + 3},${headY + hh + 4} Z`} fill={dark} />;
    return null;
  };

  const accessoryOnHead = () => {
    switch (style.accessory) {
      case 'headset':
        return (
          <g>
            <path d={`M${-hw / 2 - 1},${headY + hh * 0.5} Q0,${headY - 9} ${hw / 2 + 1},${headY + hh * 0.5}`} stroke="#1f2133" strokeWidth={2.6} fill="none" />
            <rect x={-hw / 2 - 4} y={headY + hh * 0.3} width={5} height={9} rx={2.5} fill="#1f2133" />
            <rect x={hw / 2 - 1} y={headY + hh * 0.3} width={5} height={9} rx={2.5} fill="#1f2133" />
            {front && <path d={`M${hw / 2 + 1},${headY + hh * 0.75} Q${hw / 2 - 2},${headY + hh + 3} ${4 + faceShift},${headY + hh - 1}`} stroke="#1f2133" strokeWidth={1.5} fill="none" />}
            {front && <circle cx={4 + faceShift} cy={headY + hh - 1} r={1.8} fill={glow} />}
          </g>
        );
      case 'glasses':
        return front ? (
          <g stroke="#0f172a" strokeWidth={1.2} fill="rgba(255,255,255,0.12)">
            <rect x={-10 + faceShift} y={headY + hh * 0.5 - 4.5} width={9} height={8} rx={3} />
            <rect x={1 + faceShift} y={headY + hh * 0.5 - 4.5} width={9} height={8} rx={3} />
            <line x1={-1 + faceShift} y1={headY + hh * 0.5 - 1} x2={1 + faceShift} y2={headY + hh * 0.5 - 1} />
          </g>
        ) : null;
      case 'beret':
        return (
          <g>
            <ellipse cx={-2} cy={headY + 1} rx={hw / 2 + 2} ry={5} fill={dark} transform={`rotate(-8 -2 ${headY + 1})`} />
            <circle cx={-2} cy={headY - 4} r={1.8} fill={dark} />
          </g>
        );
      case 'helmet':
        return (
          <g>
            <path d={`M${-hw / 2 - 1},${headY + 6} C${-hw / 2},${headY - 8} ${hw / 2},${headY - 8} ${hw / 2 + 1},${headY + 6} Z`} fill="#fbbf24" />
            <rect x={-hw / 2 - 4} y={headY + 4.5} width={hw + 8} height={3} rx={1.5} fill="#f59e0b" />
            <rect x={-1.5} y={headY - 4} width={3} height={9} fill="#fde68a" opacity={0.6} />
          </g>
        );
      default:
        return null;
    }
  };

  const accessoryOnBody = () => {
    switch (style.accessory) {
      case 'scarf':
        return (
          <g>
            <rect x={-12} y={-39 + by} width={24} height={6} rx={3} fill={shade(color, 1.15)} />
            <rect x={front ? 4 : -8} y={-35 + by} width={5} height={12} rx={2} fill={shade(color, 0.95)} />
          </g>
        );
      case 'tie':
        return front ? <path d={`M${1.5 + faceShift * 0.5},${-36 + by} l3,3 l-2,11 l-1.5,2 l-1.5,-2 l-1,-11 z`} fill="#1e293b" /> : null;
      case 'hood':
        return front ? (
          <g stroke={shade(color, 1.3)} strokeWidth={1.1}>
            <line x1={-3 + faceShift} y1={-36 + by} x2={-3 + faceShift} y2={-28 + by} />
            <line x1={3 + faceShift} y1={-36 + by} x2={3 + faceShift} y2={-28 + by} />
          </g>
        ) : null;
      default:
        return null;
    }
  };

  const legs = () => {
    if (seated) {
      return (
        <g fill="#2a2e45">
          <rect x={-9} y={-11 + sit - 2} width={7} height={6} rx={3} />
          <rect x={2} y={-11 + sit - 2} width={7} height={6} rx={3} />
        </g>
      );
    }
    const l1 = swing * 3.2;
    return (
      <g>
        <rect x={-8} y={-15 - Math.max(0, l1) * 0.6} width={6} height={13} rx={3} fill="#2a2e45" transform={`translate(${l1 * 0.6},0)`} />
        <rect x={2} y={-15 - Math.max(0, -l1) * 0.6} width={6} height={13} rx={3} fill="#2a2e45" transform={`translate(${-l1 * 0.6},0)`} />
        <rect x={-9 + l1 * 0.6} y={-3 - Math.max(0, l1) * 0.6} width={8} height={4} rx={2} fill={dark} />
        <rect x={1 - l1 * 0.6} y={-3 - Math.max(0, -l1) * 0.6} width={8} height={4} rx={2} fill={dark} />
      </g>
    );
  };

  const arm = (side: -1 | 1) => {
    const a = walking ? swing * side * 14 : typing ? (front ? -28 : -8) : status === 'assigning' || (talking && side === 1) ? -40 + Math.sin(t * 5) * 12 : 0;
    const extra = typing ? (side === 1 ? typeA : -typeA) : 0;
    const x = side * 15;
    return (
      <g transform={`rotate(${a} ${x} ${-34 + by})`}>
        <rect x={x - 3} y={-35 + by + extra} width={6} height={15} rx={3} fill={dark} />
        <circle cx={x} cy={-19 + by + extra} r={3.4} fill={shellDark} />
      </g>
    );
  };

  const statusLight =
    status === 'working'
      ? color
      : status === 'break'
        ? '#34d399'
        : status === 'meeting'
          ? '#fbbf24'
          : status === 'reviewing'
            ? '#22d3ee'
            : '#64748b';

  return (
    <g>
      {selected && (
        <g>
          <ellipse cx={0} cy={0} rx={24} ry={11} fill={color} opacity={0.18} />
          <ellipse className="sel-ring" cx={0} cy={0} rx={22} ry={10} fill="none" stroke={color} strokeWidth={2} />
        </g>
      )}
      {!seated && <ellipse cx={0} cy={0} rx={14} ry={6} fill="#000" opacity={0.38} />}
      <g transform={flip ? 'scale(-1,1)' : undefined}>
        {legs()}
        {front ? arm(-1) : arm(1)}
        {/* torso */}
        <rect x={-13} y={-40 + by} width={26} height={27} rx={9} fill={`url(#body-${id})`} />
        <rect x={-13} y={-40 + by} width={26} height={27} rx={9} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={1} />
        {front ? (
          <g>
            <rect x={-7 + faceShift * 0.6} y={-33 + by} width={14} height={9} rx={3} fill="#0b0d18" />
            <circle cx={-2.5 + faceShift * 0.6} cy={-28.5 + by} r={1.8} fill={statusLight} className={status === 'working' ? 'led' : undefined} />
            <rect x={0.5 + faceShift * 0.6} y={-29.5 + by} width={5} height={2} rx={1} fill="#334155" />
          </g>
        ) : (
          <g>
            <rect x={-8} y={-36 + by} width={16} height={18} rx={4} fill={shade(color, 0.45)} />
            {[0, 1, 2, 3].map((k) => (
              <rect key={k} x={-5} y={-22 + by - k * 3.6} width={10} height={2.4} rx={1} fill={energy > k * 25 ? (energy < 25 ? '#f87171' : '#4ade80') : '#1e293b'} />
            ))}
          </g>
        )}
        {accessoryOnBody()}
        {front ? arm(1) : arm(-1)}
        {/* neck */}
        <rect x={-4} y={-42 + by} width={8} height={5} rx={2} fill="#2a2e45" />
        {/* head */}
        <g transform={`rotate(${headTilt} 0 ${headY + hh})`}>
          {accessoryBehindHead()}
          {antenna()}
          <rect x={-hw / 2} y={headY} width={hw} height={hh} rx={hr} fill={`url(#shell-${id})`} />
          <rect x={-hw / 2 - 2.5} y={headY + hh * 0.35} width={3.5} height={7} rx={1.5} fill={color} />
          {!front && <rect x={hw / 2 - 1} y={headY + hh * 0.35} width={3.5} height={7} rx={1.5} fill={color} />}
          {front ? (
            <g>
              <rect x={-11 + faceShift} y={headY + 4} width={22} height={hh - 8} rx={Math.min(6, hr)} fill="#0b0d18" />
              {eyes()}
              {talking && <rect x={-2 + faceShift} y={headY + hh - 7} width={4} height={1.6 + Math.abs(Math.sin(t * 14)) * 1.6} rx={0.8} fill={glow} />}
              <rect x={-9 + faceShift} y={headY + 5} width={8} height={2} rx={1} fill="#fff" opacity={0.12} />
            </g>
          ) : (
            <g>
              <rect x={-hw / 2 + 4} y={headY + hh - 7} width={hw - 8} height={3} rx={1.5} fill={shellDark} />
              <circle cx={0} cy={headY + hh * 0.42} r={3} fill={color} opacity={0.85} />
              <circle cx={0} cy={headY + hh * 0.42} r={1.2} fill="#fff" opacity={0.7} />
            </g>
          )}
          <rect x={-hw / 2 + 3} y={headY + 1.5} width={hw * 0.45} height={3} rx={1.5} fill="#fff" opacity={0.55} />
          {accessoryOnHead()}
        </g>
      </g>
    </g>
  );
});

export function RobotDefs({ defs }: { defs: AgentDef[] }) {
  return (
    <defs>
      {defs.map((d) => (
        <g key={d.id}>
          <linearGradient id={`body-${d.id}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor={shade(d.color, 1.18)} />
            <stop offset="1" stopColor={shade(d.color, 0.72)} />
          </linearGradient>
          <linearGradient id={`shell-${d.id}`} x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor={shade(d.style.shell, 0.86)} />
          </linearGradient>
        </g>
      ))}
    </defs>
  );
}

/** A compact head-only avatar for lists. */
export function RobotHead({ def, size = 28 }: { def: AgentDef; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-16 -18 32 32" aria-hidden>
      <defs>
        <linearGradient id={`mini-${def.id}`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={shade(def.style.shell, 0.86)} />
        </linearGradient>
      </defs>
      <line x1={0} y1={-10} x2={0} y2={-15} stroke="#94a3b8" strokeWidth={1.4} />
      <circle cx={0} cy={-15.5} r={2.2} fill={def.color} />
      <rect x={-13} y={-10} width={26} height={21} rx={def.style.head === 'square' ? 5 : 9} fill={`url(#mini-${def.id})`} />
      <rect x={-10} y={-6} width={20} height={13} rx={5} fill="#0b0d18" />
      <rect x={-6.5} y={-2.5} width={3.6} height={5} rx={1.8} fill={def.color} />
      <rect x={3} y={-2.5} width={3.6} height={5} rx={1.8} fill={def.color} />
      <rect x={-15.5} y={-2} width={3} height={6} rx={1.4} fill={def.color} />
      <rect x={12.5} y={-2} width={3} height={6} rx={1.4} fill={def.color} />
    </svg>
  );
}
