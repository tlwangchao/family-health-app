"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { InstallEntryCard } from "@/components/install-entry-card";
import { FAMILY_MEMBERS } from "@/lib/constants";
import {
  buildEncouragementMessage,
  resolveEncourageReasonFromState,
  resolveEncourageReasonFromTask
} from "@/lib/encouragement";
import {
  buildGoalScopeLabel,
  buildGoalWeeklySummary,
  calculateGoalProgress,
  deriveGoalActions
} from "@/lib/goal-actions";
import {
  calculateCompletion,
  calculateFamilyHeat,
  calculateMemberLeaderboard,
  calculateSupportTarget,
  calculateWeeklyChampion
} from "@/lib/scoring";
import {
  appendInteraction,
  loadDashboardState,
  toggleTaskCompletion
} from "@/lib/storage";
import { buildDailyTasks } from "@/lib/task-rules";
import type { DailyTask, DailyTaskType } from "@/lib/types";

function buildWeightSummary(
  memberId: string,
  label: string,
  records: ReturnType<typeof loadDashboardState>["records"]
) {
  const weightRecords = records
    .filter((record) => record.memberId === memberId && record.category === "weight")
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt));

  if (weightRecords.length === 0) {
    return `${label}暂未记录体重`;
  }

  const startWeight = Number(weightRecords[0].value ?? 0);
  const latestWeight = Number(weightRecords.at(-1)?.value ?? 0);
  const delta = latestWeight - startWeight;

  return `${label}较本周起点 ${delta.toFixed(1)} kg`;
}

function buildDailyGaps(records: ReturnType<typeof loadDashboardState>["records"]) {
  const todayRecords = records.filter((record) => record.dateKey === "2026-07-10");

  return [
    {
      memberId: "father",
      label: "爸爸",
      key: "weight",
      text: "爸爸今天还没记录体重",
      done: todayRecords.some(
        (record) => record.memberId === "father" && record.category === "weight"
      )
    },
    {
      memberId: "father",
      label: "爸爸",
      key: "meal",
      text: "爸爸今天还没记录饮食",
      done: todayRecords.some(
        (record) => record.memberId === "father" && record.category === "meal"
      )
    },
    {
      memberId: "mother",
      label: "妈妈",
      key: "weight",
      text: "妈妈今天还没记录体重",
      done: todayRecords.some(
        (record) => record.memberId === "mother" && record.category === "weight"
      )
    },
    {
      memberId: "mother",
      label: "妈妈",
      key: "meal",
      text: "妈妈今天还没记录饮食",
      done: todayRecords.some(
        (record) => record.memberId === "mother" && record.category === "meal"
      )
    }
  ].filter((item) => !item.done);
}

function buildInteractionTaskWall(
  members: Array<{
    id: string;
    name: string;
    mode: string;
    tasks: Array<{ title: string; status: string; type: DailyTaskType }>;
  }>,
  interactions: ReturnType<typeof loadDashboardState>["interactions"]
) {
  return members.map((member) => {
    const completedTasks = member.tasks.filter((task) => task.status === "done");
    const pendingTasks = member.tasks.filter((task) => task.status === "pending");
    const latestInteraction = [...interactions]
      .reverse()
      .find((interaction) => (interaction.targetMemberId ?? interaction.memberId) === member.id);

    return {
      ...member,
      status:
        pendingTasks.length === 0
          ? "今天状态很好"
          : completedTasks.length > 0
            ? "还差最后几步"
            : "需要先带动一下",
      completedText:
        completedTasks.slice(0, 2).map((task) => task.title).join("、") || "暂时还没有",
      pendingText:
        pendingTasks.slice(0, 2).map((task) => task.title).join("、") || "今天已清空",
      latestInteractionText: latestInteraction?.message ?? "今天还没有新的互动"
    };
  });
}

function buildMemberLabel(memberId: string) {
  if (memberId === "father") {
    return "爸爸";
  }

  if (memberId === "mother") {
    return "妈妈";
  }

  return memberId === "daughter-1" ? "芊洋" : "梓阳";
}

