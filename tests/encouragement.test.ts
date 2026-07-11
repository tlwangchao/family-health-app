import { describe, expect, it } from "vitest";
import {
  buildEncouragementMessage,
  resolveEncourageReasonFromState,
  resolveEncourageReasonFromTask
} from "@/lib/encouragement";
import type { FamilyDashboardState } from "@/lib/types";

describe("encouragement copy", () => {
  it("builds role-aware messages for parents and children", () => {
    expect(buildEncouragementMessage("father", "weigh-in", "2026-07-10")).toMatch(
      /爸爸，.*(带个头|拉起来|跟上)。/
    );
    expect(buildEncouragementMessage("mother", "meal-log", "2026-07-10")).toMatch(
      /妈妈，.*(稳稳来|往前走了一步|按自己的节奏来)。/
    );
    expect(buildEncouragementMessage("daughter-1", "habit-check", "2026-07-10")).toMatch(
      /芊洋，.*(小目标|越来越稳|又近一点)/
    );
    expect(buildEncouragementMessage("daughter-2", "habit-check", "2026-07-10")).toMatch(
      /梓阳，.*(轻松拿下一分|过关啦|轻轻松松拿下它)。/
    );
  });

  it("rotates copy by day but stays stable within the same day", () => {
    const first = buildEncouragementMessage("father", "weigh-in", "2026-07-10");
    const second = buildEncouragementMessage("father", "weigh-in", "2026-07-10");
    const nextDay = buildEncouragementMessage("father", "weigh-in", "2026-07-11");

    expect(first).toBe(second);
    expect(nextDay).not.toBe(first);
  });

  it("resolves encouragement reasons from task types", () => {
    expect(resolveEncourageReasonFromTask("weigh-in")).toBe("weigh-in");
    expect(resolveEncourageReasonFromTask("habit-check")).toBe("habit-check");
    expect(resolveEncourageReasonFromTask("encourage-family")).toBe("generic");
  });

  it("resolves encouragement reasons from today's record gaps", () => {
    const state: FamilyDashboardState = {
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "weight",
          note: "晨起空腹",
          value: "80.0",
          createdAt: "2026-07-10T07:00:00.000Z"
        }
      ],
      interactions: [],
      goals: [],
      completedTaskIds: []
    };

    expect(resolveEncourageReasonFromState(state, "father")).toBe("meal-log");
    expect(resolveEncourageReasonFromState(state, "mother")).toBe("weigh-in");
    expect(resolveEncourageReasonFromState(state, "daughter-2")).toBe("habit-check");
  });
});
