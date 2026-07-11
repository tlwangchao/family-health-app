import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import HomePage from "@/app/page";
import FamilyPage from "@/app/family/page";
import PlanPage from "@/app/plan/page";
import TrendsPage from "@/app/trends/page";
import { buildEncouragementMessage } from "@/lib/encouragement";

test("renders dashboard shell navigation", () => {
  render(<HomePage />);
  expect(
    screen.getByRole("heading", { name: /家庭减肥指挥台/i })
  ).toBeInTheDocument();
  expect(screen.getByText(/把“减脂家”放到手机首页/i)).toBeInTheDocument();
  expect(screen.getByText(/安装后图标名称会显示为“减脂家”/i)).toBeInTheDocument();
  expect(screen.getByText(/本周家庭冠军/i)).toBeInTheDocument();
  expect(screen.getByText(/今天先完成第一条健康记录，把全家状态带起来。/i)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /记录/i })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /趋势/i })).toBeInTheDocument();
});

test("renders today's overview and family members", () => {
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
      interactions: [
        {
          id: "interaction-1",
          memberId: "mother",
          type: "encourage",
          message: "给爸爸发送了鼓励",
          createdAt: "2026-07-10T13:00:00.000Z"
        }
      ],
      goals: [
        {
          id: "goal-1",
          scope: "family",
          title: "本周全家晚饭后散步 4 次",
          targetCount: 4
        }
      ]
    })
  );

  render(<HomePage />);
  expect(screen.getByText(/本周家庭冠军/i)).toBeInTheDocument();
  expect(screen.getAllByText(/杨超/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/杨超现在领跑，全家再跟上一步，今天的节奏就能稳住。/i)).toBeInTheDocument();
  expect(
    screen.getByText(/王芊洋已经连续两天没记录了，杨超先去打个气。/i)
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /一键鼓励王芊洋/i })).toBeInTheDocument();
  expect(screen.getByText(/今日总览/i)).toBeInTheDocument();
  expect(screen.getByText(/主任务卡/i)).toBeInTheDocument();
  expect(screen.getAllByText(/完成度 0%/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/当前目标/i)).toBeInTheDocument();
  expect(screen.getAllByText(/本周全家晚饭后散步 4 次/i).length).toBeGreaterThan(0);
  expect(
    screen.getAllByText(/本周判断：当前还没人起步，先推动王超开始第一步。/i).length
  ).toBeGreaterThan(0);
  expect(screen.getByText(/首页家庭周报/i)).toBeInTheDocument();
  expect(screen.getByText(/杨超当前领先 10 分/i)).toBeInTheDocument();
  expect(screen.getByText(/王超还差 6 项/i)).toBeInTheDocument();
  expect(
    screen.getAllByText(
      (_, element) => element?.textContent?.includes("完成健康习惯") ?? false
    ).length
  ).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: /按建议执行/i })).toBeInTheDocument();
  expect(screen.getByText(/本周信号/i)).toBeInTheDocument();
  expect(screen.getByText(/已记录饮食 1 次/i)).toBeInTheDocument();
  expect(screen.getByText(/已互动 1 次/i)).toBeInTheDocument();
  expect(screen.getByText(/本周家庭协作热度/i)).toBeInTheDocument();
  expect(screen.getByText(/^28 分$/i)).toBeInTheDocument();
  expect(screen.getByText(/已推进 1 次，互动 1 次/i)).toBeInTheDocument();
  expect(screen.getByText(/家庭协作排行榜/i)).toBeInTheDocument();
  expect(screen.getByText(/第 1 名/i)).toBeInTheDocument();
  expect(screen.getAllByText(/杨超/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/10 分/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/鼓励型成员/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/家庭互动任务墙/i)).toBeInTheDocument();
  expect(screen.getAllByText(/需要先带动一下/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/今天已完成：暂时还没有/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/当前缺口：晨起称重、记录三餐/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/最近互动：给爸爸发送了鼓励/i)).toBeInTheDocument();
  expect(screen.getAllByRole("button", { name: /发送鼓励/i }).length).toBeGreaterThan(0);
  expect(screen.getAllByRole("button", { name: /提醒记录/i }).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/晨起称重/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/王超/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/杨超/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/王芊洋/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/王梓阳/i).length).toBeGreaterThan(0);
});

