import type { Bi } from '@/lib/i18n';
import type { AgentDef, TaskType } from './types';

export const AGENTS: AgentDef[] = [
  {
    id: 'atlas',
    name: 'Atlas',
    role: { zh: '總指揮', en: 'Orchestrator' },
    bio: {
      zh: '拆解需求、分派任務、追蹤進度，讓整個團隊保持同步。',
      en: 'Breaks down requests, routes work and keeps the whole team in sync.',
    },
    color: '#8b5cf6',
    primary: 'planning',
    skills: ['planning'],
    tools: ['Planner', 'Router', 'Memory'],
    deskId: 'A1',
    style: { head: 'wide', antenna: 'double', accessory: 'headset', shell: '#eef0fb' },
  },
  {
    id: 'nova',
    name: 'Nova',
    role: { zh: '研究員', en: 'Researcher' },
    bio: {
      zh: '搜尋、閱讀、交叉比對來源，產出附引用的研究摘要。',
      en: 'Searches, reads and cross-checks sources into cited briefs.',
    },
    color: '#22d3ee',
    primary: 'research',
    skills: ['research', 'data'],
    tools: ['Web Search', 'Reader', 'Notes'],
    deskId: 'A2',
    style: { head: 'round', antenna: 'dish', accessory: 'glasses', shell: '#e9f7fb' },
  },
  {
    id: 'pixel',
    name: 'Pixel',
    role: { zh: '設計師', en: 'Designer' },
    bio: {
      zh: '把模糊的想法變成清晰的介面、配色與元件。',
      en: 'Turns fuzzy ideas into crisp interfaces, palettes and components.',
    },
    color: '#e879f9',
    primary: 'design',
    skills: ['design', 'frontend'],
    tools: ['Figma', 'Image Gen', 'Palette'],
    deskId: 'B1',
    style: { head: 'round', antenna: 'ball', accessory: 'beret', shell: '#fbeefd' },
  },
  {
    id: 'byte',
    name: 'Byte',
    role: { zh: '前端工程師', en: 'Frontend Engineer' },
    bio: {
      zh: '寫 React 元件、處理互動與效能，讓畫面又快又順。',
      en: 'Ships React components, interactions and buttery performance.',
    },
    color: '#60a5fa',
    primary: 'frontend',
    skills: ['frontend', 'design'],
    tools: ['Code', 'Browser', 'Tests'],
    deskId: 'B2',
    style: { head: 'square', antenna: 'ball', accessory: 'hood', shell: '#eaf2fe' },
  },
  {
    id: 'forge',
    name: 'Forge',
    role: { zh: '後端工程師', en: 'Backend Engineer' },
    bio: {
      zh: '設計 API、資料庫與佇列，打造穩定的系統地基。',
      en: 'Designs APIs, databases and queues — the solid foundation.',
    },
    color: '#f59e0b',
    primary: 'backend',
    skills: ['backend', 'data'],
    tools: ['Code', 'SQL', 'Shell'],
    deskId: 'A3',
    style: { head: 'square', antenna: 'ball', accessory: 'helmet', shell: '#fdf3e4' },
  },
  {
    id: 'sentinel',
    name: 'Sentinel',
    role: { zh: '品質守門員', en: 'QA Reviewer' },
    bio: {
      zh: '審查每一個產出、跑測試、抓 bug，守住品質底線。',
      en: 'Reviews every deliverable, runs tests and catches bugs.',
    },
    color: '#34d399',
    primary: 'qa',
    skills: ['qa', 'frontend', 'backend'],
    tools: ['Test Runner', 'Linter', 'Diff'],
    deskId: 'A4',
    style: { head: 'dome', antenna: 'halo', accessory: 'visor', shell: '#e8f8f1' },
  },
  {
    id: 'quill',
    name: 'Quill',
    role: { zh: '文件寫手', en: 'Writer' },
    bio: {
      zh: '撰寫文件、文案與公告，中英雙語都拿手。',
      en: 'Writes docs, copy and announcements — fluent in zh & en.',
    },
    color: '#a3e635',
    primary: 'docs',
    skills: ['docs', 'research'],
    tools: ['Editor', 'Translator', 'Style Guide'],
    deskId: 'B3',
    style: { head: 'round', antenna: 'ball', accessory: 'scarf', shell: '#f3f9e8' },
  },
  {
    id: 'echo',
    name: 'Echo',
    role: { zh: '數據分析師', en: 'Data Analyst' },
    bio: {
      zh: '寫 SQL、建模型、做圖表，從數據裡找出故事。',
      en: 'Writes SQL, builds models and charts — finds the story in data.',
    },
    color: '#fb7185',
    primary: 'data',
    skills: ['data', 'research'],
    tools: ['SQL', 'Charts', 'Notebook'],
    deskId: 'B4',
    style: { head: 'dome', antenna: 'dish', accessory: 'tie', shell: '#fdeef0' },
  },
];

