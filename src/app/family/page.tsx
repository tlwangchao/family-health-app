import React from "react";
import { AppShell } from "@/components/app-shell";
import { FAMILY_MEMBERS } from "@/lib/constants";

export default function FamilyPage() {
  return (
    <AppShell title="家庭">
      <div className="space-y-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-sm text-stone-500">家庭互动</p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-900">
            今天给家人一点推动力
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {FAMILY_MEMBERS.map((member) => (
              <article key={member.id} className="rounded-2xl bg-fog p-4">
                <h3 className="text-lg font-semibold text-stone-900">{member.name}</h3>
                <p className="mt-2 text-sm text-stone-600">
                  {member.mode === "weight-loss" ? "提醒记录、鼓励坚持" : "参与家庭健康挑战"}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
