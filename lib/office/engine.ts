/**
 * Office simulation: a small agent-based model with tasks, an orchestrator
 * that routes work, a reviewer that gates quality, meetings, lunch and
 * battery breaks. Pure TypeScript, no React — the UI reads it every frame.
 */
import type { Bi } from '@/lib/i18n';
import {
  AGENTS,
  LINES,
  ORCHESTRATOR,
  REVIEWER,
  TASK_POOL,
  THOUGHTS,
  classify,
} from './content';
import { BREAK_SPOTS, MEETING_SEATS, WANDER_SPOTS, deskById } from './layout';
import { findPath } from './pathfinding';
import type {
  Activity,
  AgentRT,
  Facing,
  LogEntry,
  LogKind,
  MeetingState,
  Spot,
  Task,
  TaskType,
  Text,
  Vec,
} from './types';

/** sim minutes per real second at 1× */
const MIN_PER_SEC = 2;
const WALK_SPEED = 2.3;
const LUNCH = [12 * 60, 12 * 60 + 40];
const STANDUP = 9 * 60 + 30;
const SYNC = 15 * 60;
const MEETING_LEN = 36;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const toBi = (t: Text): Bi => (typeof t === 'string' ? { zh: t, en: t } : t);

export function fmt(tpl: Bi, vars: Record<string, Text>): Bi {
  let zh = tpl.zh;
  let en = tpl.en;
  for (const [k, v] of Object.entries(vars)) {
    const b = toBi(v);
    zh = zh.split(`{${k}}`).join(b.zh);
    en = en.split(`{${k}}`).join(b.en);
  }
  return { zh, en };
}

function facingFrom(dx: number, dy: number, fallback: Facing): Facing {
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return fallback;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'px' : 'nx';
  return dy > 0 ? 'py' : 'ny';
}

export class OfficeEngine {
  /** absolute sim minutes since Day 1 00:00 */
  clock = 9 * 60 + 8;
  /** accumulated scaled seconds (drives bubbles/animation) */
  time = 0;
  speed = 1;
  paused = false;
  autopilot = true;
  agents: AgentRT[];
  tasks: Task[] = [];
  logs: LogEntry[] = [];
  meeting: MeetingState | null = null;
  tokens = 0;
  completions: number[] = [];
  private seq = 0;
  private logSeq = 0;
  private nextTaskIn = 6;
  private lastStandup = 0;
  private lastSync = 0;
  private lastLunch = 0;

  constructor() {
    this.agents = AGENTS.map((def) => {
      const desk = deskById(def.deskId);
      return {
        def,
        pos: { ...desk.seat.pos },
        facing: desk.seat.facing,
        seated: true,
        path: [],
        goal: null,
        activity: 'desk' as Activity,
        status: 'idle',
        timer: 0,
        energy: rand(55, 100),
        walkPhase: Math.random() * 10,
        thoughtIn: rand(1, 4),
        wanderIn: rand(6, 20),
        done: 0,
        tokens: Math.floor(rand(8, 40)) * 1000,
        thoughts: [],
      };
    });
    this.tokens = this.agents.reduce((s, a) => s + a.tokens, 0);
    this.seed();
  }

  /* ------------------------------------------------------------------ */
  /* public API                                                          */
  /* ------------------------------------------------------------------ */

  get day() {
    return Math.floor(this.clock / 1440) + 1;
  }
  get minuteOfDay() {
    return this.clock % 1440;
  }

  agent(id: string) {
    return this.agents.find((a) => a.def.id === id)!;
  }
  task(id?: string) {
    return id ? this.tasks.find((t) => t.id === id) : undefined;
  }

