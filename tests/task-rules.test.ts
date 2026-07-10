import { describe, expect, it } from "vitest";
import { FAMILY_MEMBERS } from "@/lib/constants";
import { buildDailyTasks } from "@/lib/task-rules";

describe("buildDailyTasks", () => {
  it("creates weight-loss tasks for parents", () => {
    const tasks = buildDailyTasks(FAMILY_MEMBERS[0], "2026-07-10");

    expect(tasks.map((task) => task.type)).toContain("weigh-in");
    expect(tasks.map((task) => task.type)).toContain("meal-log");
    expect(tasks.map((task) => task.type)).toContain("workout");
  });

  it("does not create weight-loss tasks for children", () => {
    const tasks = buildDailyTasks(FAMILY_MEMBERS[2], "2026-07-10");

    expect(tasks.map((task) => task.type)).not.toContain("weigh-in");
    expect(tasks.map((task) => task.type)).toContain("habit-check");
    expect(tasks.map((task) => task.type)).toContain("encourage-family");
  });
});
