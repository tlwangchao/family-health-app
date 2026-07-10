import type { DailyTaskType, FamilyMember } from "@/lib/types";

export const FAMILY_MEMBERS: FamilyMember[] = [
  { id: "father", name: "王超", role: "father", mode: "weight-loss" },
  { id: "mother", name: "杨超", role: "mother", mode: "weight-loss" },
  { id: "daughter-1", name: "王芊洋", role: "daughter", mode: "healthy-participation" },
  { id: "daughter-2", name: "王梓阳", role: "daughter", mode: "healthy-participation" }
];

export const parentTaskTemplates: Array<{ type: DailyTaskType; title: string }> = [
  { type: "weigh-in", title: "晨起称重" },
  { type: "meal-log", title: "记录三餐" },
  { type: "workout", title: "完成运动" },
  { type: "hydration", title: "喝水达标" },
  { type: "sleep", title: "按时睡觉" },
  { type: "encourage-family", title: "鼓励家人" }
];

export const childTaskTemplates: Array<{ type: DailyTaskType; title: string }> = [
  { type: "habit-check", title: "完成健康习惯" },
  { type: "encourage-family", title: "鼓励家人" }
];
