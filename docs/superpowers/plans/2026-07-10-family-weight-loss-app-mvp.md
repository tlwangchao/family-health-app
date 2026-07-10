# Family Weight Loss Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a responsive MVP for the family weight loss dashboard that lets one family manage daily tasks, quick records, trends, family interaction, and simple reminders.

**Architecture:** Start with a single Next.js App Router application and keep the first version frontend-first. Persist family data in `localStorage` behind a small repository layer so the UI can be upgraded to a backend later without rewriting page logic.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Vitest, Testing Library, Zod

## Global Constraints

- First version focuses on the family weight loss dashboard, not a general travel or shopping platform.
- Father and mother use weight-loss mode; both daughters use healthy-participation mode.
- Children must not see weight-loss targets, calorie pressure, or body-weight ranking.
- Daily completion is calculated from completed task count divided by total task count.
- Family interaction is limited to reminder, encouragement, like, and family challenge feedback.
- The first version must keep data entry lightweight and finish the main daily record flow in about one minute.
- Shopping and travel exist only as future extension points, not as first-version feature centers.

---

## File Structure

Create the app with these focused units:

- `package.json`: scripts and dependencies
- `next.config.ts`: Next.js config
- `tsconfig.json`: TypeScript config
- `postcss.config.js`: Tailwind postcss config
- `tailwind.config.ts`: design tokens and scan paths
- `src/app/layout.tsx`: root shell
- `src/app/page.tsx`: dashboard page
- `src/app/record/page.tsx`: quick record page
- `src/app/trends/page.tsx`: trends page
- `src/app/family/page.tsx`: family page
- `src/app/plan/page.tsx`: goals page
- `src/app/globals.css`: global styles
- `src/lib/types.ts`: domain types
- `src/lib/constants.ts`: seed family members and defaults
- `src/lib/task-rules.ts`: role-based task generation
- `src/lib/scoring.ts`: completion and trend helpers
- `src/lib/storage.ts`: localStorage repository and hydration
- `src/lib/date.ts`: date formatting helpers
- `src/components/app-shell.tsx`: navigation shell
- `src/components/member-switcher.tsx`: active member switch
- `src/components/dashboard/overview-card.tsx`: daily overview
- `src/components/dashboard/task-list.tsx`: main task list
- `src/components/dashboard/member-status-grid.tsx`: member cards
- `src/components/dashboard/trend-strip.tsx`: dashboard trends
- `src/components/dashboard/interaction-feed.tsx`: interaction feed
- `src/components/record/record-form.tsx`: quick record form
- `src/components/trends/trends-panel.tsx`: trend charts and summaries
- `src/components/family/family-goals.tsx`: family goals and challenges
- `src/components/family/interaction-actions.tsx`: encourage/remind actions
- `src/components/plan/goal-form.tsx`: goal setup form
- `src/components/ui/*.tsx`: small reusable UI primitives only when repeated twice or more
- `src/hooks/use-family-dashboard.ts`: view-model hook around storage and task generation
- `tests/task-rules.test.ts`: task generation coverage
- `tests/scoring.test.ts`: completion and trend coverage
- `tests/storage.test.ts`: persistence coverage
- `tests/dashboard-page.test.tsx`: dashboard render and interactions
- `tests/record-flow.test.tsx`: record flow coverage

## Task 1: Scaffold The App Shell

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `postcss.config.js`
- Create: `tailwind.config.ts`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/app/globals.css`
- Create: `src/components/app-shell.tsx`

**Interfaces:**
- Consumes: none
- Produces:
  - `AppShell(props: { children: React.ReactNode; title?: string }): JSX.Element`
  - Root route at `/`

- [ ] **Step 1: Write the failing shell test**

```tsx
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

test("renders dashboard shell navigation", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { name: /家庭减肥指挥台/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /记录/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /趋势/i })).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run tests/dashboard-page.test.tsx`
Expected: FAIL with module or component missing errors

- [ ] **Step 3: Write the minimal shell implementation**

```tsx
// src/components/app-shell.tsx
import Link from "next/link";

