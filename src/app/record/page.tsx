import React from "react";
import { AppShell } from "@/components/app-shell";
import { RecordForm } from "@/components/record/record-form";

export default function RecordPage() {
  return (
    <AppShell title="记录">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-sm text-stone-500">快速记录</p>
        <h2 className="mt-2 text-2xl font-semibold text-stone-900">
          一分钟完成今天的关键记录
        </h2>
        <div className="mt-6">
          <RecordForm />
        </div>
      </section>
    </AppShell>
  );
}