test("renders trend, family, and goal pages", () => {
  window.localStorage.setItem(
    "family-weight-loss-dashboard",
    JSON.stringify({
      activeMemberId: "father",
      records: [
        {
          id: "record-1",
          memberId: "father",
          dateKey: "2026-07-08",
          category: "weight",
          note: "晨起空腹",
          value: "80.0",
          createdAt: "2026-07-08T07:00:00.000Z"
        },
        {
          id: "record-2",
          memberId: "father",
          dateKey: "2026-07-10",
          category: "meal",
          note: "鸡胸肉沙拉",
          mealType: "dinner",
          createdAt: "2026-07-10T12:00:00.000Z"
        },
        {
          id: "record-3",
          memberId: "mother",
          dateKey: "2026-07-08",
          category: "weight",
          note: "晨起空腹",
          value: "62.0",
          createdAt: "2026-07-08T07:10:00.000Z"
        },
        {
          id: "record-4",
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
          memberId: "father",
          type: "encourage",
          message: "给妈妈发送了鼓励",
          createdAt: "2026-07-10T13:00:00.000Z"
        }
      ],
      goals: [
        {
          id: "goal-1",
          scope: "father",
          title: "爸爸本周至少记录 3 次",
          targetCount: 3
        },
        {
          id: "goal-2",
          scope: "mother",
          title: "妈妈本周至少记录 2 次",
          targetCount: 2
        },
        {
          id: "goal-3",
          scope: "family",
          title: "本周全家晚饭后散步 4 次",
          targetCount: 4
        }
      ]
    })
  );

  render(<HomePage />);
  expect(screen.getByText(/本周家庭冠军/i)).toBeInTheDocument();
  expect(screen.getAllByText(/王超/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/王超现在领跑，全家再跟上一步，今天的节奏就能稳住。/i)).toBeInTheDocument();
  expect(
    screen.getByText(/王芊洋已经连续两天没记录了，王超先去打个气。/i)
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /一键鼓励王芊洋/i })).toBeInTheDocument();
  expect(screen.getByText(/首页家庭周报/i)).toBeInTheDocument();
  expect(screen.getByText(/王超当前领先 18 分/i)).toBeInTheDocument();
  expect(screen.getByText(/王超还差 6 项/i)).toBeInTheDocument();
  expect(
    screen.getAllByText(
      (_, element) => element?.textContent?.includes("完成健康习惯") ?? false
    ).length
  ).toBeGreaterThan(0);
  expect(screen.getByRole("button", { name: /按建议执行/i })).toBeInTheDocument();
  expect(screen.getByText(/本周判断：王超正在带头，下一步继续把这条目标往前推。/i)).toBeInTheDocument();
  expect(screen.getByText(/当前最该推的计划/i)).toBeInTheDocument();
  expect(screen.getByText(/爸爸本周进度/i)).toBeInTheDocument();
  expect(screen.getByText(/已完成 2 \/ 3 次/i)).toBeInTheDocument();
  expect(screen.getByText(/需提醒/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /提醒爸爸继续记录/i })).toBeInTheDocument();
  expect(screen.getByText(/妈妈本周进度/i)).toBeInTheDocument();
  expect(screen.getByText(/已完成 2 \/ 2 次/i)).toBeInTheDocument();
  expect(screen.getByText(/已达标/i)).toBeInTheDocument();
  expect(screen.getByText(/本周减重摘要/i)).toBeInTheDocument();
  expect(screen.getByText(/爸爸较本周起点 0.0 kg/i)).toBeInTheDocument();
  expect(screen.getByText(/妈妈较本周起点 -0.8 kg/i)).toBeInTheDocument();
  expect(screen.getByText(/今日缺口提醒/i)).toBeInTheDocument();
  expect(screen.getByText(/爸爸今天还没记录体重/i)).toBeInTheDocument();
  expect(screen.getByText(/妈妈今天还没记录饮食/i)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /提醒爸爸记录体重/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /提醒妈妈记录饮食/i })).toBeInTheDocument();
  expect(screen.getByText(/^36 分$/i)).toBeInTheDocument();
  expect(screen.getByText(/已推进 2 次，互动 1 次/i)).toBeInTheDocument();
  expect(screen.getByText(/家庭协作排行榜/i)).toBeInTheDocument();
  expect(screen.getAllByText(/王超/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/18 分/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/鼓励型成员/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/家庭互动任务墙/i)).toBeInTheDocument();
  expect(screen.getAllByText(/需要先带动一下/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/今天已完成：暂时还没有/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/当前缺口：晨起称重、记录三餐/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/最近互动：给妈妈发送了鼓励/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /按建议执行/i }));
  expect(
    screen.getByText(/已按建议给芊洋打气，也完成了爸爸今天的鼓励家人任务/i)
  ).toBeInTheDocument();
  expect(screen.getByText(/^51 分$/i)).toBeInTheDocument();
  expect(
    screen.getAllByText(
      `最近互动：${buildEncouragementMessage("daughter-1", "habit-check", "2026-07-10")}`
    ).length
  ).toBeGreaterThan(0);
  let dashboardState = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );
  expect(dashboardState.completedTaskIds).toContain("2026-07-10-father-encourage-family");
  expect(dashboardState.completedTaskIds).not.toEqual(
    expect.arrayContaining([
      expect.stringMatching(/^2026-07-10-daughter-(1|2)-encourage-family$/)
    ])
  );

  fireEvent.click(screen.getByRole("button", { name: /一键鼓励/i }));
  expect(screen.getByText(/已由王超给王芊洋打气/i)).toBeInTheDocument();
  expect(screen.getByText(/^61 分$/i)).toBeInTheDocument();
  expect(screen.getAllByText(/38 分/i).length).toBeGreaterThan(0);
  expect(
    screen.getAllByText(
      `最近互动：${buildEncouragementMessage("daughter-1", "habit-check", "2026-07-10")}`
    ).length
  ).toBeGreaterThan(0);

  fireEvent.click(screen.getAllByRole("button", { name: /提醒记录/i })[0]);
  expect(screen.getByText(/已提醒爸爸继续记录/i)).toBeInTheDocument();
  expect(screen.getByText(/最近互动：提醒爸爸继续记录/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /提醒爸爸继续记录/i }));
  expect(screen.getByText(/已提醒爸爸继续记录/i)).toBeInTheDocument();
  expect(screen.getByText(/^73 分$/i)).toBeInTheDocument();
  expect(screen.getByText(/推进稳定/i)).toBeInTheDocument();
  expect(screen.getAllByText(/50 分/i).length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole("button", { name: /提醒妈妈记录饮食/i }));
  expect(screen.getByText(/已提醒妈妈记录饮食/i)).toBeInTheDocument();
  expect(screen.getByText(/^79 分$/i)).toBeInTheDocument();
  expect(screen.getAllByText(/8 分/i).length).toBeGreaterThan(0);

  dashboardState = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );
  expect(dashboardState.interactions).toHaveLength(6);
  expect(dashboardState.interactions.at(-1).type).toBe("remind");
  expect(dashboardState.completedTaskIds).toContain("2026-07-10-father-encourage-family");
  expect(dashboardState.completedTaskIds).not.toContain("2026-07-10-mother-encourage-family");

  render(<TrendsPage />);
  expect(screen.getByText(/体重趋势/i)).toBeInTheDocument();
  expect(screen.getAllByText(/^4$/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/^3$/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/活跃天数/i)).toBeInTheDocument();
  expect(screen.getByText(/爸爸连续记录/i)).toBeInTheDocument();
  expect(screen.getByText(/妈妈连续记录/i)).toBeInTheDocument();
  expect(screen.getByText(/最近 7 天执行节奏/i)).toBeInTheDocument();
  expect(screen.getByText(/家庭净变化/i)).toBeInTheDocument();
  expect(screen.getAllByText(/-0.8 kg/i).length).toBeGreaterThan(1);
  expect(screen.getAllByText(/2 次/i).length).toBeGreaterThan(1);
  expect(screen.getByText(/家庭分布/i)).toBeInTheDocument();
  expect(screen.getByText(/谁在稳定推进/i)).toBeInTheDocument();
  expect(screen.getAllByText(/累计记录 2 次/i).length).toBeGreaterThan(1);
  expect(screen.getAllByText(/累计记录 0 次/i).length).toBeGreaterThan(1);
  expect(screen.getByText(/爸爸执行/i)).toBeInTheDocument();
  expect(screen.getByText(/妈妈执行/i)).toBeInTheDocument();
  expect(screen.getByText(/全家协作/i)).toBeInTheDocument();
  expect(screen.getAllByText(/爸爸已记录 2 次/i).length).toBeGreaterThan(1);
  expect(screen.getAllByText(/妈妈已记录 2 次/i).length).toBeGreaterThan(1);
  expect(screen.getByText(/爸爸较起点 0.0 kg/i)).toBeInTheDocument();
  expect(screen.getByText(/妈妈较起点 -0.8 kg/i)).toBeInTheDocument();
  expect(screen.getByText(/全家目标 3 个/i)).toBeInTheDocument();

  render(<FamilyPage />);
  expect(screen.getAllByText(/家庭互动/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/王超今天的鼓励家人任务已完成/i)).toBeInTheDocument();

  render(<PlanPage />);
  expect(screen.getByText(/阶段目标/i)).toBeInTheDocument();
});

