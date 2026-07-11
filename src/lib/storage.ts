import { FAMILY_MEMBERS } from "@/lib/constants";
import type {
  DailyRecord,
  FamilyDashboardState,
  FamilyGoal,
  FamilyInteraction
} from "@/lib/types";

const STORAGE_KEY = "family-weight-loss-dashboard";

function buildTaskIdFromRecord(record: DailyRecord): string | null {
  if (record.memberId.startsWith("daughter")) {
    return `${record.dateKey}-${record.memberId}-habit-check`;
  }

  const taskTypeByCategory: Partial<Record<DailyRecord["category"], string>> = {
    weight: "weigh-in",
    meal: "meal-log",
    workout: "workout",
    hydration: "hydration",
    sleep: "sleep"
  };
  const taskType = taskTypeByCategory[record.category];

  if (!taskType) {
    return null;
  }

  return `${record.dateKey}-${record.memberId}-${taskType}`;
}

function createDefaultDashboardState(): FamilyDashboardState {
  return {
    activeMemberId: FAMILY_MEMBERS[0].id,
    records: [],
    interactions: [],
    goals: [],
    completedTaskIds: []
  };
}

function normalizeDashboardState(
  state: Partial<FamilyDashboardState>
): FamilyDashboardState {
  return {
    activeMemberId: state.activeMemberId ?? FAMILY_MEMBERS[0].id,
    records: state.records ?? [],
    interactions: state.interactions ?? [],
    goals: state.goals ?? [],
    completedTaskIds: state.completedTaskIds ?? []
  };
}

export function loadDashboardState(): FamilyDashboardState {
  if (typeof window === "undefined") {
    return createDefaultDashboardState();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return createDefaultDashboardState();
  }

  return normalizeDashboardState(JSON.parse(raw) as Partial<FamilyDashboardState>);
}

export function saveDashboardState(state: FamilyDashboardState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function appendRecord(record: DailyRecord): FamilyDashboardState {
  const state = loadDashboardState();
  const completedTaskId = buildTaskIdFromRecord(record);
  const nextState: FamilyDashboardState = {
    ...state,
    records: [...state.records, record],
    completedTaskIds:
      completedTaskId && !state.completedTaskIds.includes(completedTaskId)
        ? [...state.completedTaskIds, completedTaskId]
        : state.completedTaskIds
  };

  saveDashboardState(nextState);

  return nextState;
}

export function setActiveMember(activeMemberId: string): FamilyDashboardState {
  const state = loadDashboardState();
  const nextState: FamilyDashboardState = {
    ...state,
    activeMemberId
  };

  saveDashboardState(nextState);

  return nextState;
}

export function appendInteraction(
  interaction: FamilyInteraction
): FamilyDashboardState {
  const state = loadDashboardState();
  const senderMemberId = interaction.memberId || state.activeMemberId;
  const encourageTaskId = `2026-07-10-${senderMemberId}-encourage-family`;
  const completedTaskIds =
    interaction.type === "encourage" && !state.completedTaskIds.includes(encourageTaskId)
      ? [...state.completedTaskIds, encourageTaskId]
      : state.completedTaskIds;
  const nextState: FamilyDashboardState = {
    ...state,
    interactions: [...state.interactions, interaction],
    completedTaskIds
  };

  saveDashboardState(nextState);

  return nextState;
}

export function saveGoals(goals: FamilyGoal[]): FamilyDashboardState {
  const state = loadDashboardState();
  const nextState: FamilyDashboardState = {
    ...state,
    goals
  };

  saveDashboardState(nextState);

  return nextState;
}

export function toggleTaskCompletion(taskId: string): FamilyDashboardState {
  const state = loadDashboardState();
  const completedTaskIds = state.completedTaskIds.includes(taskId)
    ? state.completedTaskIds.filter((id) => id !== taskId)
    : [...state.completedTaskIds, taskId];
  const nextState: FamilyDashboardState = {
    ...state,
    completedTaskIds
  };

  saveDashboardState(nextState);

  return nextState;
}
