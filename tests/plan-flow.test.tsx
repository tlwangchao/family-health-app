import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import PlanPage from "@/app/plan/page";
import HomePage from "@/app/page";

test("saves a new family goal", () => {
  render(<PlanPage />);

  expect(screen.getByText(/还没有计划/i)).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/目标对象/i), {
    target: { value: "family" }
  });
  fireEvent.change(screen.getByLabelText(/目标内容/i), {
    target: { value: "本周全家晚饭后散步 4 次" }
  });
  fireEvent.change(screen.getByLabelText(/本周目标次数/i), {
    target: { value: "4" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存目标/i }));

  expect(screen.getByText(/目标已保存/i)).toBeInTheDocument();

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );

  expect(state.goals).toHaveLength(1);
  expect(state.goals[0].title).toBe("本周全家晚饭后散步 4 次");
  expect(state.goals[0].scope).toBe("family");
  expect(state.goals[0].targetCount).toBe(4);
  expect(screen.getByText(/今日优先推进/i)).toBeInTheDocument();
  expect(screen.getByText(/待优先推进/i)).toBeInTheDocument();
  expect(screen.getAllByText(/今天还没起步/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/今日动作拆解/i)).toBeInTheDocument();
  expect(screen.getAllByText(/今天先安排 1 次全家散步/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/本周分工/i)).toBeInTheDocument();
  expect(screen.getByText(/王超：待接力/i)).toBeInTheDocument();
  expect(screen.getByText(/王梓阳：待接力/i)).toBeInTheDocument();
  expect(screen.getByText(/本周判断：当前还没人起步，先推动王超开始第一步。/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /提醒王超接力这个目标/i }));
  expect(screen.getByText(/已提醒王超接力：本周全家晚饭后散步 4 次/i)).toBeInTheDocument();
});

test("edits and deletes goals, and syncs goal action to home page", () => {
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
          note: "鸡胸肉沙拉",
          mealType: "dinner",
          createdAt: "2026-07-10T12:00:00.000Z"
        }
      ],
      interactions: [],
      goals: [],
      completedTaskIds: []
    })
  );

  render(<PlanPage />);

  fireEvent.change(screen.getByLabelText(/目标对象/i), {
    target: { value: "father" }
  });
  fireEvent.change(screen.getByLabelText(/目标内容/i), {
    target: { value: "爸爸本周至少记录 3 次" }
  });
  fireEvent.change(screen.getByLabelText(/本周目标次数/i), {
    target: { value: "3" }
  });
  fireEvent.click(screen.getByRole("button", { name: /保存目标/i }));

  fireEvent.click(screen.getByRole("button", { name: /编辑目标/i }));
  expect(screen.getByText(/正在编辑：爸爸本周至少记录 3 次/i)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/目标内容/i), {
    target: { value: "爸爸本周饮食记录至少 5 次" }
  });
  fireEvent.change(screen.getByLabelText(/本周目标次数/i), {
    target: { value: "5" }
  });
  fireEvent.click(screen.getByRole("button", { name: /更新目标/i }));

  expect(screen.getByText(/目标已更新/i)).toBeInTheDocument();
  expect(screen.getAllByText(/爸爸本周饮食记录至少 5 次/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/当前已完成 1 \/ 5 次/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/进行中/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/今天先完成 1 次爸爸记录/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/本周分工/i)).toBeInTheDocument();
  expect(screen.getByText(/王超：已完成 1 次/i)).toBeInTheDocument();
  expect(screen.getByText(/本周判断：王超正在带头，下一步继续把这条目标往前推。/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /给王超发一句鼓励/i }));
  expect(screen.getByText(/已给王超打气：爸爸本周饮食记录至少 5 次/i)).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole("button", { name: /为“爸爸本周饮食记录至少 5 次”记 1 次完成/i })
  );
  expect(screen.getByText(/已推进 1 次：爸爸本周饮食记录至少 5 次/i)).toBeInTheDocument();
  expect(screen.getAllByText(/当前已完成 2 \/ 5 次/i).length).toBeGreaterThan(0);

  cleanup();
  render(<HomePage />);
  expect(screen.getAllByText(/今日建议：今天先完成 1 次爸爸记录/i).length).toBeGreaterThan(0);

  cleanup();
  render(<PlanPage />);
  fireEvent.click(screen.getByRole("button", { name: /删除目标/i }));
  expect(screen.getByText(/目标已删除/i)).toBeInTheDocument();

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );

  expect(state.goals).toHaveLength(0);
  expect(state.records).toHaveLength(2);
  expect(state.interactions).toHaveLength(1);
});
