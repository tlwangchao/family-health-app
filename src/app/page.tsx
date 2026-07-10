import React from "react";
import { AppShell } from "@/components/app-shell";
import { FAMILY_MEMBERS } from "@/lib/constants";
import { calculateCompletion } from "@/lib/scoring";
import { buildDailyTasks } from "@/lib/task-rules";

export default function HomePage() {
  const dateKey = "2026-07-10";
  const memberSummaries = FAMILY_MEMBERS.map((member) => {
    const tasks = buildDailyTasks(member, dateKey);

    return {
      ...member,
      tasks,
      completion: calculateCompletion(tasks)
    };
  });
  const topTasks = memberSummaries
    .flatMap((member) =>
      member.tasks.slice(0, member.mode === "weight-loss" ? 2 : 1).map((task) => ({
        memberName: member.name,
        title: task.title
      }))
    )
    .slice(0, 6);

  return (
    <AppShell>
      <div className="space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-stone-500">今日减肥指挥台</p>
          <h2 className="mt-2 text-3xl font-semibold text-stone-900">
            今天先把最重要的动作做完
          </h2>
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
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
