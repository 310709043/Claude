'use client';

import { useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Battery,
  BatteryLow,
  Coins,
  Crosshair,
  Gauge,
  Maximize2,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  Send,
  Sparkles,
  Sun,
  Users,
  X,
  Zap,
  CheckCircle2,
  Clock,
  Activity as ActivityIcon,
  LayoutGrid,
} from 'lucide-react';
import type { Lang } from '@/lib/i18n';
import type { OfficeEngine } from '@/lib/office/engine';
import { fmt, toBi } from '@/lib/office/engine';
import { AGENTS, TYPE_META, classify } from '@/lib/office/content';
import type { AgentRT, Task, TaskStatus, TaskType } from '@/lib/office/types';
import { OUI, STATUS_META, TASK_STATUS_COLOR, compact, hhmm } from '@/lib/office/ui';
import { RobotHead } from './Robot';
import { nightAt } from './Room';

type T = <V>(b: { zh: V; en: V } | V) => V;

/* ------------------------------------------------------------------ */
/* Top bar                                                             */
/* ------------------------------------------------------------------ */

export function TopBar({
  engine,
  t,
  lang,
  onToggleLang,
  onTogglePause,
  onSpeed,
  onMeeting,
}: {
  engine: OfficeEngine;
  t: T;
  lang: Lang;
  onToggleLang: () => void;
  onTogglePause: () => void;
  onSpeed: (s: number) => void;
  onMeeting: () => void;
}) {
  const m = engine.minuteOfDay;
  const night = nightAt(m) > 0.5;
  const ev = eventLabel(engine, t);
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-bg/80 px-3 backdrop-blur-md sm:px-5">
      <Link
        href="/"
        className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-muted transition-colors hover:bg-panel hover:text-ink"
      >
        <ArrowLeft size={14} />
        <span className="hidden sm:inline">{t(OUI.back)}</span>
      </Link>
      <div className="h-6 w-px bg-border" />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="text-gradient text-sm font-bold tracking-tight sm:text-base">{OUI.title}</h1>
          <span className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 ${engine.paused ? '' : 'animate-ping'}`} />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
        </div>
        <p className="hidden truncate text-[11px] text-muted sm:block">{t(OUI.subtitle)}</p>
      </div>

      <div className="mx-auto hidden items-center gap-2 md:flex">
        <div className="flex items-center gap-2 rounded-full border border-border bg-panel/70 px-3 py-1.5 font-mono text-xs">
          {night ? <Moon size={14} className="text-indigo-300" /> : <Sun size={14} className="text-amber-300" />}
          <span className="text-muted">{fmt(OUI.day, { n: String(engine.day) })[lang]}</span>
          <span className="tabular-nums text-ink">{hhmm(m)}</span>
        </div>
        <div
          className={`rounded-full border px-3 py-1.5 text-xs ${
            engine.meeting ? 'border-amber-400/40 bg-amber-400/10 text-amber-200' : 'border-border bg-panel/50 text-muted'
          }`}
        >
          {ev}
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5 md:ml-0">
        <button
          onClick={onTogglePause}
          className="grid h-8 w-8 place-items-center rounded-full border border-border bg-panel/70 text-ink transition-colors hover:border-accent/60"
          aria-label={engine.paused ? t(OUI.play) : t(OUI.pause)}
          title={`${engine.paused ? t(OUI.play) : t(OUI.pause)} (Space)`}
        >
          {engine.paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
        <div className="hidden items-center rounded-full border border-border bg-panel/70 p-0.5 sm:flex" role="group" aria-label={t(OUI.speed)}>
          {[1, 2, 4, 8].map((s) => (
            <button
              key={s}
              onClick={() => onSpeed(s)}
              className={`rounded-full px-2 py-1 font-mono text-[11px] transition-colors ${
                engine.speed === s ? 'bg-gradient-to-r from-accent to-accent2 font-bold text-bg' : 'text-muted hover:text-ink'
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
        <button
          onClick={onMeeting}
          disabled={!!engine.meeting}
          className="hidden items-center gap-1.5 rounded-full border border-border bg-panel/70 px-3 py-1.5 text-xs text-ink transition-colors hover:border-amber-400/60 disabled:opacity-40 lg:flex"
        >
          <Users size={14} />
          {t(OUI.meeting)}
        </button>
        <button
          onClick={onToggleLang}
          className="h-8 rounded-full border border-border bg-panel/70 px-2.5 font-mono text-[11px] text-muted transition-colors hover:text-ink"
          aria-label="Toggle language"
        >
          {lang === 'zh' ? 'EN' : '中'}
        </button>
      </div>
    </header>
  );
}