  addUserTask(title: string, type?: TaskType, lock?: string) {
    const clean = title.trim().slice(0, 80);
    if (!clean) return;
    const t = this.createTask(clean, type ?? classify(clean), true);
    if (lock) t.lock = lock;
    this.log({ zh: `你提交了需求：「${clean}」`, en: `You submitted: "${clean}"` }, 'user');
    const atlas = this.agent(ORCHESTRATOR);
    this.say(atlas, this.meeting ? LINES.afterMeeting : LINES.newRequest, 2.6);
    return t;
  }

  callMeeting() {
    if (this.meeting) return;
    this.startMeeting('manual');
  }

  /* ------------------------------------------------------------------ */
  /* main loop                                                           */
  /* ------------------------------------------------------------------ */

  tick(realDt: number) {
    if (this.paused) return;
    const dt = Math.min(realDt, 0.1) * this.speed;
    this.time += dt;
    this.clock += dt * MIN_PER_SEC;

    this.schedule();
    this.generateWork(dt);
    if (this.meeting) this.runMeeting(dt);
    for (const a of this.agents) this.step(a, dt);
  }

  private schedule() {
    const m = this.minuteOfDay;
    const day = this.day;
    if (this.meeting) {
      if (this.clock >= this.meeting.end) this.endMeeting();
      return;
    }
    if (m >= STANDUP && m < STANDUP + 20 && this.lastStandup < day) {
      this.lastStandup = day;
      this.startMeeting('standup');
    } else if (m >= LUNCH[0] && m < LUNCH[1] - 10 && this.lastLunch < day) {
      this.lastLunch = day;
      this.startMeeting('lunch');
    } else if (m >= SYNC && m < SYNC + 20 && this.lastSync < day) {
      this.lastSync = day;
      this.startMeeting('sync');
    }
  }

  private generateWork(dt: number) {
    if (!this.autopilot) return;
    this.nextTaskIn -= dt;
    if (this.nextTaskIn > 0) return;
    this.nextTaskIn = rand(9, 16);
    const open = this.tasks.filter((t) => t.status !== 'done').length;
    if (open >= 8) return;
    const types = Object.keys(TASK_POOL) as TaskType[];
    const type = pick(types.filter((t) => t !== 'planning' || Math.random() < 0.3));
    const openTitles = new Set(this.tasks.filter((t) => t.status !== 'done').map((t) => toBi(t.title).en));
    const options = TASK_POOL[type].filter((b) => !openTitles.has(b.en));
    if (!options.length) return;
    const title = pick(options);
    this.createTask(title, type, false);
    this.log(fmt({ zh: '新需求進來：「{t}」', en: 'New request: "{t}"' }, { t: title }), 'system');
  }

  /* ------------------------------------------------------------------ */
  /* per-agent behaviour                                                 */
  /* ------------------------------------------------------------------ */

  private step(a: AgentRT, dt: number) {
    if (a.bubble && a.bubble.until < this.time) a.bubble = undefined;

    // walking
    if (a.path.length) {
      this.walk(a, dt);
      a.status = 'walking';
      return;
    }
    if (a.goal) {
      a.pos = { ...a.goal.pos };
      a.facing = a.goal.facing;
      a.seated = a.goal.seated;
      a.goal = null;
      this.arrive(a);
    }

    switch (a.activity) {
      case 'desk':
        this.atDesk(a, dt);
        break;
      case 'meeting':
        a.status = 'meeting';
        break;
      case 'lunch':
        a.status = 'break';
        a.energy = Math.min(100, a.energy + 6 * dt);
        if (Math.random() < dt * 0.05) this.say(a, pick(LINES.lunch), 2.4);
        break;
      case 'break':
        a.status = 'break';
        a.energy = Math.min(100, a.energy + 14 * dt);
        a.timer -= dt;
        if (a.timer <= 0 && a.energy >= 95) this.goDesk(a);
        break;
      case 'review':
        a.status = 'reviewing';
        a.timer -= dt;
        if (a.timer <= 0) this.finishReview(a);
        break;
      case 'handoff':
        a.status = 'assigning';
        a.timer -= dt;
        if (a.timer <= 0) this.finishHandoff(a);
        break;
      case 'wander':
        a.status = 'thinking';
        a.timer -= dt;
        if (a.timer <= 0) this.goDesk(a);
        break;
    }
  }