export function AppShell({
  children,
  title = "家庭减肥指挥台",
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <nav className="flex gap-4 text-sm">
            <Link href="/">首页</Link>
            <Link href="/record">记录</Link>
            <Link href="/trends">趋势</Link>
            <Link href="/family">家庭</Link>
            <Link href="/plan">计划</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run tests/dashboard-page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add package.json next.config.ts tsconfig.json postcss.config.js tailwind.config.ts src/app src/components/app-shell.tsx tests/dashboard-page.test.tsx
git commit -m "feat: scaffold family dashboard shell"
```

## Task 2: Build The Domain Model And Task Engine

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/constants.ts`
- Create: `src/lib/task-rules.ts`
- Create: `src/lib/scoring.ts`
- Create: `src/lib/date.ts`
- Test: `tests/task-rules.test.ts`
- Test: `tests/scoring.test.ts`

**Interfaces:**
- Consumes: none
- Produces:
  - `type MemberMode = "weight-loss" | "healthy-participation"`
  - `buildDailyTasks(member: FamilyMember, dateKey: string): DailyTask[]`
  - `calculateCompletion(tasks: DailyTask[]): number`
  - `buildTrendSnapshot(input: TrendInput): TrendSnapshot`

- [ ] **Step 1: Write the failing task rule tests**

```ts
import { describe, expect, it } from "vitest";
import { FAMILY_MEMBERS } from "@/lib/constants";
import { buildDailyTasks } from "@/lib/task-rules";

describe("buildDailyTasks", () => {
  it("creates weight-loss tasks for parents", () => {
    const tasks = buildDailyTasks(FAMILY_MEMBERS[0], "2026-07-10");
    expect(tasks.map((task) => task.type)).toContain("weigh-in");
    expect(tasks.map((task) => task.type)).toContain("meal-log");
  });

  it("does not create weight-loss tasks for children", () => {
    const tasks = buildDailyTasks(FAMILY_MEMBERS[2], "2026-07-10");
    expect(tasks.map((task) => task.type)).not.toContain("weigh-in");
    expect(tasks.map((task) => task.type)).toContain("habit-check");
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run tests/task-rules.test.ts tests/scoring.test.ts`
Expected: FAIL with missing type and function errors

- [ ] **Step 3: Write the minimal task engine**

```ts
// src/lib/task-rules.ts
import { parentTaskTemplates, childTaskTemplates } from "@/lib/constants";
import type { DailyTask, FamilyMember } from "@/lib/types";

export function buildDailyTasks(member: FamilyMember, dateKey: string): DailyTask[] {
  const templates =
    member.mode === "weight-loss" ? parentTaskTemplates : childTaskTemplates;

  return templates.map((template) => ({
    id: `${dateKey}-${member.id}-${template.type}`,
    memberId: member.id,
    dateKey,
    type: template.type,
    title: template.title,
    status: "pending",
  }));
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --run tests/task-rules.test.ts tests/scoring.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib tests/task-rules.test.ts tests/scoring.test.ts
git commit -m "feat: add family task generation and scoring"
```

## Task 3: Add Storage And Dashboard View Model

**Files:**
- Create: `src/lib/storage.ts`
- Create: `src/hooks/use-family-dashboard.ts`
- Create: `src/components/member-switcher.tsx`
- Create: `src/components/dashboard/overview-card.tsx`
- Create: `src/components/dashboard/task-list.tsx`
- Create: `src/components/dashboard/member-status-grid.tsx`
- Create: `src/components/dashboard/trend-strip.tsx`
- Create: `src/components/dashboard/interaction-feed.tsx`
- Modify: `src/app/page.tsx`
- Test: `tests/storage.test.ts`
- Test: `tests/dashboard-page.test.tsx`

**Interfaces:**
- Consumes:
  - `buildDailyTasks(member: FamilyMember, dateKey: string): DailyTask[]`
  - `calculateCompletion(tasks: DailyTask[]): number`
- Produces:
  - `loadDashboardState(): FamilyDashboardState`
  - `saveDashboardState(state: FamilyDashboardState): void`
  - `useFamilyDashboard(): UseFamilyDashboardResult`

- [ ] **Step 1: Write the failing storage and dashboard tests**

```ts
import { loadDashboardState, saveDashboardState } from "@/lib/storage";

test("persists dashboard state to localStorage", () => {
  saveDashboardState({
    activeMemberId: "father",
    records: [],
    interactions: [],
    goals: [],
  });

  expect(loadDashboardState().activeMemberId).toBe("father");
});
```

```tsx
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

test("renders today's overview and member cards", () => {
  render(<HomePage />);
  expect(screen.getByText(/今日总览/i)).toBeInTheDocument();
  expect(screen.getByText(/王超/i)).toBeInTheDocument();
  expect(screen.getByText(/杨超/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run tests/storage.test.ts tests/dashboard-page.test.tsx`
Expected: FAIL with missing persistence and dashboard components

- [ ] **Step 3: Write the minimal storage and dashboard implementation**

```ts
// src/lib/storage.ts
const STORAGE_KEY = "family-weight-loss-dashboard";

export function loadDashboardState(): FamilyDashboardState {
  if (typeof window === "undefined") {
    return createDefaultDashboardState();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? dashboardStateSchema.parse(JSON.parse(raw)) : createDefaultDashboardState();
}

export function saveDashboardState(state: FamilyDashboardState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
```

```ts
// src/hooks/use-family-dashboard.ts
export function useFamilyDashboard(): UseFamilyDashboardResult {
  const [state, setState] = useState<FamilyDashboardState>(createDefaultDashboardState);

  useEffect(() => {
    setState(loadDashboardState());
  }, []);

  useEffect(() => {
    saveDashboardState(state);
  }, [state]);

  return buildDashboardViewModel(state, setState);
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --run tests/storage.test.ts tests/dashboard-page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/hooks src/lib/storage.ts src/components/dashboard src/components/member-switcher.tsx src/app/page.tsx tests/storage.test.ts tests/dashboard-page.test.tsx
git commit -m "feat: add dashboard state and persistence"
```

## Task 4: Implement The Quick Record Flow

**Files:**
- Create: `src/app/record/page.tsx`
- Create: `src/components/record/record-form.tsx`
- Modify: `src/hooks/use-family-dashboard.ts`
- Modify: `src/lib/types.ts`
- Test: `tests/record-flow.test.tsx`

**Interfaces:**
- Consumes:
  - `useFamilyDashboard(): UseFamilyDashboardResult`
- Produces:
  - `addRecord(input: NewRecordInput): void`
  - `completeTask(taskId: string, recordId?: string): void`

- [ ] **Step 1: Write the failing record flow test**

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import RecordPage from "@/app/record/page";

test("submits a meal record quickly", () => {
  render(<RecordPage />);
  fireEvent.change(screen.getByLabelText(/餐次/i), { target: { value: "dinner" } });
  fireEvent.change(screen.getByLabelText(/内容/i), { target: { value: "鸡胸肉和蔬菜" } });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));
  expect(screen.getByText(/记录已保存/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- --run tests/record-flow.test.tsx`
Expected: FAIL with missing record page or save handler

- [ ] **Step 3: Write the minimal record form implementation**

```tsx
// src/components/record/record-form.tsx
export function RecordForm() {
  const { addRecord } = useFamilyDashboard();
  const [saved, setSaved] = useState(false);

  function onSubmit(formData: FormData) {
    addRecord({
      category: "meal",
      note: String(formData.get("note") ?? ""),
      mealType: String(formData.get("mealType") ?? "breakfast"),
    });
    setSaved(true);
  }

  return (
    <form action={onSubmit} className="space-y-4">
      <select name="mealType" aria-label="餐次">
        <option value="breakfast">早餐</option>
        <option value="lunch">午餐</option>
        <option value="dinner">晚餐</option>
      </select>
      <textarea name="note" aria-label="内容" />
      <button type="submit">保存记录</button>
      {saved ? <p>记录已保存</p> : null}
    </form>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- --run tests/record-flow.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/record/page.tsx src/components/record/record-form.tsx src/hooks/use-family-dashboard.ts src/lib/types.ts tests/record-flow.test.tsx
git commit -m "feat: add quick record flow"
```

## Task 5: Build Trends, Family Interaction, And Goals Pages

**Files:**
- Create: `src/app/trends/page.tsx`
- Create: `src/app/family/page.tsx`
- Create: `src/app/plan/page.tsx`
- Create: `src/components/trends/trends-panel.tsx`
- Create: `src/components/family/family-goals.tsx`
- Create: `src/components/family/interaction-actions.tsx`
- Create: `src/components/plan/goal-form.tsx`
- Modify: `src/hooks/use-family-dashboard.ts`
- Modify: `src/lib/scoring.ts`
- Modify: `tests/dashboard-page.test.tsx`

**Interfaces:**
- Consumes:
  - `buildTrendSnapshot(input: TrendInput): TrendSnapshot`
  - `useFamilyDashboard(): UseFamilyDashboardResult`
- Produces:
  - `addInteraction(input: NewInteractionInput): void`
  - `saveGoal(input: NewGoalInput): void`
  - `/trends`, `/family`, `/plan` routes

- [ ] **Step 1: Write the failing page coverage tests**

```tsx
import { render, screen } from "@testing-library/react";
import TrendsPage from "@/app/trends/page";
import FamilyPage from "@/app/family/page";
import PlanPage from "@/app/plan/page";

test("renders trend, family, and goal pages", () => {
  render(<TrendsPage />);
  expect(screen.getByText(/体重趋势/i)).toBeInTheDocument();

  render(<FamilyPage />);
  expect(screen.getByText(/家庭互动/i)).toBeInTheDocument();

  render(<PlanPage />);
  expect(screen.getByText(/阶段目标/i)).toBeInTheDocument();
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run tests/dashboard-page.test.tsx`
Expected: FAIL with missing pages or missing section headings

- [ ] **Step 3: Write the minimal page implementations**

```tsx
// src/app/trends/page.tsx
export default function TrendsPage() {
  return (
    <AppShell title="趋势">
      <TrendsPanel />
    </AppShell>
  );
}
```

```tsx
// src/app/family/page.tsx
export default function FamilyPage() {
  return (
    <AppShell title="家庭">
      <section className="space-y-6">
        <InteractionActions />
        <FamilyGoals />
      </section>
    </AppShell>
  );
}
```

```tsx
// src/app/plan/page.tsx
export default function PlanPage() {
  return (
    <AppShell title="计划">
      <GoalForm />
    </AppShell>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- --run tests/dashboard-page.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/app/trends/page.tsx src/app/family/page.tsx src/app/plan/page.tsx src/components/trends/trends-panel.tsx src/components/family src/components/plan/goal-form.tsx src/hooks/use-family-dashboard.ts src/lib/scoring.ts tests/dashboard-page.test.tsx
git commit -m "feat: add trends family and goal pages"
```

## Task 6: Add Reminder UX And Final MVP Verification

**Files:**
- Modify: `src/lib/task-rules.ts`
- Modify: `src/hooks/use-family-dashboard.ts`
- Modify: `src/components/dashboard/task-list.tsx`
- Modify: `src/components/dashboard/overview-card.tsx`
- Modify: `src/app/page.tsx`
- Modify: `tests/task-rules.test.ts`
- Modify: `tests/dashboard-page.test.tsx`
- Create: `README.md`

**Interfaces:**
- Consumes:
  - `buildDailyTasks(member: FamilyMember, dateKey: string): DailyTask[]`
  - `useFamilyDashboard(): UseFamilyDashboardResult`
- Produces:
  - overdue task highlighting
  - optional browser reminder opt-in state
  - local setup and test instructions

- [ ] **Step 1: Write the failing reminder test**

```ts
import { buildDailyTasks } from "@/lib/task-rules";
import { FAMILY_MEMBERS } from "@/lib/constants";

test("marks unfinished evening tasks as overdue after cutoff", () => {
  const tasks = buildDailyTasks(FAMILY_MEMBERS[0], "2026-07-10");
  const dinnerTask = tasks.find((task) => task.type === "meal-log");
  expect(dinnerTask?.reminderAt).toBeDefined();
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run tests/task-rules.test.ts tests/dashboard-page.test.tsx`
Expected: FAIL because reminder fields and overdue UI are missing

- [ ] **Step 3: Write the minimal reminder implementation**

```ts
// src/lib/task-rules.ts
const reminderTimeMap: Partial<Record<DailyTaskType, string>> = {
  "weigh-in": "08:30",
  "meal-log": "20:30",
  workout: "21:00",
  hydration: "20:00",
};

export function attachReminder(task: DailyTask): DailyTask {
  return {
    ...task,
    reminderAt: reminderTimeMap[task.type] ?? null,
  };
}
```

```tsx
// src/components/dashboard/task-list.tsx
{tasks.map((task) => (
  <li key={task.id} className={task.isOverdue ? "border-red-300 bg-red-50" : "border-stone-200"}>
    <span>{task.title}</span>
    {task.isOverdue ? <span>待完成</span> : null}
  </li>
))}
```

- [ ] **Step 4: Run tests and app verification**

Run: `npm test`
Expected: PASS

Run: `npm run lint`
Expected: PASS

Run: `npm run dev`
Expected: local app starts and dashboard, record, trends, family, and plan routes load

- [ ] **Step 5: Commit**

```bash
git add src/lib/task-rules.ts src/hooks/use-family-dashboard.ts src/components/dashboard/task-list.tsx src/components/dashboard/overview-card.tsx src/app/page.tsx tests/task-rules.test.ts tests/dashboard-page.test.tsx README.md
git commit -m "feat: finish reminder flow and mvp verification"
```

## Self-Review

### Spec coverage

- Product focus on family weight loss dashboard: covered by Tasks 1, 3, 6
- Parent and child role split: covered by Task 2 and used in Tasks 3 to 5
- Home page with today overview, main tasks, member status, trends, family interaction: covered by Task 3
- Record page, trends page, family page, plan page: covered by Tasks 4 and 5
- Quick record flow under one minute: covered by Task 4
- Completion score and trend logic: covered by Task 2
- Reminder mechanism: covered by Task 6
- No child weight-loss pressure and no open chat: enforced in Task 2 data rules and Task 5 interaction scope

### Placeholder scan

- No `TBD`, `TODO`, or deferred implementation markers remain
- Each task has explicit files, commands, and code snippets
- Each later interface points back to named earlier functions

### Type consistency

- `FamilyMember`, `DailyTask`, `TrendSnapshot`, `FamilyDashboardState`, and hook methods are named consistently across tasks
- `buildDailyTasks`, `calculateCompletion`, `buildTrendSnapshot`, `loadDashboardState`, and `useFamilyDashboard` keep the same signatures throughout the plan

## Recommended Execution Order

1. Start with Task 1 and Task 2 in sequence because all pages depend on the shell and domain model.
2. Implement Task 3 before any page-specific UI work so all routes share one state model.
3. Build Task 4 next to unlock the most important daily action path.
4. Finish Task 5 and Task 6 to complete the family workflow and MVP verification.