function buildEncourageTaskId(memberId: string) {
  return `2026-07-10-${memberId}-encourage-family`;
}

function buildEncourageSavedText(
  previousCompletedTaskIds: string[],
  nextCompletedTaskIds: string[],
  senderMemberId: string,
  baseText: string
) {
  const encourageTaskId = buildEncourageTaskId(senderMemberId);

  if (
    !previousCompletedTaskIds.includes(encourageTaskId) &&
    nextCompletedTaskIds.includes(encourageTaskId)
  ) {
    return `${baseText}，也完成了${buildMemberLabel(senderMemberId)}今天的鼓励家人任务`;
  }

  return baseText;
}

function buildWeeklyBrief(
  members: Array<{
    id: string;
    name: string;
    tasks: Array<{ title: string; status: string; type: DailyTaskType }>;
  }>,
  leaderboard: Array<{ name: string; score: number }>,
  supportTarget: { memberId: string | null; name: string }
) {
  const leadingMember = leaderboard[0];
  const memberWithLargestGap = [...members]
    .map((member) => ({
      ...member,
      pendingTasks: member.tasks.filter((task) => task.status === "pending")
    }))
    .sort((left, right) => right.pendingTasks.length - left.pendingTasks.length)[0];
  const supportTargetMember = members.find((member) => member.id === supportTarget.memberId);
  const supportTargetTask = supportTargetMember?.tasks.find((task) => task.status === "pending");

  const gapText = memberWithLargestGap
    ? `${memberWithLargestGap.name}还差 ${memberWithLargestGap.pendingTasks.length} 项`
    : "今天还没有明显缺口";
  const nextAction = supportTarget.memberId && supportTargetTask
    ? `先推动${supportTarget.name}${supportTargetTask.title}`
    : "先完成今天第一项记录";

  return {
    leadingText: leadingMember
      ? `${leadingMember.name}当前领先 ${leadingMember.score} 分`
      : "本周还没有人领先",
    gapText,
    nextAction,
    targetMemberId: supportTarget.memberId,
    targetName: supportTarget.name,
    targetTaskType: supportTargetTask?.type
  };
}

