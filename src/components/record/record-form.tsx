"use client";

import React, { useState } from "react";
import { appendRecord, loadDashboardState } from "@/lib/storage";

export function RecordForm() {
  const [mealType, setMealType] = useState("breakfast");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const state = loadDashboardState();

    appendRecord({
      id: `${Date.now()}`,
      memberId: state.activeMemberId,
      dateKey: "2026-07-10",
      category: "meal",
      note,
      mealType: mealType as "breakfast" | "lunch" | "dinner",
      createdAt: new Date().toISOString()
    });

    setSaved(true);
    setNote("");
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="block text-sm text-stone-600" htmlFor="mealType">
          餐次
        </label>
        <select
          id="mealType"
          className="w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
          value={mealType}
          onChange={(event) => setMealType(event.target.value)}
        >
          <option value="breakfast">早餐</option>
          <option value="lunch">午餐</option>
          <option value="dinner">晚餐</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="block text-sm text-stone-600" htmlFor="note">
          内容
        </label>
        <textarea
          id="note"
          className="min-h-28 w-full rounded-2xl border border-stone-200 bg-white px-3 py-2"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>

      <button
        type="submit"
        className="rounded-full bg-pine px-4 py-2 text-sm font-medium text-white"
      >
        保存记录
      </button>

      {saved ? <p className="text-sm text-pine">记录已保存</p> : null}
    </form>
  );
}
