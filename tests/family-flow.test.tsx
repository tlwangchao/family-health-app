import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import FamilyPage from "@/app/family/page";
import { buildEncouragementMessage } from "@/lib/encouragement";
import { saveDashboardState } from "@/lib/storage";

test("sends an encouragement interaction and stores it", () => {
  saveDashboardState({
    activeMemberId: "mother",
    records: [],
    interactions: [],
    goals: [],
    completedTaskIds: []
  });

  render(<FamilyPage />);

  expect(screen.getByText(/杨超今天的鼓励家人任务待完成/i)).toBeInTheDocument();
  expect(screen.getByText(/当前以杨超身份发起互动/i)).toBeInTheDocument();
  expect(screen.getAllByText(/今天已收到 0 次互动/i).length).toBeGreaterThan(0);

  fireEvent.click(screen.getAllByRole("button", { name: /发送鼓励/i })[0]);
  expect(screen.getByText(/已给王超打气，也完成了杨超今天的鼓励家人任务/i)).toBeInTheDocument();

  fireEvent.click(screen.getAllByRole("button", { name: /发送提醒/i })[1]);

  expect(screen.getByText(/已发送提醒/i)).toBeInTheDocument();
  expect(screen.getByText(/杨超今天的鼓励家人任务已完成/i)).toBeInTheDocument();
  expect(
    screen.getByText(buildEncouragementMessage("father", "weigh-in", "2026-07-10"))
  ).toBeInTheDocument();
  expect(screen.getByText(/提醒 杨超 继续记录/i)).toBeInTheDocument();
  expect(screen.getByText(/已发送 2 次/i)).toBeInTheDocument();

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );

  expect(state.interactions).toHaveLength(2);
  expect(state.interactions[0].type).toBe("encourage");
  expect(state.interactions[0].memberId).toBe("mother");
  expect(state.interactions[0].targetMemberId).toBe("father");
  expect(state.interactions[1].type).toBe("remind");
  expect(state.interactions[1].memberId).toBe("mother");
  expect(state.interactions[1].targetMemberId).toBe("mother");
  expect(state.completedTaskIds).toContain("2026-07-10-mother-encourage-family");
  expect(state.completedTaskIds).not.toContain("2026-07-10-father-encourage-family");
});