export default function HomePage() {
  const [state, setState] = useState(loadDashboardState());
  const [savedText, setSavedText] = useState("");
  const dateKey = "2026-07-10";
  const memberSummaries = FAMILY_MEMBERS.map((member) => {
    const tasks: DailyTask[] = buildDailyTasks(member, dateKey).map((task) => ({
      ...task,
      status: state.completedTaskIds.includes(task.id) ? "done" : "pending"
    }));

    return {
      ...member,
      tasks,
      completion: calculateCompletion(tasks)
    };
  });
  const topTasks = memberSummaries
    .flatMap((member) =>
      member.tasks.slice(0, member.mode === "weight-loss" ? 2 : 1).map((task) => ({
        id: task.id,
        memberName: member.name,
        title: task.title,
        status: task.status
      }))
    )
    .slice(0, 6);
  const goals = state.goals;
  const goalCards = goals
    .map((goal) => ({
      ...goal,
      progress: calculateGoalProgress(goal, state.records),
      weeklySummary: buildGoalWeeklySummary(goal, state.records)
    }))
    .sort((left, right) => {
      if (left.progress.progressRatio === right.progress.progressRatio) {
        return right.progress.remainingCount - left.progress.remainingCount;
      }

      return left.progress.progressRatio - right.progress.progressRatio;
    });
  const priorityGoal = goalCards[0];
  const mealRecordCount = state.records.filter(
    (record) => record.category === "meal"
  ).length;
  const interactionCount = state.interactions.length;
  const familyHeat = calculateFamilyHeat(state, dateKey);
  const memberLeaderboard = calculateMemberLeaderboard(state, dateKey);
  const weeklyChampion = calculateWeeklyChampion(state, dateKey);
  const supportTarget = calculateSupportTarget(state, dateKey);
  const interactionTaskWall = buildInteractionTaskWall(memberSummaries, state.interactions);
  const weeklyBrief = buildWeeklyBrief(memberSummaries, memberLeaderboard, supportTarget);
  const parentGoals = state.goals.filter(
    (goal) => goal.scope === "father" || goal.scope === "mother"
  );
  const parentProgress = parentGoals.map((goal) => {
    const completedCount = state.records.filter((record) => record.memberId === goal.scope)
      .length;
    const progressRatio = completedCount / goal.targetCount;
    const status =
      progressRatio >= 1 ? "已达标" : progressRatio >= 0.7 ? "还差一点" : "需提醒";
    const progressClass =
      progressRatio >= 1
        ? "bg-pine"
        : progressRatio >= 0.7
          ? "bg-amber-500"
          : "bg-rose-500";

    return {
      ...goal,
      label: goal.scope === "father" ? "爸爸" : "妈妈",
      completedCount,
      status,
      progressClass
    };
  });
  const fatherWeightSummary = buildWeightSummary("father", "爸爸", state.records);
  const motherWeightSummary = buildWeightSummary("mother", "妈妈", state.records);
  const dailyGaps = buildDailyGaps(state.records);

  function handleRemind(memberId: string, label: string) {
    const nextState = appendInteraction({
      id: `${Date.now()}-${memberId}-remind-dashboard`,
      memberId: state.activeMemberId,
      targetMemberId: memberId,
      type: "remind",
      message: `提醒${label}继续记录`,
      createdAt: new Date().toISOString()
    });

    setState(nextState);
    setSavedText(`已提醒${label}继续记录`);
  }

  function handleGapRemind(memberId: string, text: string) {
    const nextState = appendInteraction({
      id: `${Date.now()}-${memberId}-gap-remind`,
      memberId: state.activeMemberId,
      targetMemberId: memberId,
      type: "remind",
      message: text.replace("今天还没", "请记得"),
      createdAt: new Date().toISOString()
    });

    setState(nextState);
    setSavedText(`已提醒${text.replace("今天还没", "")}`);
  }

  function handleTaskToggle(taskId: string, memberName: string, title: string) {
    const nextState = toggleTaskCompletion(taskId);
    const isDone = nextState.completedTaskIds.includes(taskId);

    setState(nextState);
    setSavedText(`${isDone ? "已完成" : "已取消"} ${memberName} ${title}`);
  }

  function handleChampionEncourage() {
    if (!weeklyChampion.memberId || !supportTarget.memberId) {
      return;
    }
    const encourageMessage = buildEncouragementMessage(
      supportTarget.memberId,
      resolveEncourageReasonFromState(state, supportTarget.memberId, dateKey),
      dateKey
    );

    const nextState = appendInteraction({
      id: `${Date.now()}-${weeklyChampion.memberId}-champion-encourage`,
      memberId: weeklyChampion.memberId,
      targetMemberId: supportTarget.memberId,
      type: "encourage",
      message: encourageMessage,
      createdAt: new Date().toISOString()
    });

    setState(nextState);
    setSavedText(
      buildEncourageSavedText(
        state.completedTaskIds,
        nextState.completedTaskIds,
        weeklyChampion.memberId,
        `已由${weeklyChampion.name}给${supportTarget.name}打气`
      )
    );
  }

  function handleWallEncourage(memberId: string, memberName: string) {
    const encourageMessage = buildEncouragementMessage(
      memberId,
      resolveEncourageReasonFromState(state, memberId, dateKey),
      dateKey
    );
    const nextState = appendInteraction({
      id: `${Date.now()}-${memberId}-wall-encourage`,
      memberId: state.activeMemberId,
      targetMemberId: memberId,
      type: "encourage",
      message: encourageMessage,
      createdAt: new Date().toISOString()
    });

    setState(nextState);
    setSavedText(
      buildEncourageSavedText(
        state.completedTaskIds,
        nextState.completedTaskIds,
        state.activeMemberId,
        `已给${memberName}打气`
      )
    );
  }

  function handleWallRemind(memberId: string, memberName: string) {
    const nextState = appendInteraction({
      id: `${Date.now()}-${memberId}-wall-remind`,
      memberId: state.activeMemberId,
      targetMemberId: memberId,
      type: "remind",
      message: `提醒${memberName}继续记录`,
      createdAt: new Date().toISOString()
    });

    setState(nextState);
    setSavedText(`已提醒${memberName}继续记录`);
  }

  function handleWeeklyBriefAction() {
    if (!weeklyBrief.targetMemberId) {
      return;
    }

    const targetName = buildMemberLabel(weeklyBrief.targetMemberId);
    const isChild = weeklyBrief.targetMemberId.startsWith("daughter");
    const senderMemberId = weeklyChampion.memberId ?? state.activeMemberId;
    const encourageMessage = buildEncouragementMessage(
      weeklyBrief.targetMemberId,
      resolveEncourageReasonFromTask(weeklyBrief.targetTaskType),
      dateKey
    );
    const nextState = appendInteraction({
      id: `${Date.now()}-${weeklyBrief.targetMemberId}-weekly-brief`,
      memberId: senderMemberId,
      targetMemberId: weeklyBrief.targetMemberId,
      type: isChild ? "encourage" : "remind",
      message: isChild ? encourageMessage : `提醒${targetName}继续记录`,
      createdAt: new Date().toISOString()
    });

    setState(nextState);
    setSavedText(
      isChild
        ? buildEncourageSavedText(
            state.completedTaskIds,
            nextState.completedTaskIds,
            senderMemberId,
            `已按建议给${targetName}打气`
          )
        : `已按建议提醒${targetName}继续记录`
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <InstallEntryCard />

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-stone-500">今日减肥指挥台</p>
          <h2 className="mt-2 text-3xl font-semibold text-stone-900">
            今天先把最重要的动作做完
          </h2>
          <div className="mt-5 rounded-3xl bg-pine px-5 py-4 text-white">
            <p className="text-sm text-white/80">本周家庭冠军</p>
            <div className="mt-2 flex items-end justify-between gap-4">
              <div>
                <p className="text-2xl font-semibold">{weeklyChampion.name}</p>
                <p className="mt-1 text-sm text-white/80">{weeklyChampion.label}</p>
              </div>
              <p className="text-xl font-semibold">{weeklyChampion.score} 分</p>
            </div>
            <p className="mt-3 text-sm text-white/90">{weeklyChampion.message}</p>
            <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-white/80">{supportTarget.message}</p>
              {weeklyChampion.memberId && supportTarget.memberId ? (
                <button
                  type="button"
                  className="rounded-full bg-white px-4 py-2 text-sm font-medium text-pine"
                  onClick={handleChampionEncourage}
                >
                  一键鼓励{supportTarget.name}
                </button>
              ) : null}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">当前目标</h3>
            <p className="text-sm text-stone-500">先盯住本阶段最重要的目标</p>
          </div>
          <div className="mt-4 space-y-3">
            {priorityGoal ? (
              <article className="rounded-2xl bg-amber-50 p-4">
                <p className="text-sm text-amber-700">当前最该推的计划</p>
                <p className="mt-1 text-base font-medium text-stone-900">
                  {priorityGoal.title}
                </p>
                <p className="mt-2 text-sm text-stone-600">
                  今日建议：{deriveGoalActions(priorityGoal)[0]}
                </p>
                <p className="mt-2 text-sm text-stone-600">
                  本周判断：{priorityGoal.weeklySummary}
                </p>
              </article>
            ) : null}
            {goalCards.length > 0 ? (
              goalCards.slice(0, 3).map((goal) => (
                <article
                  key={goal.id}
                  className="rounded-2xl border border-stone-200 bg-stone-50 p-4"
                >
                  <p className="text-sm text-stone-500">
                    {buildGoalScopeLabel(goal.scope)}
                  </p>
                  <p className="mt-1 text-base font-medium text-stone-900">
                    {goal.title}
                  </p>
                  <p className="mt-2 text-sm text-stone-600">
                    今日建议：{deriveGoalActions(goal)[0]}
                  </p>
                  <p className="mt-2 text-sm text-stone-600">
                    本周判断：{goal.weeklySummary}
                  </p>
                </article>
              ))
            ) : (
              <div className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
                还没有设置阶段目标
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">首页家庭周报</h3>
            <p className="text-sm text-stone-500">今天先看谁在带头，谁最需要推动</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">本周带头</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                {weeklyBrief.leadingText}
              </p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">最大缺口</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                {weeklyBrief.gapText}
              </p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">下一步建议</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                {weeklyBrief.nextAction}
              </p>
            </article>
          </div>
          {weeklyBrief.targetMemberId ? (
            <button
              type="button"
              className="mt-4 rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
              onClick={handleWeeklyBriefAction}
            >
              按建议执行
            </button>
          ) : null}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">本周信号</h3>
            <p className="text-sm text-stone-500">先看执行，再看结果</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">饮食记录</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                已记录饮食 {mealRecordCount} 次
              </p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">家庭互动</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                已互动 {interactionCount} 次
              </p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">本周家庭协作热度</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                {familyHeat.score} 分
              </p>
              <p className="mt-2 text-sm text-stone-600">{familyHeat.status}</p>
              <p className="mt-1 text-sm text-stone-600">
                已推进 {familyHeat.executionCount} 次，互动 {familyHeat.interactionCount} 次
              </p>
            </article>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">父母周进度</h3>
            <p className="text-sm text-stone-500">目标先看打卡是否跟上</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {parentProgress.length > 0 ? (
              parentProgress.map((goal) => {
                const progress = Math.min(
                  100,
                  Math.round((goal.completedCount / goal.targetCount) * 100)
                );

                return (
                  <article key={goal.id} className="rounded-2xl bg-fog p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-stone-500">{goal.label}本周进度</p>
                      <span className="text-sm font-medium text-stone-700">
                        {goal.status}
                      </span>
                    </div>
                    <p className="mt-1 text-base font-medium text-stone-900">
                      已完成 {goal.completedCount} / {goal.targetCount} 次
                    </p>
                    <div className="mt-3 h-3 rounded-full bg-stone-200">
                      <div
                        className={`h-3 rounded-full ${goal.progressClass}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    {goal.status !== "已达标" ? (
                      <button
                        type="button"
                        className="mt-4 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                        onClick={() => handleRemind(goal.scope, goal.label)}
                      >
                        提醒{goal.label}继续记录
                      </button>
                    ) : null}
                  </article>
                );
              })
            ) : (
              <div className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600 md:col-span-2">
                还没有设置爸爸或妈妈的周目标
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">家庭协作排行榜</h3>
            <p className="text-sm text-stone-500">谁在带动全家往前走</p>
          </div>
          <div className="mt-4 space-y-3">
            {memberLeaderboard.map((member, index) => (
              <article
                key={member.memberId}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-stone-500">第 {index + 1} 名</p>
                    <p className="mt-1 text-base font-medium text-stone-900">
                      {member.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-semibold text-stone-900">
                      {member.score} 分
                    </p>
                    <p className="text-sm text-stone-600">{member.label}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-stone-600">
                  执行 {member.executionCount} 次，鼓励 {member.encourageCount} 次，提醒{" "}
                  {member.remindCount} 次
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">家庭互动任务墙</h3>
            <p className="text-sm text-stone-500">谁需要推动，谁已经跟上</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {interactionTaskWall.map((member) => (
              <article key={member.id} className="rounded-2xl bg-fog p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-stone-500">{member.name}</p>
                    <p className="mt-1 text-base font-medium text-stone-900">
                      {member.status}
                    </p>
                  </div>
                  <p className="text-sm text-stone-600">
                    {member.mode === "weight-loss" ? "减脂模式" : "健康参与"}
                  </p>
                </div>
                <p className="mt-3 text-sm text-stone-700">
                  今天已完成：{member.completedText}
                </p>
                <p className="mt-1 text-sm text-stone-700">
                  当前缺口：{member.pendingText}
                </p>
                <p className="mt-3 text-sm text-stone-600">
                  最近互动：{member.latestInteractionText}
                </p>
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    className="rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
                    onClick={() => handleWallEncourage(member.id, buildMemberLabel(member.id))}
                  >
                    发送鼓励
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                    onClick={() => handleWallRemind(member.id, buildMemberLabel(member.id))}
                  >
                    提醒记录
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">本周减重摘要</h3>
            <p className="text-sm text-stone-500">只看父母本周体重方向</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">爸爸</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                {fatherWeightSummary}
              </p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">妈妈</p>
              <p className="mt-1 text-base font-medium text-stone-900">
                {motherWeightSummary}
              </p>
            </article>
          </div>
          <div className="mt-4 rounded-2xl bg-stone-50 p-4 text-sm text-stone-700">
            {savedText || "可以直接提醒还没跟上的成员"}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">今日缺口提醒</h3>
            <p className="text-sm text-stone-500">先补关键记录缺口</p>
          </div>
          <div className="mt-4 space-y-3">
            {dailyGaps.length > 0 ? (
              dailyGaps.map((gap) => (
                <article
                  key={`${gap.memberId}-${gap.key}`}
                  className="rounded-2xl bg-fog p-4"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <p className="text-base font-medium text-stone-900">{gap.text}</p>
                    <button
                      type="button"
                      className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                      onClick={() =>
                        handleGapRemind(
                          gap.memberId,
                          gap.key === "weight"
                            ? `${gap.label}今天还没记录体重`
                            : `${gap.label}今天还没记录饮食`
                        )
                      }
                    >
                      {gap.key === "weight"
                        ? `提醒${gap.label}记录体重`
                        : `提醒${gap.label}记录饮食`}
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
                今天关键记录已经补齐
              </div>
            )}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">主任务卡</h3>
            <p className="text-sm text-stone-500">先做最影响减脂结果的动作</p>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {topTasks.map((task) => (
              <article
                key={`${task.memberName}-${task.title}`}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-4"
              >
                <p className="text-sm text-stone-500">{task.memberName}</p>
                <h4 className="mt-1 text-lg font-semibold text-stone-900">
                  {task.title}
                </h4>
                <button
                  type="button"
                  className="mt-4 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                  onClick={() =>
                    handleTaskToggle(task.id, task.memberName, task.title)
                  }
                >
                  {task.status === "done"
                    ? `取消 ${task.memberName} ${task.title}`
                    : `完成 ${task.memberName} ${task.title}`}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-stone-900">今日总览</h3>
            <p className="text-sm text-stone-500">全家一起完成今天的健康任务</p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-4">
            {memberSummaries.map((member) => (
              <article key={member.id} className="rounded-2xl bg-fog p-4">
                <p className="text-sm text-stone-500">
                  {member.mode === "weight-loss" ? "减脂模式" : "健康参与"}
                </p>
                <h4 className="mt-1 text-lg font-semibold text-stone-900">
                  {member.name}
                </h4>
                <p className="mt-2 text-sm text-stone-600">
                  今日任务 {member.tasks.length} 项
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  完成度 {member.completion}%
                </p>
                <p className="mt-3 text-sm text-stone-700">
                  已完成：
                  {member.tasks
                    .filter((task) => task.status === "done")
                    .slice(0, 2)
                    .map((task) => task.title)
                    .join("、") || "暂未完成"}
                </p>
                <p className="mt-1 text-sm text-stone-700">
                  待完成：
                  {member.tasks
                    .filter((task) => task.status === "pending")
                    .slice(0, 2)
                    .map((task) => task.title)
                    .join("、") || "今天已清空"}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