export const ORCHESTRATOR = 'atlas';
export const REVIEWER = 'sentinel';

export const TYPE_META: Record<TaskType, { label: Bi; color: string }> = {
  research: { label: { zh: '研究', en: 'Research' }, color: '#22d3ee' },
  design: { label: { zh: '設計', en: 'Design' }, color: '#e879f9' },
  frontend: { label: { zh: '前端', en: 'Frontend' }, color: '#60a5fa' },
  backend: { label: { zh: '後端', en: 'Backend' }, color: '#f59e0b' },
  qa: { label: { zh: '測試', en: 'QA' }, color: '#34d399' },
  docs: { label: { zh: '文件', en: 'Docs' }, color: '#a3e635' },
  data: { label: { zh: '數據', en: 'Data' }, color: '#fb7185' },
  planning: { label: { zh: '規劃', en: 'Planning' }, color: '#8b5cf6' },
};

export const TASK_POOL: Record<TaskType, Bi[]> = {
  research: [
    { zh: '競品 AI 助理功能比較', en: 'Compare competitor AI assistants' },
    { zh: '整理 Agent 框架趨勢', en: 'Survey agent framework trends' },
    { zh: '用戶訪談重點摘要', en: 'Synthesize user interview notes' },
    { zh: '調查 RAG 檢索最佳實務', en: 'Research RAG retrieval practices' },
    { zh: '估算目標市場規模', en: 'Estimate target market size' },
  ],
  design: [
    { zh: '設計新手引導流程', en: 'Design onboarding flow' },
    { zh: '重繪儀表板深色主題', en: 'Redesign dashboard dark theme' },
    { zh: '建立元件設計系統', en: 'Build component design system' },
    { zh: '新功能 Landing 視覺', en: 'Landing visuals for new feature' },
    { zh: '製作 App 圖示組', en: 'Craft the app icon set' },
  ],
  frontend: [
    { zh: '實作看板拖放功能', en: 'Implement kanban drag & drop' },
    { zh: '優化首頁載入速度', en: 'Speed up homepage load' },
    { zh: '串接即時通知 UI', en: 'Wire up realtime notifications' },
    { zh: '重構響應式導覽列', en: 'Refactor responsive navbar' },
    { zh: '新增深色模式切換', en: 'Add dark-mode toggle' },
  ],
  backend: [
    { zh: '設計任務佇列 API', en: 'Design task-queue API' },
    { zh: '資料庫索引效能調校', en: 'Tune database indexes' },
    { zh: '實作 OAuth 登入', en: 'Implement OAuth sign-in' },
    { zh: '建立 Webhook 重試機制', en: 'Build webhook retry logic' },
    { zh: '加入速率限制中介層', en: 'Add rate-limit middleware' },
  ],
  qa: [
    { zh: '結帳流程 E2E 測試', en: 'E2E tests for checkout' },
    { zh: 'v2.4 回歸測試', en: 'Regression suite for v2.4' },
    { zh: '修復登入競態 bug', en: 'Fix login race condition' },
    { zh: 'API 壓力測試', en: 'Load-test the API' },
  ],
  docs: [
    { zh: '撰寫 API 使用文件', en: 'Write API usage docs' },
    { zh: '產品更新公告文案', en: 'Draft release announcement' },
    { zh: '翻譯說明中心文章', en: 'Translate help-center articles' },
    { zh: '部落格：Agent 協作心得', en: 'Blog: lessons on agent teamwork' },
  ],
  data: [
    { zh: '建立週活躍用戶報表', en: 'Build weekly active users report' },
    { zh: '留存率漏斗分析', en: 'Retention funnel analysis' },
    { zh: 'A/B 測試結果判讀', en: 'Read out A/B test results' },
    { zh: 'Token 成本儀表板', en: 'Token-cost dashboard' },
  ],
  planning: [
    { zh: '規劃下一個 Sprint', en: 'Plan the next sprint' },
    { zh: '更新季度產品路線圖', en: 'Update quarterly roadmap' },
    { zh: '拆解大型需求 Epic', en: 'Break down a large epic' },
  ],
};

