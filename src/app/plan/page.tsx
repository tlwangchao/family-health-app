"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/app-shell";
import {
  appendInteraction,
  loadDashboardState,
  saveGoals,
  saveDashboardState
} from "@/lib/storage";
import {
  buildGoalAssignments,
  buildGoalScopeLabel,
  buildGoalWeeklySummary,
  calculateGoalProgress,
  deriveGoalActions,
  resolveGoalCategory,
  resolveGoalCheckInMemberId
} from "@/lib/goal-actions";
import {
  buildEncouragementMessage,
  resolveEncourageReasonFromState
} from "@/lib/encouragement";
import type { DailyRecord, FamilyInteraction } from "@/lib/types";
import type { FamilyGoal } from "@/lib/types";

function PlanForm() {
  const initialState = loadDashboardState();
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [scope, setScope] = useState<FamilyGoal["scope"]>("family");
  const [title, setTitle] = useState("");
  const [targetCount, setTargetCount] = useState("4");
  const [saved, setSaved] = useState("");
  const [goals, setGoals] = useState<FamilyGoal[]>(initialState.goals);
  const [records, setRecords] = useState(initialState.records);
  const [interactions, setInteractions] = useState<FamilyInteraction[]>(initialState.interactions);

  function resetForm() {
    setEditingGoalId(null);
    setScope("family");
    setTitle("");
    setTargetCount("4");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const goal: FamilyGoal = {
      id: editingGoalId ?? `${Date.now()}`,
      scope,
      title,
      targetCount: Number(targetCount)
    };

    const nextGoals = editingGoalId
      ? goals.map((item) => (item.id === editingGoalId ? goal : item))
      : [...goals, goal];
    saveGoals(nextGoals);
    setGoals(nextGoals);
    setSaved(editingGoalId ? "目标已更新" : "目标已保存");
    resetForm();
  }

  function handleEdit(goal: FamilyGoal) {
    setEditingGoalId(goal.id);
    setScope(goal.scope);
    setTitle(goal.title);
    setTargetCount(String(goal.targetCount));
    setSaved(`正在编辑：${goal.title}`);
  }

  function handleDelete(goalId: string) {
    const nextGoals = goals.filter((goal) => goal.id !== goalId);

    saveGoals(nextGoals);
    setGoals(nextGoals);
    setSaved("目标已删除");

    if (editingGoalId === goalId) {
      resetForm();
    }
  }

  function handleCheckIn(goal: FamilyGoal) {
    const category = resolveGoalCategory(goal.title) ?? "workout";
    const nextRecord: DailyRecord = {
      id: `${Date.now()}`,
      memberId: resolveGoalCheckInMemberId(goal.scope),
      dateKey: "2026-07-10",
      category,
      note: `计划页推进：${goal.title}`,
      createdAt: new Date().toISOString()
    };
    const nextRecords = [...records, nextRecord];

    saveDashboardState({
      ...loadDashboardState(),
      records: nextRecords
    });
    setRecords(nextRecords);
    setSaved(`已推进 1 次：${goal.title}`);
  }

  function handleAssignmentAction(
    goal: FamilyGoal,
    memberId: string,
    memberName: string,
    hasCompleted: boolean
  ) {
    if (hasCompleted) {
      const nextState = appendInteraction({
        id: `${Date.now()}-${memberId}-encourage`,
        memberId: loadDashboardState().activeMemberId,
        targetMemberId: memberId,
        type: "encourage",
        message: buildEncouragementMessage(
          memberId,
          resolveEncourageReasonFromState(loadDashboardState(), memberId, "2026-07-10"),
          "2026-07-10"
        ),
        createdAt: new Date().toISOString()
      });

      setInteractions(nextState.interactions);
      setSaved(`已给${memberName}打气：${goal.title}`);
      return;
    }

    const nextState = appendInteraction({
      id: `${Date.now()}-${memberId}-remind`,
      memberId: loadDashboardState().activeMemberId,
      targetMemberId: memberId,
      type: "remind",
      message: `提醒${memberName}接力：${goal.title}`,
      createdAt: new Date().toISOString()
    });

    setInteractions(nextState.interactions);
    setSaved(`已提醒${memberName}接力：${goal.title}`);
  }

  const goalCards = goals
    .map((goal) => {
      const progress = calculateGoalProgress(goal, records);

      return {
        ...goal,
        progress,
        actions: deriveGoalActions(goal),
        assignments: buildGoalAssignments(goal, records),
        weeklySummary: buildGoalWeeklySummary(goal, records)
      };
    })
    .sort((left, right) => {
      if (left.progress.progressRatio === right.progress.progressRatio) {
        return right.progress.remainingCount - left.progress.remainingCount;
      }

      return left.progress.progressRatio - right.progress.progressRatio;
    });
  const completedGoalCount = goalCards.filter(
    (goal) => goal.progress.progressRatio >= 1
  ).length;
  const priorityGoal = goalCards.find((goal) => goal.progress.progressRatio < 1) ?? goalCards[0];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        <article className="rounded-2xl bg-fog p-4">
          <p className="text-sm text-stone-500">本周目标数</p>
          <p className="mt-2 text-2xl font-semibold text-stone-900">{goalCards.length}</p>
        </article>
        <article className="rounded-2xl bg-fog p-4">
          <p className="text-sm text-stone-500">待优先推进</p>
          <p className="mt-2 text-2xl font-semibold text-stone-900">
            {goalCards.length - completedGoalCount}
          </p>
        </article>
        <article className="rounded-2xl bg-fog p-4">
          <p className="text-sm text-stone-500">已达标</p>
          <p className="mt-2 text-2xl font-semibold text-stone-900">{completedGoalCount}</p>
        </article>
        <article className="rounded-2xl bg-fog p-4">
          <p className="text-sm text-stone-500">今日先做</p>
          <p className="mt-2 text-sm font-medium text-stone-900">
            {priorityGoal ? priorityGoal.actions[0] : "先补一个本周目标"}
          </p>
        </article>
      </section>

      {priorityGoal ? (
        <section className="rounded-3xl bg-amber-50 p-5">
          <p className="text-sm text-amber-700">今日优先推进</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h3 className="text-xl font-semibold text-stone-900">{priorityGoal.title}</h3>
            <span
              className={`rounded-full px-3 py-1 text-sm font-medium ${priorityGoal.progress.badgeClass}`}
            >
              {priorityGoal.progress.statusText}
            </span>
          </div>
          <p className="mt-2 text-sm text-stone-600">
            当前已完成 {priorityGoal.progress.completedCount} / {priorityGoal.targetCount} 次，
            还差 {priorityGoal.progress.remainingCount} 次。
          </p>
          <div className="mt-4 rounded-2xl bg-white/80 p-4">
            <p className="text-sm font-medium text-stone-800">现在就做</p>
            <p className="mt-2 text-base text-stone-900">{priorityGoal.actions[0]}</p>
            <p className="mt-1 text-sm text-stone-600">{priorityGoal.actions[1]}</p>
            <button
              type="button"
              className="mt-4 rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
              onClick={() => handleCheckIn(priorityGoal)}
            >
              完成今日优先目标 1 次
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl bg-stone-50 p-5">
          <p className="text-sm text-stone-500">还没有计划</p>
          <p className="mt-2 text-base text-stone-900">
            先补一个本周目标，计划页才会开始给你排优先级和今日动作。
          </p>
        </section>
      )}

      <form className="grid gap-4 rounded-2xl bg-stone-50 p-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="block text-sm text-stone-600" htmlFor="goalScope">
            目标对象
          </label>
          <select
            id="goalScope"
            className="w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
            value={scope}
            onChange={(event) => setScope(event.target.value as FamilyGoal["scope"])}
          >
            <option value="family">全家</option>
            <option value="father">爸爸</option>
            <option value="mother">妈妈</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="block text-sm text-stone-600" htmlFor="goalTitle">
            目标内容
          </label>
          <textarea
            id="goalTitle"
            className="min-h-24 w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm text-stone-600" htmlFor="goalTargetCount">
            本周目标次数
          </label>
          <input
            id="goalTargetCount"
            type="number"
            min="1"
            className="w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
            value={targetCount}
            onChange={(event) => setTargetCount(event.target.value)}
          />
        </div>

        <button
          type="submit"
          className="w-fit rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
        >
          {editingGoalId ? "更新目标" : "保存目标"}
        </button>

        {editingGoalId ? (
          <button
            type="button"
            className="w-fit rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
            onClick={resetForm}
          >
            取消编辑
          </button>
        ) : null}

        {saved ? <p className="text-sm text-pine">{saved}</p> : null}
      </form>

      <div className="grid gap-4 md:grid-cols-3">
        {goalCards.map((goal) => (
          <article key={goal.id} className="rounded-2xl bg-fog p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-stone-500">{buildGoalScopeLabel(goal.scope)}</p>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${goal.progress.badgeClass}`}
              >
                {goal.progress.statusText}
              </span>
            </div>
            <p className="mt-2 text-base text-stone-900">{goal.title}</p>
            <p className="mt-1 text-sm text-stone-600">
              本周目标 {goal.targetCount} 次
            </p>
            <p className="mt-1 text-sm text-stone-600">
              当前已完成 {goal.progress.completedCount} / {goal.targetCount} 次
            </p>
            <div className="mt-3 h-2 rounded-full bg-white/80">
              <div
                className="h-2 rounded-full bg-pine"
                style={{
                  width: `${Math.min(100, Math.round(goal.progress.progressRatio * 100))}%`
                }}
              />
            </div>
            <div className="mt-4 rounded-2xl bg-white/80 p-3">
              <p className="text-sm font-medium text-stone-800">今日动作拆解</p>
              <div className="mt-2 space-y-2">
                {goal.actions.map((action) => (
                  <p key={action} className="text-sm text-stone-600">
                    {action}
                  </p>
                ))}
              </div>
            </div>
            <div className="mt-4 rounded-2xl bg-white/80 p-3">
              <p className="text-sm font-medium text-stone-800">本周分工</p>
              <div className="mt-2 space-y-2">
                {goal.assignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-stone-50 px-3 py-2"
                  >
                    <p className="text-sm text-stone-600">{assignment.text}</p>
                    <button
                      type="button"
                      className="rounded-full border border-stone-300 px-3 py-1 text-xs font-medium text-stone-700"
                      onClick={() =>
                        handleAssignmentAction(
                          goal,
                          assignment.id,
                          assignment.name,
                          assignment.completedCount > 0
                        )
                      }
                    >
                      {assignment.completedCount > 0
                        ? `给${assignment.name}发一句鼓励`
                        : `提醒${assignment.name}接力这个目标`}
                    </button>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-sm text-stone-600">
                本周判断：{goal.weeklySummary}
              </p>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                className="rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
                onClick={() => handleCheckIn(goal)}
              >
                为“{goal.title}”记 1 次完成
              </button>
              <button
                type="button"
                className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                onClick={() => handleEdit(goal)}
              >
                编辑目标
              </button>
              <button
                type="button"
                className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600"
                onClick={() => handleDelete(goal.id)}
              >
                删除目标
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function PlanPage() {
  return (
    <AppShell title="计划">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-sm text-stone-500">目标管理</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">阶段目标</h2>
        <div className="mt-6">
          <PlanForm />
        </div>
      </section>
    </AppShell>
  );
}
