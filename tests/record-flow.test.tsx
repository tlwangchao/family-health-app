import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import RecordPage from "@/app/record/page";
import { buildEncouragementMessage } from "@/lib/encouragement";

test("submits a meal record quickly", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/餐次/i), {
    target: { value: "dinner" }
  });
  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "鸡胸肉和蔬菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  expect(screen.getByText(/记录已保存/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /再记一条饮食/i })).toBeInTheDocument();
});

test("shows goal progress feedback after saving a related record", () => {
  window.localStorage.setItem(
    "family-weight-loss-dashboard",
    JSON.stringify({
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "中午少油少盐",
          mealType: "lunch",
          createdAt: "2026-07-10T12:00:00.000Z"
        }
      ],
      interactions: [],
      goals: [
        {
          id: "goal-1",
          title: "爸爸本周饮食记录至少 5 次",
          scope: "father",
          targetCount: 5
        }
      ],
      completedTaskIds: []
    })
  );

  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "晚餐控制主食" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  expect(screen.getByText(/记录已保存/i)).toBeInTheDocument();
  expect(
    screen.getByText(/已推进 爸爸本周饮食记录至少 5 次，当前 2 \/ 5 次。/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/下一步：今天先完成 1 次爸爸记录/i)).toBeInTheDocument();
});

test("prioritizes the most urgent goal when one record matches multiple goals", () => {
  window.localStorage.setItem(
    "family-weight-loss-dashboard",
    JSON.stringify({
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "早餐控制油盐",
          mealType: "breakfast",
          createdAt: "2026-07-10T08:00:00.000Z"
        },
        {
          id: "record-2",
          memberId: "mother",
          dateKey: "2026-07-10",
          category: "meal",
          note: "午餐清淡",
          mealType: "lunch",
          createdAt: "2026-07-10T12:00:00.000Z"
        },
        {
          id: "record-3",
          memberId: "daughter-1",
          dateKey: "2026-07-10",
          category: "meal",
          note: "晚餐少饮料",
          mealType: "dinner",
          createdAt: "2026-07-10T18:00:00.000Z"
        }
      ],
      interactions: [],
      goals: [
        {
          id: "goal-2",
          title: "全家本周饮食记录至少 6 次",
          scope: "family",
          targetCount: 6
        },
        {
          id: "goal-1",
          title: "爸爸本周饮食记录至少 3 次",
          scope: "father",
          targetCount: 3
        }
      ],
      completedTaskIds: []
    })
  );

  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "晚餐继续少主食" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  expect(
    screen.getByText(/已推进 爸爸本周饮食记录至少 3 次，当前 2 \/ 3 次。/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/下一步：今天先完成 1 次爸爸记录/i)).toBeInTheDocument();
  expect(
    screen.queryByText(/已推进 全家本周饮食记录至少 6 次，当前 4 \/ 6 次。/i)
  ).not.toBeInTheDocument();
});

test("switches to keep-steady guidance after the goal is reached", () => {
  window.localStorage.setItem(
    "family-weight-loss-dashboard",
    JSON.stringify({
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "早餐清淡",
          mealType: "breakfast",
          createdAt: "2026-07-10T08:00:00.000Z"
        }
      ],
      interactions: [],
      goals: [
        {
          id: "goal-1",
          title: "爸爸本周饮食记录至少 2 次",
          scope: "father",
          targetCount: 2
        }
      ],
      completedTaskIds: []
    })
  );

  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "晚餐继续少主食" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  expect(
    screen.getByText(/已推进 爸爸本周饮食记录至少 2 次，当前 2 \/ 2 次。/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/下一步：这条目标已达标，今天继续保持住。/i)).toBeInTheDocument();
});

test("shows an encouragement entry point in feedback card and stores the interaction", () => {
  window.localStorage.setItem(
    "family-weight-loss-dashboard",
    JSON.stringify({
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "早餐清淡",
          mealType: "breakfast",
          createdAt: "2026-07-10T08:00:00.000Z"
        }
      ],
      interactions: [],
      goals: [
        {
          id: "goal-1",
          title: "爸爸本周饮食记录至少 5 次",
          scope: "father",
          targetCount: 5
        }
      ],
      completedTaskIds: []
    })
  );

  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "晚餐继续少主食" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  fireEvent.click(screen.getByRole("button", { name: /鼓励杨超/i }));

  expect(screen.getByText(/已给杨超打气/i)).toBeInTheDocument();
  expect(screen.getByText(/刚刚发出：/i)).toBeInTheDocument();
  expect(
    screen.getByText(buildEncouragementMessage("mother", "weigh-in", "2026-07-10"))
  ).toBeInTheDocument();

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );

  expect(state.interactions).toHaveLength(1);
  expect(state.interactions[0].memberId).toBe("father");
  expect(state.interactions[0].targetMemberId).toBe("mother");
  expect(state.interactions[0].type).toBe("encourage");
  expect(state.completedTaskIds).toContain("2026-07-10-father-encourage-family");
});