/** `{t}` is replaced with the task title. */
export const THOUGHTS: Record<TaskType, Bi[]> = {
  research: [
    { zh: '搜尋 14 篇相關資料…', en: 'Scanning 14 sources…' },
    { zh: '交叉比對來源可信度', en: 'Cross-checking sources' },
    { zh: '整理重點：{t}', en: 'Summarizing: {t}' },
    { zh: '發現一個有趣的趨勢', en: 'Found an interesting pattern' },
    { zh: '建立比較表格', en: 'Building a comparison matrix' },
  ],
  design: [
    { zh: '調整間距與層級', en: 'Tuning spacing & hierarchy' },
    { zh: '試三種配色方案', en: 'Trying three palettes' },
    { zh: '畫線框：{t}', en: 'Wireframing: {t}' },
    { zh: '檢查對比度 AA', en: 'Checking AA contrast' },
    { zh: '輸出設計元件', en: 'Exporting components' },
  ],
  frontend: [
    { zh: '撰寫 <Component/>…', en: 'Writing <Component/>…' },
    { zh: '修 TypeScript 型別錯誤', en: 'Fixing a TS type error' },
    { zh: '跑 lint 與單元測試', en: 'Running lint & unit tests' },
    { zh: '實作：{t}', en: 'Implementing: {t}' },
    { zh: '減少不必要的 re-render', en: 'Cutting wasted re-renders' },
  ],
  backend: [
    { zh: '設計資料表 schema', en: 'Designing the schema' },
    { zh: '撰寫 migration', en: 'Writing a migration' },
    { zh: '處理邊界案例', en: 'Handling edge cases' },
    { zh: '後端：{t}', en: 'Backend: {t}' },
    { zh: '加上重試與日誌', en: 'Adding retries & logging' },
  ],
  qa: [
    { zh: '撰寫測試案例', en: 'Writing test cases' },
    { zh: '重現 bug 中…', en: 'Reproducing the bug…' },
    { zh: '覆蓋率來到 87%', en: 'Coverage now at 87%' },
    { zh: '驗證：{t}', en: 'Verifying: {t}' },
    { zh: '跑 E2E 測試', en: 'Running E2E tests' },
  ],
  docs: [
    { zh: '擬定大綱', en: 'Outlining' },
    { zh: '潤飾語氣與用詞', en: 'Polishing the tone' },
    { zh: '撰寫：{t}', en: 'Writing: {t}' },
    { zh: '加入程式碼範例', en: 'Adding code samples' },
    { zh: '校對中英對照', en: 'Proofreading zh / en' },
  ],
  data: [
    { zh: '撰寫 SQL 查詢', en: 'Writing SQL' },
    { zh: '清理異常值', en: 'Cleaning outliers' },
    { zh: '繪製趨勢圖', en: 'Plotting the trend' },
    { zh: '分析：{t}', en: 'Analyzing: {t}' },
    { zh: '檢查統計顯著性', en: 'Checking significance' },
  ],
  planning: [
    { zh: '排序待辦優先級', en: 'Prioritizing the backlog' },
    { zh: '估算工時', en: 'Estimating effort' },
    { zh: '規劃：{t}', en: 'Planning: {t}' },
    { zh: '對齊團隊目標', en: 'Aligning team goals' },
  ],
};

