import type { Bi } from '@/lib/i18n';

export type Vec = { x: number; y: number };

/** Direction a character faces, in world axes. px/py face the viewer. */
export type Facing = 'px' | 'py' | 'nx' | 'ny';

export type TaskType =
  | 'research'
  | 'design'
  | 'frontend'
  | 'backend'
  | 'qa'
  | 'docs'
  | 'data'
  | 'planning';

export type TaskStatus = 'backlog' | 'assigned' | 'in_progress' | 'review' | 'done';

export type Activity =
  | 'desk'
  | 'meeting'
  | 'lunch'
  | 'break'
  | 'review'
  | 'handoff'
  | 'wander';

export type AgentStatus =
  | 'idle'
  | 'walking'
  | 'working'
  | 'thinking'
  | 'meeting'
  | 'break'
  | 'reviewing'
  | 'assigning';

export type Text = string | Bi;

export interface Spot {
  id: string;
  pos: Vec;
  facing: Facing;
  seated: boolean;
}

export interface RobotStyle {
  head: 'round' | 'square' | 'dome' | 'wide';
  antenna: 'ball' | 'double' | 'dish' | 'halo';
  accessory: 'headset' | 'glasses' | 'beret' | 'hood' | 'helmet' | 'visor' | 'scarf' | 'tie';
  shell: string;
}

export interface AgentDef {
  id: string;
  name: string;
  role: Bi;
  bio: Bi;
  color: string;
  primary: TaskType;
  skills: TaskType[];
  tools: string[];
  deskId: string;
  style: RobotStyle;
}

export interface Task {
  id: string;
  title: Text;
  type: TaskType;
  status: TaskStatus;
  progress: number;
  effort: number;
  createdAt: number;
  startedAt?: number;
  doneAt?: number;
  assignee?: string;
  reviewer?: string;
  prefer?: string;
  /** user pinned this task to a specific agent */
  lock?: string;
  reviewing?: boolean;
  fromUser?: boolean;
  rework?: boolean;
}

export type LogKind = 'task' | 'review' | 'meeting' | 'system' | 'user' | 'break';

export interface LogEntry {
  id: number;
  t: number;
  agentId?: string;
  text: Bi;
  kind: LogKind;
}

export interface Bubble {
  text: Text;
  until: number;
  kind: 'say' | 'think';
}

export interface Goal {
  pos: Vec;
  facing: Facing;
  seated: boolean;
}

export interface Thought {
  t: number;
  text: Bi;
}

export interface AgentRT {
  def: AgentDef;
  pos: Vec;
  facing: Facing;
  seated: boolean;
  path: Vec[];
  goal: Goal | null;
  activity: Activity;
  status: AgentStatus;
  timer: number;
  energy: number;
  taskId?: string;
  visitTaskId?: string;
  spotId?: string;
  bubble?: Bubble;
  walkPhase: number;
  thoughtIn: number;
  wanderIn: number;
  done: number;
  tokens: number;
  thoughts: Thought[];
}

export interface MeetingState {
  kind: 'standup' | 'sync' | 'manual' | 'lunch';
  start: number;
  end: number;
  speakerIn: number;
  openerSaid: boolean;
}
