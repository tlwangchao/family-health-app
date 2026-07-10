import { FAMILY_MEMBERS } from "@/lib/constants";
import type { DailyRecord, FamilyDashboardState } from "@/lib/types";

const STORAGE_KEY = "family-weight-loss-dashboard";

function createDefaultDashboardState(): FamilyDashboardState {
  return {
    activeMemberId: FAMILY_MEMBERS[0].id,
    records: []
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

  return JSON.parse(raw) as FamilyDashboardState;
}

export function saveDashboardState(state: FamilyDashboardState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function appendRecord(record: DailyRecord): FamilyDashboardState {
  const state = loadDashboardState();
  const nextState: FamilyDashboardState = {
    ...state,
    records: [...state.records, record]
  };

  saveDashboardState(nextState);

  return nextState;
}