  private walk(a: AgentRT, dt: number) {
    let budget = WALK_SPEED * dt;
    a.walkPhase += dt * 11;
    while (budget > 0 && a.path.length) {
      const target = a.path[0];
      const dx = target.x - a.pos.x;
      const dy = target.y - a.pos.y;
      const dist = Math.hypot(dx, dy);
      a.facing = facingFrom(dx, dy, a.facing);
      if (dist <= budget) {
        a.pos = { ...target };
        a.path.shift();
        budget -= dist;
      } else {
        a.pos = { x: a.pos.x + (dx / dist) * budget, y: a.pos.y + (dy / dist) * budget };
        budget = 0;
      }
    }
  }

  private atDesk(a: AgentRT, dt: number) {
    const isLead = a.def.id === ORCHESTRATOR;
    const isReviewer = a.def.id === REVIEWER;

    // 1. orchestrator: route work before doing own work
    if (isLead && this.routeWork(a)) return;
    // 2. reviewers: pending reviews first
    if ((isReviewer || isLead) && this.startReview(a)) return;

    // 3. battery
    if (a.energy < 18) {
      const spot = this.freeSpot(BREAK_SPOTS);
      if (spot) {
        a.spotId = spot.id;
        a.activity = 'break';
        a.timer = rand(5, 8);
        this.say(a, LINES.lowBattery, 2.2);
        this.log(fmt({ zh: '{a} 去休息室充電', en: '{a} went to recharge' }, { a: a.def.name }), 'break', a.def.id);
        this.goTo(a, spot);
        return;
      }
    }

    const task = this.task(a.taskId);
    if (task && task.status === 'in_progress') {
      a.status = 'working';
      const skill = a.def.primary === task.type ? 1.25 : a.def.skills.includes(task.type) ? 1 : 0.75;
      const vigor = 0.65 + 0.35 * (a.energy / 100);
      task.progress = Math.min(1, task.progress + (dt * skill * vigor) / task.effort);
      a.energy = Math.max(0, a.energy - dt * rand(0.9, 1.5));
      const tk = Math.floor(rand(40, 140) * dt * 10);
      a.tokens += tk;
      this.tokens += tk;
      a.thoughtIn -= dt;
      if (a.thoughtIn <= 0) {
        a.thoughtIn = rand(4, 7);
        const th = fmt(pick(THOUGHTS[task.type]), { t: task.title });
        a.thoughts.unshift({ t: this.clock, text: th });
        a.thoughts.length = Math.min(a.thoughts.length, 12);
        this.think(a, th, 2.6);
      }
      if (task.progress >= 1) this.submit(a, task);
      return;
    }

    a.status = 'idle';
    a.energy = Math.min(100, a.energy + dt * 0.6);
    if (!isLead) {
      a.wanderIn -= dt;
      if (a.wanderIn <= 0) {
        a.wanderIn = rand(14, 30);
        const spot = this.freeSpot(WANDER_SPOTS);
        if (spot) {
          a.activity = 'wander';
          a.spotId = spot.id;
          a.timer = rand(3.5, 6);
          this.goTo(a, spot);
        }
      }
    }
  }

  /* ---------- orchestration ---------- */

  private busy(id: string) {
    return this.tasks.some(
      (t) => t.assignee === id && (t.status === 'assigned' || t.status === 'in_progress'),
    );
  }