function eventLabel(engine: OfficeEngine, t: T): string {
  const m = engine.meeting;
  if (m) {
    const name = m.kind === 'lunch' ? OUI.lunch : m.kind === 'standup' ? OUI.standup : m.kind === 'sync' ? OUI.sync : OUI.adhoc;
    return `● ${t(name)} · ~${hhmm(m.end)}`;
  }
  const min = engine.minuteOfDay;
  const events: [number, { zh: string; en: string }][] = [
    [570, OUI.standup],
    [720, OUI.lunch],
    [900, OUI.sync],
  ];
  const nx = events.find(([at]) => at > min);
  if (nx) return `${t(OUI.next)} · ${hhmm(nx[0])} ${t(nx[1])}`;
  return `${t(OUI.next)} · ${t(OUI.tomorrow)} 09:30 ${t(OUI.standup)}`;
}

/* ------------------------------------------------------------------ */
/* KPI strip                                                           */
/* ------------------------------------------------------------------ */

export function KpiStrip({ engine, t }: { engine: OfficeEngine; t: T }) {
  const working = engine.agents.filter((a) => a.status === 'working').length;
  const wip = engine.tasks.filter((x) => x.status === 'in_progress' || x.status === 'review' || x.status === 'assigned').length;
  const done = engine.tasks.filter((x) => x.status === 'done');
  const recent = done.slice(-10);
  const cycle = recent.length
    ? recent.reduce((s, x) => s + ((x.doneAt ?? 0) - x.createdAt), 0) / recent.length
    : 0;
  const items: [ReactNode, string, string, string][] = [
    [<Zap key="z" size={13} />, t(OUI.kpi.active), `${working}/${engine.agents.length}`, '#a78bfa'],
    [<Gauge key="g" size={13} />, t(OUI.kpi.wip), String(wip), '#60a5fa'],
    [<CheckCircle2 key="c" size={13} />, t(OUI.kpi.done), String(engine.completions.length), '#34d399'],
    [<Clock key="k" size={13} />, t(OUI.kpi.cycle), cycle ? `${Math.round(cycle)}m` : '—', '#fbbf24'],
    [<Coins key="t" size={13} />, t(OUI.kpi.tokens), compact(engine.tokens), '#22d3ee'],
  ];
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-2 pr-3 sm:left-4 sm:top-4">
      {items.map(([icon, label, value, color], i) => (
        <div
          key={i}
          className={`pointer-events-auto rounded-xl border border-white/10 bg-[#0b0c16]/75 px-3 py-2 shadow-lg shadow-black/30 backdrop-blur-md ${i > 2 ? 'hidden sm:block' : ''}`}
        >
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted">
            <span style={{ color }}>{icon}</span>
            {label}
          </div>
          <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums leading-none text-ink">{value}</div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scene controls                                                      */
/* ------------------------------------------------------------------ */

export function ZoomControls({
  onZoom,
  following,
  onStopFollow,
  t,
}: {
  onZoom: (d: 1 | -1 | 0) => void;
  following: AgentRT | null;
  onStopFollow: () => void;
  t: T;
}) {
  const btn = 'grid h-8 w-8 place-items-center text-muted transition-colors hover:bg-white/5 hover:text-ink';
  return (
    <div className="absolute bottom-24 right-3 z-10 flex flex-col items-end gap-2 sm:bottom-4 sm:right-4">
      {following && (
        <button
          onClick={onStopFollow}
          className="flex items-center gap-1.5 rounded-full border bg-[#0b0c16]/80 px-3 py-1.5 text-xs backdrop-blur-md"
          style={{ borderColor: `${following.def.color}80`, color: following.def.color }}
        >
          <Crosshair size={12} />
          {t(OUI.agent.following)} {following.def.name}
          <X size={12} className="text-muted" />
        </button>
      )}
      <div className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0b0c16]/80 backdrop-blur-md">
        <button className={btn} onClick={() => onZoom(1)} aria-label="Zoom in">
          <Plus size={15} />
        </button>
        <button className={btn} onClick={() => onZoom(-1)} aria-label="Zoom out">
          <Minus size={15} />
        </button>
        <button className={btn} onClick={() => onZoom(0)} aria-label="Reset view">
          <Maximize2 size={14} />
        </button>
      </div>
    </div>
  );
}

export function Legend({ t }: { t: T }) {
  const keys = ['working', 'meeting', 'break', 'reviewing', 'assigning', 'walking'] as const;
  return (
    <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden flex-col gap-1.5 rounded-xl border border-white/10 bg-[#0b0c16]/70 px-3 py-2.5 backdrop-blur-md xl:flex">
      <div className="text-[10px] uppercase tracking-wider text-muted">{t(OUI.legend)}</div>
      {keys.map((k) => (
        <div key={k} className="flex items-center gap-2 text-[11px] text-ink/80">
          <span className="h-2 w-2 rounded-full" style={{ background: STATUS_META[k].color }} />
          {t(STATUS_META[k].label)}
        </div>
      ))}
      <div className="mt-1 max-w-[150px] text-[10px] leading-snug text-muted">{t(OUI.hint)}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Command bar                                                         */
/* ------------------------------------------------------------------ */

export function CommandBar({
  t,
  lang,
  value,
  onChange,
  target,
  onTarget,
  onSubmit,
  flash,
}: {
  t: T;
  lang: Lang;
  value: string;
  onChange: (v: string) => void;
  target: string;
  onTarget: (v: string) => void;
  onSubmit: () => void;
  flash: string | null;
}) {
  const [focus, setFocus] = useState(false);
  const detected = value.trim() ? classify(value) : null;
  return (
    <div className="absolute inset-x-3 bottom-3 z-10 mx-auto max-w-2xl sm:bottom-5">
      {flash && (
        <div className="mx-auto mb-2 w-fit rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-200 backdrop-blur-md animate-fade-up">
          {flash}
        </div>
      )}
      {focus && !value && (
        <div className="mb-2 flex flex-wrap justify-center gap-1.5">
          {OUI.cmd.ideas.map((idea, i) => (
            <button
              key={i}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(idea[lang]);
              }}
              className="rounded-full border border-white/10 bg-[#0b0c16]/80 px-3 py-1 text-xs text-ink/80 backdrop-blur-md transition-colors hover:border-accent/60 hover:text-ink"
            >
              {idea[lang]}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="glow-ring flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0b0c16]/85 p-1.5 pl-3 backdrop-blur-xl"
      >
        <Sparkles size={16} className="shrink-0 text-accent" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          maxLength={80}
          placeholder={t(OUI.cmd.placeholder)}
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink placeholder:text-muted/70 focus:outline-none"
          aria-label={t(OUI.cmd.placeholder)}
        />
        {detected && (
          <span
            className="hidden shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium sm:inline"
            style={{ background: `${TYPE_META[detected].color}22`, color: TYPE_META[detected].color }}
          >
            {t(OUI.cmd.detected)} · {t(TYPE_META[detected].label)}
          </span>
        )}
        <select
          value={target}
          onChange={(e) => onTarget(e.target.value)}
          className="hidden h-9 shrink-0 rounded-xl border border-white/10 bg-panel px-2 text-xs text-ink focus:outline-none sm:block"
          aria-label="Assignee"
        >
          <option value="">{t(OUI.cmd.auto)}</option>
          {AGENTS.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} · {t(a.role)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!value.trim()}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent to-accent2 px-3 text-sm font-semibold text-bg transition-opacity disabled:opacity-40"
        >
          <Send size={14} />
          <span className="hidden sm:inline">{t(OUI.cmd.send)}</span>
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sidebar                                                             */
/* ------------------------------------------------------------------ */

export type Tab = 'team' | 'board' | 'activity';

export function Sidebar({
  engine,
  t,
  lang,
  tab,
  onTab,
  selected,
  onSelect,
  follow,
  onFollow,
  onAssign,
}: {
  engine: OfficeEngine;
  t: T;
  lang: Lang;
  tab: Tab;
  onTab: (t: Tab) => void;
  selected: string | null;
  onSelect: (id: string | null) => void;
  follow: string | null;
  onFollow: (id: string | null) => void;
  onAssign: (id: string) => void;
}) {
  const tabs: [Tab, ReactNode, string][] = [
    ['team', <Users key="u" size={14} />, t(OUI.tabs.team)],
    ['board', <LayoutGrid key="b" size={14} />, t(OUI.tabs.board)],
    ['activity', <ActivityIcon key="a" size={14} />, t(OUI.tabs.activity)],
  ];
  const sel = selected ? engine.agent(selected) : null;
  return (
    <aside className="flex min-h-0 w-full flex-col border-t border-border bg-[#0b0c15]/90 lg:w-[380px] lg:shrink-0 lg:border-l lg:border-t-0">
      <div className="flex shrink-0 gap-1 border-b border-border p-2">
        {tabs.map(([id, icon, label]) => (
          <button
            key={id}
            onClick={() => onTab(id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
              tab === id ? 'bg-panel text-ink shadow-inner shadow-black/40' : 'text-muted hover:text-ink'
            }`}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {tab === 'team' &&
          (sel ? (
            <AgentDetail
              a={sel}
              engine={engine}
              t={t}
              lang={lang}
              onBack={() => onSelect(null)}
              following={follow === sel.def.id}
              onFollow={() => onFollow(follow === sel.def.id ? null : sel.def.id)}
              onAssign={() => onAssign(sel.def.id)}
            />
          ) : (
            <Roster engine={engine} t={t} onSelect={(id) => onSelect(id)} />
          ))}
        {tab === 'board' && <Board engine={engine} t={t} onSelect={onSelect} />}
        {tab === 'activity' && <ActivityFeed engine={engine} lang={lang} t={t} onSelect={onSelect} />}
      </div>
    </aside>
  );
}

function StatusPill({ a, t }: { a: AgentRT; t: T }) {
  const m = STATUS_META[a.status];
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
      style={{ background: `${m.color}1f`, color: m.color }}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${a.status === 'working' ? 'animate-pulse' : ''}`} style={{ background: m.color }} />
      {t(m.label)}
    </span>
  );
}

function Bar({ value, color, className = '' }: { value: number; color: string; className?: string }) {
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-white/5 ${className}`}>
      <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${Math.round(value * 100)}%`, background: color }} />
    </div>
  );
}

function Roster({ engine, t, onSelect }: { engine: OfficeEngine; t: T; onSelect: (id: string) => void }) {
  return (
    <ul className="space-y-1.5">
      {engine.agents.map((a) => {
        const task = engine.task(a.taskId);
        return (
          <li key={a.def.id}>
            <button
              onClick={() => onSelect(a.def.id)}
              className="group flex w-full items-center gap-3 rounded-xl border border-transparent bg-panel/40 p-2.5 text-left transition-all hover:border-white/10 hover:bg-panel"
            >
              <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: `${a.def.color}1a` }}>
                <RobotHead def={a.def} size={30} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{a.def.name}</span>
                  <span className="truncate text-[11px] text-muted">{t(a.def.role)}</span>
                  <span className="ml-auto">
                    <StatusPill a={a} t={t} />
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-[11px] text-ink/70">
                    {task ? t(toBi(task.title)) : <span className="text-muted">—</span>}
                  </span>
                  <EnergyIcon e={a.energy} />
                </div>
                {task && <Bar value={task.progress} color={a.def.color} className="mt-1.5" />}
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function EnergyIcon({ e }: { e: number }) {
  const low = e < 25;
  return (
    <span className={`flex shrink-0 items-center gap-0.5 font-mono text-[10px] ${low ? 'text-rose-400' : 'text-muted'}`}>
      {low ? <BatteryLow size={13} /> : <Battery size={13} />}
      {Math.round(e)}%
    </span>
  );
}

function AgentDetail({
  a,
  engine,
  t,
  lang,
  onBack,
  following,
  onFollow,
  onAssign,
}: {
  a: AgentRT;
  engine: OfficeEngine;
  t: T;
  lang: Lang;
  onBack: () => void;
  following: boolean;
  onFollow: () => void;
  onAssign: () => void;
}) {
  const task = engine.task(a.taskId);
  const pending = engine.tasks.filter((x) => x.assignee === a.def.id && x.status === 'review').length;
  return (
    <div className="space-y-3">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-muted hover:text-ink">
        <ArrowLeft size={12} /> {t(OUI.agent.back)}
      </button>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 p-4" style={{ background: `linear-gradient(135deg, ${a.def.color}26, transparent 60%)` }}>
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full blur-2xl" style={{ background: `${a.def.color}33` }} />
        <div className="relative flex items-center gap-3">
          <div className="grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-black/30">
            <RobotHead def={a.def} size={44} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">{a.def.name}</h2>
              <StatusPill a={a} t={t} />
            </div>
            <div className="text-xs" style={{ color: a.def.color }}>
              {t(a.def.role)}
            </div>
          </div>
        </div>
        <p className="relative mt-3 text-xs leading-relaxed text-ink/75">{t(a.def.bio)}</p>
        <div className="relative mt-3 flex gap-2">
          <button
            onClick={onFollow}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition-colors ${
              following ? 'border-transparent text-bg' : 'border-white/10 text-ink hover:bg-white/5'
            }`}
            style={following ? { background: a.def.color } : undefined}
          >
            <Crosshair size={12} />
            {following ? t(OUI.agent.following) : t(OUI.agent.follow)}
          </button>
          <button onClick={onAssign} className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-ink transition-colors hover:bg-white/5">
            <Sparkles size={12} />
            {fmt(OUI.agent.assign, { a: a.def.name })[lang]}
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-white/5 bg-panel/50 p-3">
        <div className="mb-2 text-[10px] uppercase tracking-wider text-muted">{t(OUI.agent.current)}</div>
        {task ? (
          <>
            <div className="flex items-start gap-2">
              <TypeChip type={task.type} t={t} />
              <span className="text-sm font-medium leading-snug">{t(toBi(task.title))}</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Bar value={task.progress} color={a.def.color} className="flex-1" />
              <span className="font-mono text-[11px] tabular-nums text-muted">{Math.round(task.progress * 100)}%</span>
            </div>
          </>
        ) : (
          <p className="text-xs text-muted">{t(OUI.agent.none)}</p>
        )}
        {pending > 0 && (
          <p className="mt-2 text-[11px] text-amber-300/80">
            {pending} × {t(OUI.board.review)}
          </p>
        )}
      </section>

      <div className="grid grid-cols-3 gap-2">
        <Stat label={t(OUI.agent.battery)} value={`${Math.round(a.energy)}%`} color={a.energy < 25 ? '#fb7185' : '#4ade80'}>
          <Bar value={a.energy / 100} color={a.energy < 25 ? '#fb7185' : '#4ade80'} className="mt-1.5" />
        </Stat>
        <Stat label={t(OUI.agent.shipped)} value={String(a.done)} color="#34d399" />
        <Stat label={t(OUI.agent.tokens)} value={compact(a.tokens)} color="#22d3ee" />
      </div>

      <section className="rounded-xl border border-white/5 bg-panel/50 p-3">
        <div className="mb-2 text-[10px] uppercase tracking-wider text-muted">{t(OUI.agent.skills)}</div>
        <div className="flex flex-wrap gap-1.5">
          {a.def.skills.map((s) => (
            <TypeChip key={s} type={s} t={t} />
          ))}
        </div>
        <div className="mb-2 mt-3 text-[10px] uppercase tracking-wider text-muted">{t(OUI.agent.tools)}</div>
        <div className="flex flex-wrap gap-1.5">
          {a.def.tools.map((s) => (
            <span key={s} className="rounded-md border border-white/10 bg-black/20 px-2 py-0.5 font-mono text-[10px] text-ink/80">
              {s}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-white/5 bg-panel/50 p-3">
        <div className="mb-2 text-[10px] uppercase tracking-wider text-muted">{t(OUI.agent.thoughts)}</div>
        {a.thoughts.length ? (
          <ol className="space-y-1.5">
            {a.thoughts.slice(0, 8).map((th, i) => (
              <li key={`${th.t}-${i}`} className="flex gap-2 text-[11px]" style={{ opacity: 1 - i * 0.09 }}>
                <span className="shrink-0 font-mono text-muted">{hhmm(th.t)}</span>
                <span className="text-ink/80">{th.text[lang]}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-xs text-muted">{t(OUI.agent.noThoughts)}</p>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, color, children }: { label: string; value: string; color: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-white/5 bg-panel/50 p-2.5">
      <div className="truncate text-[10px] text-muted">{label}</div>
      <div className="font-mono text-base font-semibold tabular-nums" style={{ color }}>
        {value}
      </div>
      {children}
    </div>
  );
}

function TypeChip({ type, t }: { type: TaskType; t: T }) {
  const m = TYPE_META[type];
  return (
    <span className="inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: `${m.color}1f`, color: m.color }}>
      {t(m.label)}
    </span>
  );
}

/* ---------- board ---------- */

function Board({ engine, t, onSelect }: { engine: OfficeEngine; t: T; onSelect: (id: string) => void }) {
  const cols: [TaskStatus, Task[]][] = [
    ['backlog', engine.tasks.filter((x) => x.status === 'backlog' || x.status === 'assigned')],
    ['in_progress', engine.tasks.filter((x) => x.status === 'in_progress')],
    ['review', engine.tasks.filter((x) => x.status === 'review')],
    ['done', engine.tasks.filter((x) => x.status === 'done').slice(-8).reverse()],
  ];
  return (
    <div className="space-y-4">
      {cols.map(([status, list]) => (
        <section key={status}>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: TASK_STATUS_COLOR[status] }} />
            <span className="text-xs font-semibold">{t(OUI.board[status as keyof typeof OUI.board] as { zh: string; en: string })}</span>
            <span className="rounded-full bg-white/5 px-1.5 font-mono text-[10px] text-muted">
              {status === 'done' ? engine.tasks.filter((x) => x.status === 'done').length : list.length}
            </span>
          </div>
          {list.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-3 text-center text-[11px] text-muted">{t(OUI.board.empty)}</div>
          ) : (
            <ul className="space-y-1.5">
              {list.map((task) => (
                <TaskCard key={task.id} task={task} engine={engine} t={t} onSelect={onSelect} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function TaskCard({ task, engine, t, onSelect }: { task: Task; engine: OfficeEngine; t: T; onSelect: (id: string) => void }) {
  const who = task.assignee ? engine.agent(task.assignee) : task.lock ? engine.agent(task.lock) : null;
  return (
    <li>
      <button
        onClick={() => who && onSelect(who.def.id)}
        className={`w-full rounded-xl border bg-panel/50 p-2.5 text-left transition-colors hover:bg-panel ${
          task.fromUser ? 'border-accent/40' : 'border-white/5'
        } ${task.status === 'done' ? 'opacity-70' : ''}`}
      >
        <div className="flex items-center gap-1.5">
          <TypeChip type={task.type} t={t} />
          <span className="font-mono text-[10px] text-muted">{task.id}</span>
          {task.fromUser && <span className="rounded bg-accent/20 px-1.5 text-[9px] font-semibold text-violet-200">{t(OUI.board.yours)}</span>}
          {task.rework && task.status !== 'done' && <span className="rounded bg-amber-400/15 px-1.5 text-[9px] font-semibold text-amber-200">{t(OUI.board.rework)}</span>}
          <span className="ml-auto flex items-center gap-1 text-[10px] text-muted">
            {who ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: who.def.color }} />
                {who.def.name}
              </>
            ) : (
              t(OUI.board.unassigned)
            )}
          </span>
        </div>
        <div className={`mt-1.5 text-[13px] leading-snug ${task.status === 'done' ? 'line-through decoration-white/20' : ''}`}>{t(toBi(task.title))}</div>
        {(task.status === 'in_progress' || task.status === 'review') && (
          <Bar value={task.progress} color={who?.def.color ?? '#60a5fa'} className="mt-2" />
        )}
      </button>
    </li>
  );
}

/* ---------- activity ---------- */

function ActivityFeed({ engine, lang, t, onSelect }: { engine: OfficeEngine; lang: Lang; t: T; onSelect: (id: string) => void }) {
  const colorOf = useMemo(() => Object.fromEntries(AGENTS.map((a) => [a.id, a.color])), []);
  const kindColor: Record<string, string> = { meeting: '#fbbf24', system: '#64748b', user: '#a78bfa', break: '#34d399' };
  if (!engine.logs.length) return <p className="text-xs text-muted">{t(OUI.emptyLog)}</p>;
  return (
    <ol className="relative space-y-0.5 before:absolute before:bottom-2 before:left-[50px] before:top-2 before:w-px before:bg-white/5">
      {engine.logs.slice(0, 60).map((l) => {
        const c = l.agentId ? colorOf[l.agentId] : kindColor[l.kind] ?? '#64748b';
        return (
          <li key={l.id}>
            <button
              onClick={() => l.agentId && onSelect(l.agentId)}
              className="flex w-full items-start gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-white/5"
            >
              <span className="w-9 shrink-0 pt-px font-mono text-[10px] tabular-nums text-muted">{hhmm(l.t)}</span>
              <span className="relative mt-1 h-2 w-2 shrink-0 rounded-full ring-2 ring-[#0b0c15]" style={{ background: c }} />
              <span className={`text-[12px] leading-snug ${l.kind === 'user' ? 'text-violet-200' : 'text-ink/80'}`}>{l.text[lang]}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
