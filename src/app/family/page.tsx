"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { FAMILY_MEMBERS } from "@/lib/constants";
import {
  buildEncouragementMessage,
  resolveEncourageReasonFromState
} from "@/lib/encouragement";
import { appendInteraction, loadDashboardState } from "@/lib/storage";

function buildEncourageTaskId(memberId: string) {
  return `2026-07-10-${memberId}-encourage-family`;
}

function buildEncourageSavedText(
  memberName: string,
  activeMemberName: string,
  nextActiveTaskCompleted: boolean,
  activeTaskCompleted: boolean
) {
  if (nextActiveTaskCompleted && !activeTaskCompleted) {
    return `已给${memberName}打气，也完成了${activeMemberName}今天的鼓励家人任务`;
  }

  return `已给${memberName}打气`;
}

function FamilyInteractionPanel() {
  const initialState = loadDashboardState();
  const dateKey = "2026-07-10";
  const activeMember = FAMILY_MEMBERS.find(
    (member) => member.id === initialState.activeMemberId
  );
  const [savedText, setSavedText] = useState("");
  const [interactionCount, setInteractionCount] = useState(initialState.interactions.length);
  const [completedTaskIds, setCompletedTaskIds] = useState(initialState.completedTaskIds);
  const [interactions, setInteractions] = useState(initialState.interactions);
  const activeEncourageTaskId = buildEncourageTaskId(initialState.activeMemberId);
  const activeTaskCompleted = completedTaskIds.includes(activeEncourageTaskId);

  function handleSend(memberId: string, memberName: string, type: "encourage" | "remind") {
    const encourageMessage = buildEncouragementMessage(
      memberId,
      resolveEncourageReasonFromState(initialState, memberId, dateKey),
      dateKey
    );
    const nextState = appendInteraction({
      id: `${Date.now()}-${memberId}-${type}`,
      memberId: initialState.activeMemberId,
      targetMemberId: memberId,
      type,
      message: type === "encourage" ? encourageMessage : `提醒 ${memberName} 继续记录`,
      createdAt: new Date().toISOString()
    });
    const nextActiveTaskCompleted = nextState.completedTaskIds.includes(activeEncourageTaskId);

    setSavedText(
      type === "encourage"
        ? buildEncourageSavedText(
            memberName,
            activeMember?.name ?? "当前成员",
            nextActiveTaskCompleted,
            activeTaskCompleted
          )
        : "已发送提醒"
    );
    setInteractionCount(nextState.interactions.length);
    setCompletedTaskIds(nextState.completedTaskIds);
    setInteractions(nextState.interactions);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-sm text-stone-500">家庭互动</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">
          今天给家人一点推动力
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          当前以{activeMember?.name ?? "当前成员"}身份发起互动
        </p>
        <div className="mt-4 rounded-2xl bg-stone-50 p-4 text-sm text-stone-700">
          {activeTaskCompleted
            ? `${activeMember?.name ?? "当前成员"}今天的鼓励家人任务已完成`
            : `${activeMember?.name ?? "当前成员"}今天的鼓励家人任务待完成`}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {FAMILY_MEMBERS.map((member) => {
            const targetInteractions = interactions.filter(
              (interaction) => interaction.targetMemberId === member.id
            );

            return (
              <article key={member.id} className="rounded-2xl bg-fog p-4">
                <h3 className="text-lg font-semibold text-stone-900">{member.name}</h3>
                <p className="mt-2 text-sm text-stone-600">
                  {member.mode === "weight-loss" ? "提醒记录、鼓励坚持" : "参与家庭健康挑战"}
                </p>
                <p className="mt-3 text-sm font-medium text-stone-700">
                  今天已收到 {targetInteractions.length} 次互动
                </p>
                <div className="mt-4 flex gap-3">
                  <button
                    type="button"
                    className="rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
                    onClick={() => handleSend(member.id, member.name, "encourage")}
                  >
                    发送鼓励
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                    onClick={() => handleSend(member.id, member.name, "remind")}
                  >
                    发送提醒
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-stone-900">互动动态</h3>
          <p className="text-sm text-stone-500">已发送 {interactionCount} 次</p>
        </div>
        <div className="mt-4 rounded-2xl bg-stone-50 p-4 text-sm text-stone-700">
          {savedText || "还没有新的家庭互动"}
        </div>
        {interactions.length > 0 ? (
          <div className="mt-4 space-y-3">
            {[...interactions]
              .reverse()
              .slice(0, 5)
              .map((interaction) => {
                const member = FAMILY_MEMBERS.find((item) => item.id === interaction.memberId);

                return (
                  <article
                    key={interaction.id}
                    className="rounded-2xl border border-stone-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-stone-900">
                        {member?.name ?? interaction.memberId}
                      </p>
                      <p className="text-xs text-stone-500">
                        {interaction.type === "encourage" ? "鼓励" : "提醒"}
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-stone-600">{interaction.message}</p>
                  </article>
                );
              })}
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default function FamilyPage() {
  return (
    <AppShell title="家庭">
      <FamilyInteractionPanel />
    </AppShell>
  );
}