  private chooseAssignee(task: Task): string | undefined {
    if (task.lock) return this.busy(task.lock) ? undefined : task.lock;
    let best: string | undefined;
    let bestScore = 0;
    for (const a of this.agents) {
      const id = a.def.id;
      if (id === ORCHESTRATOR && task.type !== 'planning') continue;
      if (this.busy(id)) continue;
      let s = a.def.primary === task.type ? 3 : a.def.skills.includes(task.type) ? 2 : 0;
      if (task.prefer === id) s += 2;
      if (s === 0 && this.clock - task.createdAt > 50 && id !== ORCHESTRATOR) s = 0.5;
      s += Math.random() * 0.2;
      if (s > bestScore) {
        bestScore = s;
        best = id;
      }
    }
    return bestScore >= 0.5 ? best : undefined;
  }

  /** Returns true if the orchestrator left its desk to hand off a task. */
  private routeWork(atlas: AgentRT): boolean {
    // pending handoff (e.g. interrupted by a meeting)
    let task = this.tasks.find((t) => t.status === 'assigned');
    if (!task) {
      const backlog = this.tasks
        .filter((t) => t.status === 'backlog')
        .sort((x, y) => Number(!!y.fromUser) - Number(!!x.fromUser) || x.createdAt - y.createdAt);
      for (const t of backlog) {
        const who = this.chooseAssignee(t);
        if (!who) continue;
        t.status = 'assigned';
        t.assignee = who;
        const name = this.agent(who).def.name;
        this.log(
          fmt({ zh: 'Atlas 將「{t}」指派給 {b}', en: 'Atlas assigned "{t}" to {b}' }, { t: t.title, b: name }),
          'task',
          ORCHESTRATOR,
        );
        task = t;
        break;
      }
    }
    if (!task || !task.assignee) return false;

    if (task.assignee === ORCHESTRATOR) {
      this.startTask(atlas, task);
      return false;
    }
    const target = this.agent(task.assignee);
    const desk = deskById(target.def.deskId);
    atlas.activity = 'handoff';
    atlas.visitTaskId = task.id;
    atlas.timer = 1.8;
    this.goTo(atlas, desk.visit);
    return true;
  }

  private finishHandoff(atlas: AgentRT) {
    const task = this.task(atlas.visitTaskId);
    atlas.visitTaskId = undefined;
    if (task && task.status === 'assigned' && task.assignee) {
      const target = this.agent(task.assignee);
      this.startTask(target, task);
      this.say(target, LINES.received, 2.2);
    }
    this.goDesk(atlas);
  }

  private startTask(a: AgentRT, task: Task) {
    task.status = 'in_progress';
    task.startedAt = task.startedAt ?? this.clock;
    a.taskId = task.id;
    a.thoughtIn = rand(1.5, 3);
    this.log(fmt({ zh: '{b} 開始處理「{t}」', en: '{b} started "{t}"' }, { b: a.def.name, t: task.title }), 'task', a.def.id);
  }

  private submit(a: AgentRT, task: Task) {
    task.status = 'review';
    task.reviewer = a.def.id === REVIEWER ? ORCHESTRATOR : REVIEWER;
    task.reviewing = false;
    a.taskId = undefined;
    this.say(a, LINES.submitted, 2.4);
    this.log(
      fmt(
        { zh: '{b} 完成「{t}」，送交 {r} 審查', en: '{b} finished "{t}" → review by {r}' },
        { b: a.def.name, t: task.title, r: this.agent(task.reviewer).def.name },
      ),
      'task',
      a.def.id,
    );
  }

  private startReview(r: AgentRT): boolean {
    const task = this.tasks.find((t) => t.status === 'review' && t.reviewer === r.def.id && !t.reviewing);
    if (!task || !task.assignee) return false;
    task.reviewing = true;
    r.activity = 'review';
    r.visitTaskId = task.id;
    r.timer = rand(3, 4.5);
    const desk = deskById(this.agent(task.assignee).def.deskId);
    this.goTo(r, desk.visit);
    return true;
  }

