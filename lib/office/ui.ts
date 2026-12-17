import type { Bi } from '@/lib/i18n';
import type { AgentStatus, TaskStatus } from './types';

export const OUI = {
  back: { zh: '返回首頁', en: 'Home' },
  title: 'Agent Office',
  subtitle: { zh: '8 位 AI Agent · 即時模擬', en: '8 AI agents · live simulation' },
  day: { zh: '第 {n} 天', en: 'Day {n}' },
  pause: { zh: '暫停', en: 'Pause' },
  play: { zh: '繼續', en: 'Play' },
  speed: { zh: '速度', en: 'Speed' },
  meeting: { zh: '召開會議', en: 'Call meeting' },
  inMeeting: { zh: '會議進行中', en: 'In a meeting' },
  lunch: { zh: '午餐時間', en: 'Lunch break' },
  standup: { zh: '每日站會', en: 'Daily standup' },
  sync: { zh: '下午同步', en: 'Afternoon sync' },
  adhoc: { zh: '臨時會議', en: 'Ad-hoc meeting' },
  next: { zh: '下一個行程', en: 'Next up' },
  tomorrow: { zh: '明天', en: 'Tomorrow' },
  kpi: {
    active: { zh: '工作中', en: 'Working' },
    wip: { zh: '進行中任務', en: 'In flight' },
    done: { zh: '已完成', en: 'Shipped' },
    cycle: { zh: '平均週期', en: 'Avg cycle' },
    tokens: { zh: 'Tokens', en: 'Tokens' },
  },
  tabs: {
    team: { zh: '團隊', en: 'Team' },
    board: { zh: '看板', en: 'Board' },
    activity: { zh: '動態', en: 'Activity' },
  },
  cmd: {
    placeholder: { zh: '交代任務給團隊，例如「設計新的登入頁」', en: 'Give the team a task, e.g. "Design a new login page"' },
    send: { zh: '送出', en: 'Send' },
    auto: { zh: '自動分派', en: 'Auto-route' },
    detected: { zh: '判斷為', en: 'Detected' },
    sent: { zh: '已交給 Atlas 分派', en: 'Sent to Atlas for routing' },
    sentTo: { zh: '已指定給 {a}', en: 'Pinned to {a}' },
    ideas: [
      { zh: '研究 AI 代理人市場趨勢', en: 'Research AI agent market trends' },
      { zh: '設計新的登入頁面', en: 'Design a new login page' },
      { zh: '撰寫產品更新公告', en: 'Write a product update post' },
      { zh: '建立營收數據儀表板', en: 'Build a revenue data dashboard' },
    ] as Bi[],
  },
  board: {
    backlog: { zh: '待辦', en: 'Backlog' },
    in_progress: { zh: '進行中', en: 'In progress' },
    review: { zh: '審查中', en: 'In review' },
    done: { zh: '已完成', en: 'Done' },
    yours: { zh: '你的需求', en: 'Yours' },
    rework: { zh: '修改中', en: 'Rework' },
    unassigned: { zh: '等待分派', en: 'Waiting' },
    empty: { zh: '目前沒有任務', en: 'Nothing here' },
  },
  agent: {
    current: { zh: '目前任務', en: 'Current task' },
    none: { zh: '目前沒有任務，等待 Atlas 分派', en: 'No task — waiting for Atlas' },
    battery: { zh: '電量', en: 'Battery' },
    shipped: { zh: '完成任務', en: 'Shipped' },
    tokens: { zh: '使用 Tokens', en: 'Tokens used' },
    skills: { zh: '專長', en: 'Skills' },
    tools: { zh: '工具', en: 'Tools' },
    thoughts: { zh: '思考紀錄', en: 'Thought log' },
    noThoughts: { zh: '還沒有紀錄', en: 'Nothing yet' },
    assign: { zh: '指派任務給 {a}', en: 'Assign a task to {a}' },
    follow: { zh: '鏡頭跟隨', en: 'Follow' },
    following: { zh: '跟隨中', en: 'Following' },
    back: { zh: '所有成員', en: 'All agents' },
  },
  legend: { zh: '圖例', en: 'Legend' },
  hint: { zh: '拖曳平移 · 滾輪縮放 · 點擊 Agent 查看詳情', en: 'Drag to pan · scroll to zoom · click an agent' },
  emptyLog: { zh: '尚無動態', en: 'No activity yet' },
} as const;

export const STATUS_META: Record<AgentStatus, { label: Bi; color: string }> = {
  working: { label: { zh: '工作中', en: 'Working' }, color: '#a78bfa' },
  thinking: { label: { zh: '思考中', en: 'Thinking' }, color: '#94a3b8' },
  idle: { label: { zh: '待命', en: 'Idle' }, color: '#64748b' },
  walking: { label: { zh: '移動中', en: 'Walking' }, color: '#38bdf8' },
  meeting: { label: { zh: '開會中', en: 'Meeting' }, color: '#fbbf24' },
  break: { label: { zh: '充電中', en: 'Recharging' }, color: '#34d399' },
  reviewing: { label: { zh: '審查中', en: 'Reviewing' }, color: '#22d3ee' },
  assigning: { label: { zh: '分派中', en: 'Assigning' }, color: '#c4b5fd' },
};

export const TASK_STATUS_COLOR: Record<TaskStatus, string> = {
  backlog: '#94a3b8',
  assigned: '#c4b5fd',
  in_progress: '#60a5fa',
  review: '#fbbf24',
  done: '#34d399',
};

export function hhmm(min: number) {
  const m = Math.floor(min % 1440);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function compact(n: number) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}k`;
  return String(Math.round(n));
}
