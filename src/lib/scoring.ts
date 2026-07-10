import type { DailyTask } from "@/lib/types";

export function calculateCompletion(tasks: DailyTask[]): number {
  if (tasks.length === 0) {
    return 0;
  }

  const completed = tasks.filter((task) => task.status === "done").length;

  return Math.round((completed / tasks.length) * 100);
}