  private finishReview(r: AgentRT) {
    const task = this.task(r.visitTaskId);
    r.visitTaskId = undefined;
    if (task && task.status === 'review') {
      task.reviewing = false;
      const author = task.assignee ? this.agent(task.assignee) : undefined;
      if (task.rework || Math.random() < 0.8) {
        task.status = 'done';
        task.doneAt = this.clock;
        this.completions.push(this.clock);
        if (author) author.done++;
        this.say(r, LINES.approve, 2.4);
        this.log(fmt({ zh: '{r} 核准「{t}」✓', en: '{r} approved "{t}" ✓' }, { r: r.def.name, t: task.title }), 'review', r.def.id);
      } else {
        task.status = 'backlog';
        task.rework = true;
        task.progress = 0.6;
        task.prefer = task.assignee;
        task.assignee = undefined;
        this.say(r, LINES.reject, 2.4);
        this.log(
          fmt({ zh: '{r} 退回「{t}」要求修改', en: '{r} requested changes on "{t}"' }, { r: r.def.name, t: task.title }),
          'review',
          r.def.id,
        );
      }
    }
    this.goDesk(r);
  }

  /* ---------- meetings & lunch ---------- */

  private startMeeting(kind: MeetingState['kind']) {
    const lunch = kind === 'lunch';
    const len = lunch ? LUNCH[1] - this.minuteOfDay : MEETING_LEN;
    this.meeting = { kind, start: this.clock, end: this.clock + len, speakerIn: 3.5, openerSaid: false };
    this.releaseVisits();
    const free = [...BREAK_SPOTS];
    this.agents.forEach((a, i) => {
      a.spotId = undefined;
      if (lunch) {
        const spot = free.splice(Math.floor(Math.random() * free.length), 1)[0];
        a.activity = 'lunch';
        a.spotId = spot.id;
        this.goTo(a, spot);
      } else {
        a.activity = 'meeting';
        this.goTo(a, MEETING_SEATS[i % MEETING_SEATS.length]);
      }
    });
    const text: Bi = lunch
      ? { zh: '午餐時間，大家到休息室充電', en: 'Lunch — everyone recharges in the lounge' }
      : kind === 'standup'
        ? { zh: '每日站會開始', en: 'Daily standup started' }
        : kind === 'sync'
          ? { zh: '下午同步會議開始', en: 'Afternoon sync started' }
          : { zh: '臨時會議開始', en: 'Ad-hoc meeting started' };
    this.log(text, 'meeting');
  }

  private runMeeting(dt: number) {
    const m = this.meeting!;
    if (m.kind === 'lunch') return;
    const seated = this.agents.filter((a) => a.activity === 'meeting' && !a.path.length && !a.goal);
    if (seated.length < this.agents.length - 1) return;
    m.speakerIn -= dt;
    if (m.speakerIn > 0) return;
    m.speakerIn = rand(2.4, 3.4);
    if (!m.openerSaid) {
      m.openerSaid = true;
      const open = m.kind === 'standup' ? LINES.standupOpen : m.kind === 'sync' ? LINES.syncOpen : LINES.manualOpen;
      this.say(this.agent(ORCHESTRATOR), open, 2.6);
      return;
    }
    const speaker = pick(seated.filter((a) => a.def.id !== ORCHESTRATOR));
    if (speaker) this.say(speaker, pick(LINES.meeting), 2.6);
  }

  private endMeeting() {
    const m = this.meeting!;
    this.meeting = null;
    if (m.kind !== 'lunch') this.say(this.agent(ORCHESTRATOR), LINES.meetingClose, 2.4);
    this.log(
      m.kind === 'lunch' ? { zh: '午休結束，回到座位', en: 'Lunch over, back to desks' } : { zh: '會議結束', en: 'Meeting ended' },
      'meeting',
    );
    this.agents.forEach((a, i) => {
      a.timer = i * 0.25;
      this.goDesk(a);
    });
  }

  private releaseVisits() {
    for (const a of this.agents) {
      if (a.activity === 'review') {
        const t = this.task(a.visitTaskId);
        if (t) t.reviewing = false;
      }
      a.visitTaskId = undefined;
    }
  }

