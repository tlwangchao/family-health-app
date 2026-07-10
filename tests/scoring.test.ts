import { describe, expect, it } from "vitest";
import { calculateCompletion } from "@/lib/scoring";
import type { DailyTask } from "@/lib/types";

describe("calculateCompletion", () => {
  it("returns the completed task ratio as an integer percentage", () => {
    const tasks: DailyTask[] = [
      {
        id: "1",
        memberId: "father",
        dateKey: "2026-07-10",
        type: "weigh-in",
        title: "晨起称重",
        status: "done"
      },
      {
        id: "2",
        memberId: "father",
        dateKey: "2026-07-10",
        type: "meal-log",
        title: "记录晚餐",
        status: "pending"
      },
      {
        id: "3",
        memberId: "father",
        dateKey: "2026-07-10",
        type: "workout",
        title: "完成运动",
        status: "done"
      }
    ];

    expect(calculateCompletion(tasks)).toBe(67);
  });
});
