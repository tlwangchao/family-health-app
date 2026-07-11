"use client";

import React, { useEffect, useRef, useState } from "react";
import { FAMILY_MEMBERS } from "@/lib/constants";
import {
  buildEncouragementMessage,
  resolveEncourageReasonFromState,
  resolveSuggestedEncourageTarget
} from "@/lib/encouragement";
import {
  appendInteraction,
  appendRecord,
  loadDashboardState,
  setActiveMember
} from "@/lib/storage";
import { buildRecordGoalFeedback } from "@/lib/goal-actions";
import type { DailyRecord, RecordCategory } from "@/lib/types";

function buildQuickContinueLabel(category: RecordCategory) {
  if (category === "weight") {
    return "再记一条体重";
  }

  if (category === "meal") {
    return "再记一条饮食";
  }

  if (category === "workout") {
    return "再记一条运动";
  }

  if (category === "hydration") {
    return "再记一条饮水";
  }

  return "再记一条睡眠";
}

function buildCategoryLabel(category: RecordCategory) {
  if (category === "weight") {
    return "体重";
  }

  if (category === "meal") {
    return "饮食";
  }

  if (category === "workout") {
    return "运动";
  }

  if (category === "hydration") {
    return "饮水";
  }

  return "睡眠";
}

function buildQuickRewardText(category: RecordCategory, count: number) {
  const categoryLabel = buildCategoryLabel(category);

  if (count >= 3) {
    return `连续完成 ${count} 条${categoryLabel}，今天这一项已经很稳了。`;
  }

  if (count >= 2) {
    return `连续完成 ${count} 条${categoryLabel}，今天节奏起来了。`;
  }

  return "";
}

function countRecordsForToday(records: DailyRecord[], memberId: string, category: RecordCategory) {
  return records.filter(
    (record) =>
      record.dateKey === "2026-07-10" &&
      record.memberId === memberId &&
      record.category === category
  ).length;
}

function matchesQuickContext(
  record: DailyRecord | null,
  memberId: string,
  category: RecordCategory,
  mealType: string
) {
  if (!record || record.memberId !== memberId || record.category !== category) {
    return false;
  }

  if (category !== "meal") {
    return true;
  }

  return record.mealType === mealType;
}