  /* ---------- movement helpers ---------- */

  private goTo(a: AgentRT, spot: Spot) {
    a.path = findPath(a.pos, spot.pos);
    a.goal = { pos: { ...spot.pos }, facing: spot.facing, seated: spot.seated };
    a.seated = false;
  }

  private goDesk(a: AgentRT) {
    a.activity = 'desk';
    a.spotId = undefined;
    this.goTo(a, deskById(a.def.deskId).seat);
  }

  private arrive(a: AgentRT) {
    if (a.activity === 'review') this.say(a, LINES.reviewing, 2);
    if (a.activity === 'handoff') {
      const t = this.task(a.visitTaskId);
      if (t) this.say(a, fmt(LINES.handoff, { t: t.title }), 2.2);
    }
  }

  private freeSpot(spots: Spot[]): Spot | undefined {
    const used = new Set(this.agents.map((a) => a.spotId).filter(Boolean));
    const free = spots.filter((s) => !used.has(s.id));
    return free.length ? pick(free) : undefined;
  }

  private say(a: AgentRT, text: Text, secs: number) {
    a.bubble = { text, until: this.time + secs, kind: 'say' };
  }
  private think(a: AgentRT, text: Text, secs: number) {
    if (a.bubble && a.bubble.kind === 'say') return;
    a.bubble = { text, until: this.time + secs, kind: 'think' };
  }

  /* ---------- tasks & log ---------- */

  private createTask(title: Text, type: TaskType, fromUser: boolean): Task {
    const t: Task = {
      id: `T-${(++this.seq).toString().padStart(3, '0')}`,
      title,
      type,
      status: 'backlog',
      progress: 0,
      effort: rand(16, 30),
      createdAt: this.clock,
      fromUser,
    };
    this.tasks.push(t);
    // keep the board tidy
    const done = this.tasks.filter((x) => x.status === 'done');
    if (done.length > 30) {
      const drop = new Set(done.slice(0, done.length - 30).map((x) => x.id));
      this.tasks = this.tasks.filter((x) => !drop.has(x.id));
    }
    return t;
  }

  private log(text: Bi, kind: LogKind, agentId?: string) {
    this.logs.unshift({ id: ++this.logSeq, t: this.clock, text, kind, agentId });
    if (this.logs.length > 120) this.logs.length = 120;
  }

  private seed() {
    const mk = (type: TaskType, i: number) => this.createTask(TASK_POOL[type][i], type, false);
    // a few already shipped
    for (const [type, i, who] of [
      ['research', 2, 'nova'],
      ['design', 4, 'pixel'],
      ['backend', 4, 'forge'],
    ] as [TaskType, number, string][]) {
      const t = mk(type, i);
      t.status = 'done';
      t.progress = 1;
      t.assignee = who;
      t.createdAt = this.clock - rand(80, 140);
      t.startedAt = t.createdAt + 10;
      t.doneAt = this.clock - rand(5, 40);
      this.completions.push(t.doneAt);
      this.agent(who).done++;
    }
    // in flight
    for (const [type, i, who, p] of [
      ['frontend', 0, 'byte', 0.35],
      ['backend', 0, 'forge', 0.62],
      ['data', 1, 'echo', 0.18],
      ['docs', 0, 'quill', 0.48],
    ] as [TaskType, number, string, number][]) {
      const t = mk(type, i);
      t.status = 'in_progress';
      t.progress = p;
      t.assignee = who;
      t.createdAt = this.clock - rand(20, 60);
      t.startedAt = t.createdAt + 5;
      this.agent(who).taskId = t.id;
    }
    // waiting
    mk('design', 0);
    mk('research', 0);
    this.log({ zh: '辦公室開門，8 位 Agent 上線', en: 'Office open — 8 agents online' }, 'system');
  }
}
