import React from "react";
import { AppShell } from "@/components/app-shell";

export default function PlanPage() {
  return (
    <AppShell title="计划">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-sm text-stone-500">目标管理</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">阶段目标</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl bg-fog p-4">
            <p className="text-sm text-stone-500">爸爸</p>
            <p className="mt-2 text-base text-stone-900">30 天保持规律称重和晚餐记录</p>
          </article>
          <article className="rounded-2xl bg-fog p-4">
            <p className="text-sm text-stone-500">妈妈</p>
            <p className="mt-2 text-base text-stone-900">每周完成 3 次运动和 5 天晚餐控制</p>
          </article>
          <article className="rounded-2xl bg-fog p-4">
            <p className="text-sm text-stone-500">全家</p>
            <p className="mt-2 text-base text-stone-900">晚饭后散步 4 次，互相鼓励每天 1 次</p>
          </article>
        </div>
      </section>
    </AppShell>
  );
}