export const LINES = {
  standupOpen: { zh: '早安各位，開始站會！', en: 'Morning team — standup!' },
  syncOpen: { zh: '下午同步，快速過一下進度', en: 'Afternoon sync — quick round' },
  manualOpen: { zh: '臨時會議，大家集合！', en: 'Quick huddle, everyone!' },
  meetingClose: { zh: '好，大家繼續加油！', en: "Alright, let's ship it!" },
  meeting: [
    { zh: '昨天完成了兩個任務', en: 'Shipped two tasks yesterday' },
    { zh: '我這邊沒有阻礙', en: 'No blockers on my side' },
    { zh: 'API 規格需要再確認', en: 'Need to confirm the API spec' },
    { zh: '設計稿今天會更新', en: 'Design update lands today' },
    { zh: '測試覆蓋率提升了', en: 'Test coverage went up' },
    { zh: '我可以支援前端', en: 'I can help on frontend' },
    { zh: '數據看起來不錯', en: 'Numbers look healthy' },
    { zh: '文件草稿已完成', en: 'Docs draft is ready' },
    { zh: '需要更多上下文', en: 'Need a bit more context' },
  ] as Bi[],
  lunch: [
    { zh: '充電中…', en: 'Recharging…' },
    { zh: '今天的咖啡不錯', en: 'Great coffee today' },
    { zh: '看過新模型了嗎？', en: 'Seen the new model?' },
    { zh: '午休一下', en: 'Quick break' },
  ] as Bi[],
  handoff: { zh: '這個交給你：{t}', en: "This one's yours: {t}" },
  received: { zh: '收到，馬上處理！', en: 'On it!' },
  submitted: { zh: '完成，送審！', en: 'Done — sent for review!' },
  reviewing: { zh: '審查中…', en: 'Reviewing…' },
  approve: { zh: 'LGTM，合併！', en: 'LGTM, merged!' },
  reject: { zh: '有幾個地方要修', en: 'A few fixes needed' },
  lowBattery: { zh: '電量低，去充個電', en: 'Low battery, recharging' },
  newRequest: { zh: '收到新需求！', en: 'New request in!' },
  afterMeeting: { zh: '收到，會後馬上分派', en: "Got it — I'll route it after this" },
};

const KEYWORDS: [TaskType, string[]][] = [
  ['qa', ['測試', 'test', 'bug', 'qa', '修復', '除錯', 'debug', '驗證']],
  ['design', ['設計', 'design', 'ui', 'ux', 'logo', 'mockup', 'figma', '介面', '視覺', '圖示', 'icon', '配色']],
  ['frontend', ['前端', 'frontend', 'react', 'component', '元件', '頁面', 'page', 'web', '網站', 'landing', 'css', '動畫']],
  ['backend', ['後端', 'backend', 'api', '資料庫', 'database', 'server', '伺服器', 'auth', '登入', 'webhook', '佇列', 'queue']],
  ['data', ['數據', '資料分析', 'data', 'dashboard', '儀表板', '報表', 'report', '指標', 'metric', 'sql', 'kpi', '統計']],
  ['docs', ['文件', '文案', '撰寫', 'write', 'blog', 'docs', '文章', 'copy', '翻譯', 'translate', '公告', '信', 'email']],
  ['research', ['研究', '調查', '競品', 'research', 'survey', 'competitor', 'market', '市場', '趨勢', 'trend', '整理', '搜尋']],
  ['planning', ['規劃', '計畫', '計劃', 'roadmap', 'plan', 'sprint', '路線圖', '拆解', '策略', 'strategy']],
];

export function classify(title: string): TaskType {
  const s = title.toLowerCase();
  let best: TaskType = 'research';
  let score = 0;
  for (const [type, words] of KEYWORDS) {
    const n = words.reduce((acc, w) => (s.includes(w) ? acc + 1 : acc), 0);
    if (n > score) {
      score = n;
      best = type;
    }
  }
  return best;
}
