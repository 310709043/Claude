'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { OfficeEngine } from '@/lib/office/engine';
import { toBi } from '@/lib/office/engine';
import { AGENTS } from '@/lib/office/content';
import { FURNITURE } from '@/lib/office/layout';
import { depthSort, iso, type Drawable } from '@/lib/office/iso';
import type { AgentRT, TaskStatus, TaskType } from '@/lib/office/types';
import type { Lang } from '@/lib/i18n';
import { Monitor, renderFurniture } from './Furniture';
import { Floor, SceneDefs, Walls, nightAt } from './Room';
import { Robot, RobotDefs } from './Robot';

const BASE = { x: -610, y: -150, w: 1420, h: 860 };
const MIN_W = 320;
const MAX_W = 1900;

export interface View {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Props {
  engine: OfficeEngine;
  frame: number;
  lang: Lang;
  selected: string | null;
  follow: string | null;
  onSelect: (id: string | null) => void;
  onFollowEnd: () => void;
  zoomCmd: { n: number; dir: 1 | -1 | 0 };
}

/* text helpers for bubbles */
function textWidth(s: string, size: number) {
  let w = 0;
  for (const ch of s) w += ch.charCodeAt(0) > 0x2e80 ? size : size * 0.58;
  return w;
}
function clip(s: string, max: number) {
  let w = 0;
  let out = '';
  for (const ch of s) {
    w += ch.charCodeAt(0) > 0x2e80 ? 2 : 1.1;
    if (w > max) return `${out}…`;
    out += ch;
  }
  return out;
}

export default function OfficeScene({ engine, frame, lang, selected, follow, onSelect, onFollowEnd, zoomCmd }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<View>(BASE);
  const [hover, setHover] = useState<string | null>(null);
  const drag = useRef<{ cx: number; cy: number; vx: number; vy: number; moved: boolean; scale: number } | null>(null);

  /* static furniture nodes are built once and reused by identity */
  const staticDrawables = useMemo<Drawable[]>(
    () =>
      FURNITURE.filter((f) => f.kind !== 'monitor').map((f) => ({
        key: f.id,
        minX: f.x,
        maxX: f.x + f.w,
        minY: f.y,
        maxY: f.y + f.d,
        h: (f.z ?? 0) + f.h + (f.kind === 'plant' ? 0.6 : 0),
        z: f.z,
        bias: f.bias,
        node: renderFurniture(f),
      })),
    [],
  );
  const monitors = useMemo(() => FURNITURE.filter((f) => f.kind === 'monitor'), []);
  const ownerByDesk = useMemo(() => {
    const m = new Map<string, AgentRT>();
    for (const a of engine.agents) m.set(a.def.deskId, a);
    return m;
  }, [engine]);

  /* ---------- camera ---------- */
  const clampView = (v: View): View => {
    const w = Math.max(MIN_W, Math.min(MAX_W, v.w));
    const h = (w / BASE.w) * BASE.h;
    const cx = Math.max(BASE.x, Math.min(BASE.x + BASE.w, v.x + v.w / 2));
    const cy = Math.max(BASE.y, Math.min(BASE.y + BASE.h, v.y + v.h / 2));
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  };

  const toWorld = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = svg.createSVGPoint();
    p.x = clientX;
    p.y = clientY;
    const r = p.matrixTransform(ctm.inverse());
    return { x: r.x, y: r.y };
  }, []);

  const zoomAt = useCallback(
    (k: number, wx?: number, wy?: number) => {
      setView((v) => {
        const nw = Math.max(MIN_W, Math.min(MAX_W, v.w * k));
        const kk = nw / v.w;
        const px = wx ?? v.x + v.w / 2;
        const py = wy ?? v.y + v.h / 2;
        return clampView({ x: px - (px - v.x) * kk, y: py - (py - v.y) * kk, w: nw, h: v.h * kk });
      });
    },
    [],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = toWorld(e.clientX, e.clientY);
      zoomAt(Math.exp(e.deltaY * 0.0015), p.x, p.y);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [toWorld, zoomAt]);

  // narrow screens: start zoomed in on the desk pods
  useEffect(() => {
    const r = svgRef.current?.getBoundingClientRect();
    if (r && r.width / r.height < 1.2) {
      const w = r.width < 500 ? 820 : 1050;
      const h = (w / BASE.w) * BASE.h;
      setView({ x: 120 - w / 2, y: 300 - h / 2, w, h });
    }
  }, []);

  useEffect(() => {
    if (zoomCmd.n === 0) return;
    if (zoomCmd.dir === 0) setView(BASE);
    else zoomAt(zoomCmd.dir > 0 ? 0.8 : 1.25);
  }, [zoomCmd, zoomAt]);

  // follow camera
  useEffect(() => {
    if (!follow) return;
    const a = engine.agents.find((x) => x.def.id === follow);
    if (!a) return;
    const [sx, sy] = iso(a.pos.x, a.pos.y, 0.9);
    setView((v) => {
      const tw = Math.min(v.w, 900);
      const w = v.w + (tw - v.w) * 0.08;
      const h = (w / BASE.w) * BASE.h;
      const cx = v.x + v.w / 2;
      const cy = v.y + v.h / 2;
      const nx = cx + (sx - cx) * 0.1;
      const ny = cy + (sy - cy) * 0.1;
      if (Math.abs(nx - cx) < 0.05 && Math.abs(ny - cy) < 0.05 && Math.abs(w - v.w) < 0.05) return v;
      return { x: nx - w / 2, y: ny - h / 2, w, h };
    });
  }, [frame, follow, engine]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const svg = svgRef.current;
    const ctm = svg?.getScreenCTM();
    drag.current = { cx: e.clientX, cy: e.clientY, vx: view.x, vy: view.y, moved: false, scale: ctm ? ctm.a : 1 };
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = ev.clientX - d.cx;
      const dy = ev.clientY - d.cy;
      if (!d.moved && Math.hypot(dx, dy) > 4) {
        d.moved = true;
        onFollowEnd();
      }
      if (d.moved) setView((v) => clampView({ ...v, x: d.vx - dx / d.scale, y: d.vy - dy / d.scale }));
    };
    const up = () => {
      const d = drag.current;
      drag.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (d && !d.moved) onSelect(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  /* ---------- per-frame scene ---------- */
  const minute = Math.floor(engine.minuteOfDay / 2) * 2;
  const night = nightAt(engine.minuteOfDay);
  const counts: Record<TaskStatus, number> = { backlog: 0, assigned: 0, in_progress: 0, review: 0, done: 0 };
  for (const t of engine.tasks) counts[t.status]++;
  counts.backlog += counts.assigned;
  const boardKey = engine.tasks.map((t) => t.status[0] + t.type[0]).join('');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const board = useMemo(() => engine.tasks.map((t) => ({ status: t.status, type: t.type as TaskType })), [boardKey]);
  const hourBucket = Math.floor(engine.clock / 60);
  const throughput = useMemo(() => {
    const out = new Array<number>(8).fill(0);
    for (const c of engine.completions) {
      const b = hourBucket - Math.floor(c / 60);
      if (b >= 0 && b < 8) out[7 - b]++;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hourBucket, engine.completions.length]);
  const countsKey = `${counts.backlog}-${counts.in_progress}-${counts.review}-${counts.done}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableCounts = useMemo(() => counts, [countsKey]);

  const t = engine.time;
  const drawables: Drawable[] = [...staticDrawables];
  for (const f of monitors) {
    const owner = ownerByDesk.get(f.deskId!);
    const on = !!owner && (owner.status === 'working' || (owner.activity === 'desk' && !owner.path.length && night > 0.4));
    drawables.push({
      key: f.id,
      minX: f.x,
      maxX: f.x + f.w,
      minY: f.y,
      maxY: f.y + f.d,
      h: (f.z ?? 0) + f.h,
      z: f.z,
      bias: f.bias,
      node: <Monitor f={f} on={on} color={owner?.def.color ?? '#64748b'} />,
    });
  }
  for (const a of engine.agents) {
    const [sx, sy] = iso(a.pos.x, a.pos.y);
    const id = a.def.id;
    drawables.push({
      key: `agent-${id}`,
      minX: a.pos.x - 0.22,
      maxX: a.pos.x + 0.22,
      minY: a.pos.y - 0.22,
      maxY: a.pos.y + 0.22,
      h: 2.1,
      node: (
        <g
          transform={`translate(${sx.toFixed(1)},${sy.toFixed(1)})`}
          className="cursor-pointer"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(id);
          }}
          onPointerEnter={() => setHover(id)}
          onPointerLeave={() => setHover((h) => (h === id ? null : h))}
        >
          <rect x={-18} y={-78} width={36} height={82} fill="transparent" />
          <Robot
            def={a.def}
            facing={a.facing}
            status={a.status}
            seated={a.seated}
            walkPhase={a.walkPhase}
            t={t}
            energy={a.energy}
            talking={!!a.bubble && a.bubble.kind === 'say'}
            selected={selected === id}
          />
        </g>
      ),
    });
  }
  const sorted = depthSort(drawables);

  /* ---------- overlay: bubbles, status chips, name tags ---------- */
  const overlay = engine.agents.map((a) => {
    const id = a.def.id;
    const [sx, sy] = iso(a.pos.x, a.pos.y);
    const top = sy - (a.seated ? 78 : 86);
    const isSel = selected === id;
    const isHover = hover === id;
    const task = engine.task(a.taskId);
    const items: JSX.Element[] = [];

    if (a.bubble) {
      const raw = toBi(a.bubble.text)[lang];
      const think = a.bubble.kind === 'think';
      const text = clip(raw, isSel || isHover ? 34 : think ? 18 : 26);
      const fs = 11;
      const w = textWidth(text, fs) + 18;
      const h = 22;
      items.push(
        <g key="b" transform={`translate(${sx},${top - h - 6})`} className="bubble-in" style={{ pointerEvents: 'none' }}>
          {think ? (
            <>
              <rect x={-w / 2} y={0} width={w} height={h} rx={11} fill="rgba(15,17,30,0.88)" stroke={a.def.color} strokeOpacity={0.6} />
              <circle cx={-4} cy={h + 4} r={2.6} fill="rgba(15,17,30,0.88)" stroke={a.def.color} strokeOpacity={0.6} />
              <circle cx={-1} cy={h + 9} r={1.5} fill="rgba(15,17,30,0.88)" stroke={a.def.color} strokeOpacity={0.6} />
              <text x={0} y={15} textAnchor="middle" fontSize={fs} fill="#cbd5e1" fontStyle="italic">
                {text}
              </text>
            </>
          ) : (
            <>
              <path
                d={`M${-w / 2 + 10},0 h${w - 20} a10,10 0 0 1 10,10 v${h - 20} a10,10 0 0 1 -10,10 h${-(w / 2 - 16)} l-6,7 l-2,-7 h${-(w / 2 - 12)} a10,10 0 0 1 -10,-10 v${-(h - 20)} a10,10 0 0 1 10,-10 z`}
                fill="#f8fafc"
              />
              <rect x={-w / 2} y={0} width={4} height={h} rx={2} fill={a.def.color} />
              <text x={2} y={15} textAnchor="middle" fontSize={fs} fontWeight={600} fill="#0f172a">
                {text}
              </text>
            </>
          )}
        </g>,
      );
    } else {
      const chip = statusChip(a.status, a.energy);
      if (chip) {
        items.push(
          <g key="c" transform={`translate(${sx},${top - 12})`} style={{ pointerEvents: 'none' }}>
            <circle r={10} fill="rgba(12,14,26,0.9)" stroke={chip.color} strokeOpacity={0.7} />
            {a.status === 'working' && task && (
              <circle
                r={10}
                fill="none"
                stroke={a.def.color}
                strokeWidth={2.2}
                strokeDasharray={`${(task.progress * 62.8).toFixed(1)} 62.8`}
                transform="rotate(-90)"
                strokeLinecap="round"
              />
            )}
            {chip.glyph}
          </g>,
        );
      }
    }

    if (isSel || isHover) {
      const label = a.def.name;
      const role = a.def.role[lang];
      const w = Math.max(textWidth(label, 12), textWidth(role, 10)) + 22;
      items.push(
        <g key="n" transform={`translate(${sx},${sy + 12})`} style={{ pointerEvents: 'none' }}>
          <rect x={-w / 2} y={0} width={w} height={32} rx={9} fill="rgba(10,10,18,0.92)" stroke={a.def.color} strokeOpacity={0.8} />
          <text x={0} y={14} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff">
            {label}
          </text>
          <text x={0} y={26} textAnchor="middle" fontSize={10} fill={a.def.color}>
            {role}
          </text>
        </g>,
      );
    }
    return (
      <g key={id} opacity={selected && !isSel && !isHover ? 0.55 : 1}>
        {items}
      </g>
    );
  });

  const vb = `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`;
  return (
    <svg
      ref={svgRef}
      viewBox={vb}
      preserveAspectRatio="xMidYMid meet"
      className="absolute inset-0 h-full w-full select-none touch-none cursor-grab active:cursor-grabbing"
      onPointerDown={onPointerDown}
      role="img"
      aria-label="Isometric agent office"
    >
      <SceneDefs colors={AGENTS.map((a) => a.color)} />
      <RobotDefs defs={AGENTS} />
      <Floor night={night > 0.5 ? 1 : night > 0.15 ? 0.5 : 0} />
      <Walls minute={minute} counts={stableCounts} board={board} throughput={throughput} />
      {sorted.map((d) => (
        <g key={d.key}>{d.node}</g>
      ))}
      <g>{overlay}</g>
    </svg>
  );
}

function statusChip(status: AgentRT['status'], energy: number): { color: string; glyph: JSX.Element } | null {
  const txt = (s: string, c: string, fs = 9) => (
    <text y={3.2} textAnchor="middle" fontSize={fs} fontWeight={700} fill={c} fontFamily="var(--font-mono)">
      {s}
    </text>
  );
  switch (status) {
    case 'working':
      return { color: '#a78bfa', glyph: txt('</>', '#e2e8f0', 7.5) };
    case 'meeting':
      return {
        color: '#fbbf24',
        glyph: <path d="M-5,-4 h10 a2,2 0 0 1 2,2 v5 a2,2 0 0 1 -2,2 h-5 l-3,3 v-3 h-2 a2,2 0 0 1 -2,-2 v-5 a2,2 0 0 1 2,-2z" fill="#fbbf24" />,
      };
    case 'break':
      return {
        color: '#34d399',
        glyph: (
          <g fill="none" stroke="#34d399" strokeWidth={1.4}>
            <path d="M-5,-2 h8 v4 a4,4 0 0 1 -8,0 z" fill="#34d399" />
            <path d="M3,-1 a2,2 0 0 1 0,4" />
            <path d="M-2,-5 q1,-1.5 0,-3" opacity={0.7} />
          </g>
        ),
      };
    case 'reviewing':
      return {
        color: '#22d3ee',
        glyph: (
          <g fill="none" stroke="#22d3ee" strokeWidth={1.6}>
            <circle cx={-1} cy={-1} r={3.6} />
            <line x1={1.8} y1={1.8} x2={5} y2={5} strokeLinecap="round" />
          </g>
        ),
      };
    case 'assigning':
      return {
        color: '#a78bfa',
        glyph: (
          <g>
            <rect x={-4} y={-5} width={8} height={10} rx={1.5} fill="none" stroke="#c4b5fd" strokeWidth={1.4} />
            <line x1={-2} y1={-1} x2={2} y2={-1} stroke="#c4b5fd" strokeWidth={1.2} />
            <line x1={-2} y1={2} x2={2} y2={2} stroke="#c4b5fd" strokeWidth={1.2} />
          </g>
        ),
      };
    case 'thinking':
      return {
        color: '#94a3b8',
        glyph: (
          <g fill="#cbd5e1">
            <circle cx={-3.5} cy={0} r={1.3} className="dot-1" />
            <circle cx={0} cy={0} r={1.3} className="dot-2" />
            <circle cx={3.5} cy={0} r={1.3} className="dot-3" />
          </g>
        ),
      };
    case 'idle':
      return energy < 30 ? { color: '#f87171', glyph: txt('z', '#f87171', 10) } : null;
    default:
      return null;
  }
}
