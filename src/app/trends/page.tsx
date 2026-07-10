import React from "react";
import { AppShell } from "@/components/app-shell";
import { loadDashboardState } from "@/lib/storage";

export default function TrendsPage() {
  const state = loadDashboardState();
  const mealCount = state.records.filter((record) => record.category === "meal").length;

  return (
    <AppShell title="趋势">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-sm text-stone-500">趋势反馈</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">体重趋势</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl bg-fog p-4">
            <p className="text-sm text-stone-500">饮食记录</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">{mealCount}</p>
          </article>
          <article className="rounded-2xl bg-fog p-4">
            <p className="text-sm text-stone-500">连续执行</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">1 天</p>
          </article>
          <article className="rounded-2xl bg-fog p-4">
            <p className="text-sm text-stone-500">本周完成率</p>
            <p className="mt-2 text-2xl font-semibold text-stone-900">67%</p>
          </article>
        </div>
      </section>
    </AppShell>
  );
}
