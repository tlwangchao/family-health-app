import { childTaskTemplates, parentTaskTemplates } from "@/lib/constants";
import type { DailyTask, FamilyMember } from "@/lib/types";

export function buildDailyTasks(member: FamilyMember, dateKey: string): DailyTask[] {
  const templates =
    member.mode === "weight-loss" ? parentTaskTemplates : childTaskTemplates;

  return templates.map((template) => ({
    id: `${dateKey}-${member.id}-${template.type}`,
    memberId: member.id,
    dateKey,
    type: template.type,
    title: template.title,
    status: "pending"
  }));
}