export function RecordForm() {
  const initialState = loadDashboardState();
  const [activeMemberId, setActiveMemberId] = useState(initialState.activeMemberId);
  const [category, setCategory] = useState<RecordCategory>("meal");
  const [mealType, setMealType] = useState("breakfast");
  const [value, setValue] = useState("");
  const [note, setNote] = useState("");
  const [savedText, setSavedText] = useState("");
  const [interactionSavedText, setInteractionSavedText] = useState("");
  const [interactionSummary, setInteractionSummary] = useState("");
  const [todayCountText, setTodayCountText] = useState("");
  const [quickRewardText, setQuickRewardText] = useState("");
  const [lastQuickRecord, setLastQuickRecord] = useState<DailyRecord | null>(null);
  const [goalFeedback, setGoalFeedback] = useState<{
    summary: string;
    nextStep: string;
    encourageTargetId?: string;
    encourageTargetName?: string;
  } | null>(null);
  const noteRef = useRef<HTMLTextAreaElement | null>(null);
  const activeMember = FAMILY_MEMBERS.find((member) => member.id === activeMemberId);
  const isParent = activeMember?.role !== "daughter";

  useEffect(() => {
    if (!isParent && (category === "weight" || category === "meal")) {
      setCategory("workout");
    }
  }, [category, isParent]);

  function clearFeedback() {
    setSavedText("");
    setInteractionSavedText("");
    setInteractionSummary("");
    setTodayCountText("");
    setQuickRewardText("");
    setGoalFeedback(null);
  }

  function handleQuickContinue() {
    clearFeedback();
    window.requestAnimationFrame(() => {
      noteRef.current?.focus();
    });
  }

  function handleReusePreviousNote() {
    if (!lastQuickRecord?.note) {
      return;
    }

    setNote(lastQuickRecord.note);
    window.requestAnimationFrame(() => {
      noteRef.current?.focus();
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const state = setActiveMember(activeMemberId);

    const nextRecord = {
      id: `${Date.now()}`,
      memberId: state.activeMemberId,
      dateKey: "2026-07-10",
      category,
      note,
      mealType:
        category === "meal" ? (mealType as "breakfast" | "lunch" | "dinner") : undefined,
      value: category === "weight" ? value : undefined,
      createdAt: new Date().toISOString()
    };
    const nextState = appendRecord(nextRecord);
    const encourageTarget = resolveSuggestedEncourageTarget(nextState, state.activeMemberId);

    setSavedText("记录已保存");
    setInteractionSavedText("");
    setInteractionSummary("");
    const nextGoalFeedback = buildRecordGoalFeedback(
      nextState.goals,
      nextState.records,
      nextRecord
    );
    setGoalFeedback(
      nextGoalFeedback
        ? {
            ...nextGoalFeedback,
            encourageTargetId: encourageTarget?.id,
            encourageTargetName: encourageTarget?.name
          }
        : null
    );
    const todayCount = countRecordsForToday(nextState.records, nextRecord.memberId, nextRecord.category);
    setTodayCountText(
      `今天已记 ${todayCount} 条${buildCategoryLabel(nextRecord.category)}`
    );
    setQuickRewardText(buildQuickRewardText(nextRecord.category, todayCount));
    setLastQuickRecord(nextRecord);
    setNote("");
    setValue("");
  }

  function handleEncourage() {
    if (!goalFeedback?.encourageTargetId || !goalFeedback.encourageTargetName) {
      return;
    }

    const state = loadDashboardState();
    const nextState = appendInteraction({
      id: `${Date.now()}-${goalFeedback.encourageTargetId}-encourage`,
      memberId: state.activeMemberId,
      targetMemberId: goalFeedback.encourageTargetId,
      type: "encourage",
      message: buildEncouragementMessage(
        goalFeedback.encourageTargetId,
        resolveEncourageReasonFromState(state, goalFeedback.encourageTargetId, "2026-07-10"),
        "2026-07-10"
      ),
      createdAt: new Date().toISOString()
    });

    setInteractionSavedText(`已给${goalFeedback.encourageTargetName}打气`);
    setGoalFeedback({
      ...goalFeedback,
      encourageTargetId: undefined,
      encourageTargetName: undefined
    });
    const latestInteraction = nextState.interactions.at(-1);

    if (latestInteraction) {
      setInteractionSummary(latestInteraction.message);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="block text-sm text-stone-600" htmlFor="memberId">
          当前成员
        </label>
        <select
          id="memberId"
          className="w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
          value={activeMemberId}
          onChange={(event) => {
            clearFeedback();
            setActiveMemberId(event.target.value);
          }}
        >
          {FAMILY_MEMBERS.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-sm text-stone-600" htmlFor="category">
          {isParent ? "记录类型" : "今天做到了什么"}
        </label>
        <select
          id="category"
          className="w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
          value={category}
          onChange={(event) => {
            clearFeedback();
            setCategory(event.target.value as RecordCategory);
          }}
        >
          {isParent ? <option value="weight">体重</option> : null}
          {isParent ? <option value="meal">饮食</option> : null}
          <option value="workout">运动</option>
          <option value="hydration">饮水</option>
          <option value="sleep">睡眠</option>
        </select>
      </div>

      {category === "meal" ? (
        <div className="space-y-2">
          <label className="block text-sm text-stone-600" htmlFor="mealType">
            餐次
          </label>
          <select
            id="mealType"
            className="w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
            value={mealType}
            onChange={(event) => {
              clearFeedback();
              setMealType(event.target.value);
            }}
          >
            <option value="breakfast">早餐</option>
            <option value="lunch">午餐</option>
            <option value="dinner">晚餐</option>
          </select>
        </div>
      ) : null}

      {category === "weight" ? (
        <div className="space-y-2">
          <label className="block text-sm text-stone-600" htmlFor="value">
            体重 (kg)
          </label>
          <input
            id="value"
            type="number"
            step="0.1"
            className="w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
            value={value}
            onChange={(event) => {
              clearFeedback();
              setValue(event.target.value);
            }}
          />
        </div>
      ) : null}

      <div className="space-y-2">
        <label className="block text-sm text-stone-600" htmlFor="note">
          {isParent ? "内容" : "今天的小进步"}
        </label>
        <textarea
          id="note"
          ref={noteRef}
          className="min-h-28 w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
          value={note}
          onChange={(event) => {
            clearFeedback();
            setNote(event.target.value);
          }}
        />
      </div>

      <button
        type="submit"
        className="rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
      >
        保存记录
      </button>

      {savedText ? <p className="text-sm text-pine">{savedText}</p> : null}
      {todayCountText ? <p className="text-sm text-stone-600">{todayCountText}</p> : null}
      {quickRewardText ? <p className="text-sm text-amber-700">{quickRewardText}</p> : null}
      {savedText ? (
        <button
          type="button"
          className="rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
          onClick={handleQuickContinue}
        >
          {buildQuickContinueLabel(category)}
        </button>
      ) : null}
      {!savedText &&
      lastQuickRecord &&
      matchesQuickContext(lastQuickRecord, activeMemberId, category, mealType) ? (
        <div className="rounded-2xl bg-stone-50 px-4 py-3 text-sm text-stone-700">
          {lastQuickRecord.note ? (
            <>
              <p className="mt-1">上一条：{lastQuickRecord.note}</p>
              {note !== lastQuickRecord.note ? (
                <button
                  type="button"
                  className="mt-3 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700"
                  onClick={handleReusePreviousNote}
                >
                  沿用上一条内容
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}
      {goalFeedback ? (
        <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <p>{goalFeedback.summary}</p>
          <p className="mt-1 text-amber-900">下一步：{goalFeedback.nextStep}</p>
          {goalFeedback.encourageTargetName ? (
            <button
              type="button"
              className="mt-3 rounded-full border border-amber-300 px-4 py-2 text-sm font-medium text-amber-900"
              onClick={handleEncourage}
            >
              鼓励{goalFeedback.encourageTargetName}
            </button>
          ) : null}
          {interactionSummary ? (
            <div className="mt-3 rounded-2xl bg-white/80 px-3 py-2 text-stone-700">
              <p className="text-xs uppercase tracking-[0.18em] text-stone-500">刚刚发出</p>
              <p className="sr-only">刚刚发出：</p>
              <p className="mt-1">{interactionSummary}</p>
            </div>
          ) : null}
        </div>
      ) : null}
      {interactionSavedText ? <p className="text-sm text-pine">{interactionSavedText}</p> : null}
    </form>
  );
}