test("clears old feedback when the next input starts", () => {
  window.localStorage.setItem(
    "family-weight-loss-dashboard",
    JSON.stringify({
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "早餐清淡",
          mealType: "breakfast",
          createdAt: "2026-07-10T08:00:00.000Z"
        }
      ],
      interactions: [],
      goals: [
        {
          id: "goal-1",
          title: "爸爸本周饮食记录至少 5 次",
          scope: "father",
          targetCount: 5
        }
      ],
      completedTaskIds: []
    })
  );

  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "晚餐继续少主食" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));
  fireEvent.click(screen.getByRole("button", { name: /鼓励杨超/i }));

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "准备记录下一条" }
  });

  expect(screen.queryByText(/记录已保存/i)).not.toBeInTheDocument();
  expect(
    screen.queryByText(/已推进 爸爸本周饮食记录至少 5 次，当前 2 \/ 5 次。/i)
  ).not.toBeInTheDocument();
  expect(screen.queryByText(/已给杨超打气/i)).not.toBeInTheDocument();
  expect(screen.queryByText(/刚刚发出：/i)).not.toBeInTheDocument();
});

test("lets the user quickly continue with another record of the same type", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/餐次/i), {
    target: { value: "dinner" }
  });
  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "鸡胸肉和蔬菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  fireEvent.click(screen.getByRole("button", { name: /再记一条饮食/i }));

  expect(screen.queryByText(/记录已保存/i)).not.toBeInTheDocument();
  expect(screen.getByLabelText(/记录类型/i)).toHaveValue("meal");
  expect(screen.getByLabelText(/餐次/i)).toHaveValue("dinner");
  expect(screen.getByLabelText(/内容/i)).toHaveValue("");
});

test("shows today's same-type count after consecutive saves", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/餐次/i), {
    target: { value: "dinner" }
  });
  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "鸡胸肉和蔬菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));
  fireEvent.click(screen.getByRole("button", { name: /再记一条饮食/i }));

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "西兰花和玉米" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  expect(screen.getByText(/今天已记 2 条饮食/i)).toBeInTheDocument();
  expect(screen.getByText(/连续完成 2 条饮食，今天节奏起来了。/i)).toBeInTheDocument();
});

test("can reuse the previous note during quick continue", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/餐次/i), {
    target: { value: "dinner" }
  });
  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "鸡胸肉和蔬菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));
  fireEvent.click(screen.getByRole("button", { name: /再记一条饮食/i }));
  fireEvent.click(screen.getByRole("button", { name: /沿用上一条内容/i }));

  expect(screen.getByLabelText(/内容/i)).toHaveValue("鸡胸肉和蔬菜");
  expect(screen.getByText(/上一条：鸡胸肉和蔬菜/i)).toBeInTheDocument();
});

test("upgrades the light reward message after the third consecutive save", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/餐次/i), {
    target: { value: "dinner" }
  });

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "鸡胸肉和蔬菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));
  fireEvent.click(screen.getByRole("button", { name: /再记一条饮食/i }));

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "西兰花和玉米" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));
  fireEvent.click(screen.getByRole("button", { name: /再记一条饮食/i }));

  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "豆腐和青菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  expect(screen.getByText(/今天已记 3 条饮食/i)).toBeInTheDocument();
  expect(screen.getByText(/连续完成 3 条饮食，今天这一项已经很稳了。/i)).toBeInTheDocument();
});

test("saves the record under the selected family member", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/当前成员/i), {
    target: { value: "mother" }
  });
  fireEvent.change(screen.getByLabelText(/餐次/i), {
    target: { value: "lunch" }
  });
  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "清蒸鱼和青菜" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );

  expect(state.activeMemberId).toBe("mother");
  expect(state.records.at(-1).memberId).toBe("mother");
  expect(state.completedTaskIds).toContain("2026-07-10-mother-meal-log");
});

test("saves a weight record for a parent", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/当前成员/i), {
    target: { value: "father" }
  });
  fireEvent.change(screen.getByLabelText(/记录类型/i), {
    target: { value: "weight" }
  });
  fireEvent.change(screen.getByLabelText(/体重 \(kg\)/i), {
    target: { value: "78.5" }
  });
  fireEvent.change(screen.getByLabelText(/内容/i), {
    target: { value: "晨起空腹" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );

  expect(state.records.at(-1).category).toBe("weight");
  expect(state.records.at(-1).value).toBe("78.5");
  expect(state.completedTaskIds).toContain("2026-07-10-father-weigh-in");
});

test("saves a lightweight healthy record for a child", () => {
  render(<RecordPage />);

  fireEvent.change(screen.getByLabelText(/当前成员/i), {
    target: { value: "daughter-1" }
  });
  fireEvent.change(screen.getByLabelText(/今天做到了什么/i), {
    target: { value: "sleep" }
  });
  fireEvent.change(screen.getByLabelText(/今天的小进步/i), {
    target: { value: "按时睡觉并整理书包" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存记录/i }));

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );

  expect(state.records.at(-1).memberId).toBe("daughter-1");
  expect(state.records.at(-1).category).toBe("sleep");
  expect(state.completedTaskIds).toContain("2026-07-10-daughter-1-habit-check");
});
