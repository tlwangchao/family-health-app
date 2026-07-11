import { describe, expect, it } from "vitest";
import {
  calculateCompletion,
  calculateFamilyHeat,
  calculateMemberLeaderboard,
  calculateSupportTarget,
  calculateWeeklyChampion
} from "@/lib/scoring";
import type { DailyTask, FamilyDashboardState } from "@/lib/types";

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

  it("builds a family heat score from execution and interactions", () => {
    const state: FamilyDashboardState = {
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "鸡胸肉沙拉",
          mealType: "dinner",
          createdAt: "2026-07-10T12:00:00.000Z"
        }
      ],
      interactions: [
        {
          id: "interaction-1",
          memberId: "mother",
          type: "encourage",
          message: "给爸爸发送了鼓励",
          createdAt: "2026-07-10T13:00:00.000Z"
        },
        {
          id: "interaction-2",
          memberId: "daughter-1",
          type: "remind",
          message: "提醒妈妈继续记录",
          createdAt: "2026-07-10T13:10:00.000Z"
        }
      ],
      goals: [],
      completedTaskIds: ["2026-07-10-father-meal-log"]
    };

    expect(calculateFamilyHeat(state)).toEqual({
      score: 39,
      status: "还需要带动",
      executionCount: 1,
      interactionCount: 2,
      activeMemberCount: 3
    });
  });

  it("builds a member leaderboard with labels", () => {
    const state: FamilyDashboardState = {
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "鸡胸肉沙拉",
          mealType: "dinner",
          createdAt: "2026-07-10T12:00:00.000Z"
        },
        {
          id: "record-2",
          memberId: "mother",
          dateKey: "2026-07-10",
          category: "weight",
          note: "晨起空腹",
          value: "61.2",
          createdAt: "2026-07-10T07:10:00.000Z"
        }
      ],
      interactions: [
        {
          id: "interaction-1",
          memberId: "mother",
          type: "encourage",
          message: "给爸爸发送了鼓励",
          createdAt: "2026-07-10T13:00:00.000Z"
        },
        {
          id: "interaction-2",
          memberId: "father",
          type: "remind",
          message: "提醒妈妈继续记录",
          createdAt: "2026-07-10T13:10:00.000Z"
        }
      ],
      goals: [],
      completedTaskIds: ["2026-07-10-father-meal-log", "2026-07-10-mother-weigh-in"]
    };

    expect(calculateMemberLeaderboard(state).slice(0, 2)).toEqual([
      {
        memberId: "mother",
        name: "杨超",
        score: 18,
        label: "鼓励型成员",
        executionCount: 1,
        encourageCount: 1,
        remindCount: 0
      },
      {
        memberId: "father",
        name: "王超",
        score: 14,
        label: "推进型成员",
        executionCount: 1,
        encourageCount: 0,
        remindCount: 1
      }
    ]);
  });

  it("builds a weekly champion summary", () => {
    const state: FamilyDashboardState = {
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "mother",
          dateKey: "2026-07-10",
          category: "weight",
          note: "晨起空腹",
          value: "61.2",
          createdAt: "2026-07-10T07:10:00.000Z"
        }
      ],
      interactions: [
        {
          id: "interaction-1",
          memberId: "mother",
          type: "encourage",
          message: "给爸爸发送了鼓励",
          createdAt: "2026-07-10T13:00:00.000Z"
        }
      ],
      goals: [],
      completedTaskIds: ["2026-07-10-mother-weigh-in"]
    };

    expect(calculateWeeklyChampion(state)).toEqual({
      memberId: "mother",
      name: "杨超",
      score: 18,
      label: "鼓励型成员",
      message: "杨超现在领跑，全家再跟上一步，今天的节奏就能稳住。"
    });
  });

  it("builds a support target from the current leaderboard", () => {
    const state: FamilyDashboardState = {
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "mother",
          dateKey: "2026-07-10",
          category: "weight",
          note: "晨起空腹",
          value: "61.2",
          createdAt: "2026-07-10T07:10:00.000Z"
        }
      ],
      interactions: [
        {
          id: "interaction-1",
          memberId: "mother",
          type: "encourage",
          message: "给爸爸发送了鼓励",
          createdAt: "2026-07-10T13:00:00.000Z"
        }
      ],
      goals: [],
      completedTaskIds: ["2026-07-10-mother-weigh-in"]
    };

    expect(calculateSupportTarget(state)).toEqual({
      memberId: "father",
      name: "王超",
      message: "王超已经连续两天没记录了，杨超先去打个气。"
    });
  });

  it("falls back to the lowest-score member when no one has a two-day gap", () => {
    const state: FamilyDashboardState = {
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "mother",
          dateKey: "2026-07-10",
          category: "weight",
          note: "晨起空腹",
          value: "61.2",
          createdAt: "2026-07-10T07:10:00.000Z"
        },
        {
          id: "record-2",
          memberId: "father",
          dateKey: "2026-07-09",
          category: "meal",
          note: "清淡晚餐",
          mealType: "dinner",
          createdAt: "2026-07-09T18:00:00.000Z"
        },
        {
          id: "record-3",
          memberId: "daughter-1",
          dateKey: "2026-07-09",
          category: "sleep",
          note: "按时睡觉",
          createdAt: "2026-07-09T20:00:00.000Z"
        },
        {
          id: "record-4",
          memberId: "daughter-2",
          dateKey: "2026-07-09",
          category: "hydration",
          note: "喝水达标",
          createdAt: "2026-07-09T17:00:00.000Z"
        }
      ],
      interactions: [
        {
          id: "interaction-1",
          memberId: "mother",
          type: "encourage",
          message: "给爸爸发送了鼓励",
          createdAt: "2026-07-10T13:00:00.000Z"
        }
      ],
      goals: [],
      completedTaskIds: ["2026-07-10-mother-weigh-in"]
    };

    expect(calculateSupportTarget(state)).toEqual({
      memberId: "father",
      name: "王超",
      message: "杨超先给王超打个气，把今天第一步带起来。"
    });
  });
});