test("toggles daily task completion from the dashboard", () => {
  window.localStorage.setItem(
    "family-weight-loss-dashboard",
    JSON.stringify({
      activeMemberId: "father",
      records: [],
      interactions: [],
      goals: [],
      completedTaskIds: []
    })
  );

  render(<HomePage />);

  fireEvent.click(screen.getByRole("button", { name: /完成 王超 晨起称重/i }));
  expect(screen.getByText(/已完成 王超 晨起称重/i)).toBeInTheDocument();
  expect(screen.getByText(/王超现在领跑，全家再跟上一步，今天的节奏就能稳住。/i)).toBeInTheDocument();
  expect(screen.getByText(/杨超已经连续两天没记录了，王超先去打个气。/i)).toBeInTheDocument();
  expect(screen.getByText(/^13 分$/i)).toBeInTheDocument();
  expect(screen.getAllByText(/8 分/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/参与中/i).length).toBeGreaterThan(0);
  expect(
    screen.getAllByText((_, element) => element?.textContent === "完成度 17%").length
  ).toBeGreaterThan(0);
  expect(screen.getAllByText(/已完成：晨起称重/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/待完成：记录三餐、完成运动/i)).toBeInTheDocument();

  const state = JSON.parse(
    window.localStorage.getItem("family-weight-loss-dashboard") ?? "{}"
  );
  expect(state.completedTaskIds).toContain("2026-07-10-father-weigh-in");
});
