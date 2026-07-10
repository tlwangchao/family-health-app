import { describe, expect, it } from "vitest";
import { loadDashboardState, saveDashboardState } from "@/lib/storage";

describe("dashboard storage", () => {
  it("persists and loads dashboard state from localStorage", () => {
    saveDashboardState({
      activeMemberId: "father",
      records: []
    });

    expect(loadDashboardState().activeMemberId).toBe("father");
  });
});
