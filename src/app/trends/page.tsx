import React from "react";
import { AppShell } from "@/components/app-shell";
import { FAMILY_MEMBERS } from "@/lib/constants";
import { loadDashboardState } from "@/lib/storage";

const DATE_KEY = "2026-07-10";

function buildRecentDateKeys(dateKey: string, days: number) {
  const baseDate = new Date(`${dateKey}T00:00:00`);

  return Array.from({ length: days }, (_, index) => {
    const currentDate = new Date(baseDate);
    currentDate.setDate(baseDate.getDate() - index);

    return currentDate.toISOString().slice(0, 10);
  });
}

function buildWeightChange(memberLabel: string, memberId: string) {
  const records = loadDashboardState().records
    .filter((record) => record.memberId === memberId && record.category === "weight")
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt));

  if (records.length === 0) {
    return {
      text: `${memberLabel}暂未记录体重`,
      delta: 0
    };
  }

  const startWeight = Number(records[0].value ?? 0);
  const latestWeight = Number(records.at(-1)?.value ?? 0);
  const delta = latestWeight - startWeight;

  return {
    text: `${memberLabel}较起点 ${delta.toFixed(1)} kg`,
    delta
  };
}

function calculateRecordStreak(
  memberId: string,
  records: ReturnType<typeof loadDashboardState>["records"],
  dateKey = DATE_KEY
) {
  const recordDays = new Set(
    records.filter((record) => record.memberId === memberId).map((record) => record.dateKey)
  );
  const recentDateKeys = buildRecentDateKeys(dateKey, 7);
  let streak = 0;

  for (const currentDateKey of recentDateKeys) {
    if (!recordDays.has(currentDateKey)) {
      break;
    }

    streak += 1;
  }

  return streak;
}

function buildWeeklyExecution(
  records: ReturnType<typeof loadDashboardState>["records"],
  dateKey = DATE_KEY
) {
  const recentDateKeys = buildRecentDateKeys(dateKey, 7).reverse();

  return recentDateKeys.map((currentDateKey) => {
    const count = records.filter((record) => record.dateKey === currentDateKey).length;

    return {
      dateKey: currentDateKey,
      count,
      label: currentDateKey.slice(5),
      width: Math.max(12, Math.min(100, count * 28))
    };
  });
}

export default function TrendsPage() {
  const state = loadDashboardState();
  const weeklyExecution = buildWeeklyExecution(state.records);
  const activeDays = new Set(state.records.map((record) => record.dateKey)).size;
  const fatherRecordCount = state.records.filter((record) => record.memberId === "father").length;
  const motherRecordCount = state.records.filter((record) => record.memberId === "mother").length;
  const fatherWeightChange = buildWeightChange("爸爸", "father");
  const motherWeightChange = buildWeightChange("妈妈", "mother");
  const familyWeightDelta = fatherWeightChange.delta + motherWeightChange.delta;
  const recentActiveDays = weeklyExecution.filter((item) => item.count > 0).length;
  const executionTotal = state.records.length || 1;
  const memberExecution = FAMILY_MEMBERS.map((member) => {
    const count = state.records.filter((record) => record.memberId === member.id).length;

    return {
      ...member,
      count,
      ratio: Math.round((count / executionTotal) * 100)
    };
  });

  return (
    <AppShell title="趋势">
      <div className="space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-stone-500">趋势反馈</p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-900">体重趋势</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">记录总数</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">
                {state.records.length}
              </p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">活跃天数</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">{activeDays}</p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">家庭互动</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">
                {state.interactions.length}
              </p>
            </article>
            <article className="rounded-2xl bg-fog p-4">
              <p className="text-sm text-stone-500">目标数量</p>
              <p className="mt-2 text-2xl font-semibold text-stone-900">
                {state.goals.length}
              </p>
            </article>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500">连续记录</p>
              <h3 className="mt-1 text-xl font-semibold text-stone-900">最近 7 天执行节奏</h3>
            </div>
            <p className="text-sm text-stone-500">全家最近 7 天执行 {recentActiveDays} 天</p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl bg-stone-50 p-4">
              <h4 className="text-base font-semibold text-stone-900">爸爸连续记录</h4>
              <p className="mt-2 text-3xl font-semibold text-pine">
                {calculateRecordStreak("father", state.records)} 天
              </p>
              <p className="mt-2 text-sm text-stone-600">爸爸已记录 {fatherRecordCount} 次</p>
            </article>
            <article className="rounded-2xl bg-stone-50 p-4">
              <h4 className="text-base font-semibold text-stone-900">妈妈连续记录</h4>
              <p className="mt-2 text-3xl font-semibold text-pine">
                {calculateRecordStreak("mother", state.records)} 天
              </p>
              <p className="mt-2 text-sm text-stone-600">妈妈已记录 {motherRecordCount} 次</p>
            </article>
            <article className="rounded-2xl bg-stone-50 p-4">
              <h4 className="text-base font-semibold text-stone-900">家庭净变化</h4>
              <p className="mt-2 text-3xl font-semibold text-pine">
                {familyWeightDelta.toFixed(1)} kg
              </p>
              <p className="mt-2 text-sm text-stone-600">父母体重变化合计</p>
            </article>
          </div>
          <div className="mt-6 space-y-3">
            {weeklyExecution.map((item) => (
              <article
                key={item.dateKey}
                className="grid grid-cols-[64px_1fr_48px] items-center gap-3"
              >
                <p className="text-sm text-stone-500">{item.label}</p>
                <div className="h-3 rounded-full bg-stone-100">
                  <div
                    className="h-3 rounded-full bg-pine"
                    style={{ width: `${item.width}%` }}
                  />
                </div>
                <p className="text-sm font-medium text-stone-700">{item.count} 次</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl bg-stone-50 p-4">
              <h3 className="text-lg font-semibold text-stone-900">爸爸执行</h3>
              <p className="mt-2 text-sm text-stone-600">爸爸已记录 {fatherRecordCount} 次</p>
              <p className="mt-1 text-sm text-stone-600">{fatherWeightChange.text}</p>
            </article>
            <article className="rounded-2xl bg-stone-50 p-4">
              <h3 className="text-lg font-semibold text-stone-900">妈妈执行</h3>
              <p className="mt-2 text-sm text-stone-600">妈妈已记录 {motherRecordCount} 次</p>
              <p className="mt-1 text-sm text-stone-600">{motherWeightChange.text}</p>
            </article>
            <article className="rounded-2xl bg-stone-50 p-4">
              <h3 className="text-lg font-semibold text-stone-900">全家协作</h3>
              <p className="mt-2 text-sm text-stone-600">全家目标 {state.goals.length} 个</p>
              <p className="mt-1 text-sm text-stone-600">
                全家互动 {state.interactions.length} 次
              </p>
            </article>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-500">家庭分布</p>
              <h3 className="mt-1 text-xl font-semibold text-stone-900">谁在稳定推进</h3>
            </div>
            <p className="text-sm text-stone-500">按最近累计记录占比查看</p>
          </div>
          <div className="mt-5 space-y-3">
            {memberExecution.map((member) => (
              <article
                key={member.id}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-medium text-stone-900">{member.name}</p>
                    <p className="mt-1 text-sm text-stone-600">累计记录 {member.count} 次</p>
                  </div>
                  <p className="text-sm font-medium text-stone-700">{member.ratio}%</p>
                </div>
                <div className="mt-3 h-3 rounded-full bg-stone-200">
                  <div
                    className="h-3 rounded-full bg-pine"
                    style={{ width: `${Math.max(8, member.ratio)}%` }}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
