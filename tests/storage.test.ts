import { describe, expect, it } from "vitest";
import {
  appendInteraction,
  loadDashboardState,
  saveDashboardState,
  toggleTaskCompletion
} from "@/lib/storage";

describe("dashboard storage", () => {
  it("persists and loads dashboard state from localStorage", () => {
    saveDashboardState({
      activeMemberId: "father",
      records: [],
      interactions: [],
      goals: [],
      completedTaskIds: []
    });

    expect(loadDashboardState().activeMemberId).toBe("father");
  });

  it("toggles task completion in localStorage", () => {
    saveDashboardState({
      activeMemberId: "father",
      records: [],
      interactions: [],
      goals: [],
      completedTaskIds: []
    });

    toggleTaskCompletion("2026-07-10-father-weigh-in");
    expect(loadDashboardState().completedTaskIds).toContain(
      "2026-07-10-father-weigh-in"
    );

    toggleTaskCompletion("2026-07-10-father-weigh-in");
    expect(loadDashboardState().completedTaskIds).not.toContain(
      "2026-07-10-father-weigh-in"
    );
  });

  it("only marks encourage-family complete for encourage interactions", () => {
    saveDashboardState({
      activeMemberId: "father",
      records: [],
      interactions: [],
      goals: [],
      completedTaskIds: []
    });

    appendInteraction({
      id: "remind-father",
      memberId: "father",
      type: "remind",
      message: "提醒爸爸继续记录",
      createdAt: "2026-07-10T00:00:00.000Z"
    });

    expect(loadDashboardState().completedTaskIds).not.toContain(
      "2026-07-10-father-encourage-family"
    );

    appendInteraction({
      id: "encourage-father",
      memberId: "father",
      type: "encourage",
      message: "给爸爸发送鼓励",
      createdAt: "2026-07-10T00:10:00.000Z"
    });

    expect(loadDashboardState().completedTaskIds).toContain(
      "2026-07-10-father-encourage-family"
    );
  });

  it("marks the sender's encourage task complete when target differs", () => {
    saveDashboardState({
      activeMemberId: "mother",
      records: [],
      interactions: [],
      goals: [],
      completedTaskIds: []
    });

    appendInteraction({
      id: "encourage-from-mother-to-father",
      memberId: "mother",
      targetMemberId: "father",
      type: "encourage",
      message: "给爸爸发送鼓励",
      createdAt: "2026-07-10T00:10:00.000Z"
    });

    expect(loadDashboardState().completedTaskIds).toContain(
      "2026-07-10-mother-encourage-family"
    );
    expect(loadDashboardState().completedTaskIds).not.toContain(
      "2026-07-10-father-encourage-family"
    );
  });
});
