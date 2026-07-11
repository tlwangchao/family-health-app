import { FAMILY_MEMBERS } from "@/lib/constants";
import type { DailyRecord, FamilyGoal } from "@/lib/types";

type GoalRecord = {
  memberId: string;
  category: string;
};

export function buildGoalScopeLabel(scope: FamilyGoal["scope"]) {
  return scope === "family" ? "全家" : scope === "father" ? "爸爸" : "妈妈";
}

export function deriveGoalActions(goal: FamilyGoal): string[] {
  const scopeLabel = buildGoalScopeLabel(goal.scope);

  if (goal.title.includes("散步")) {
    return [
      `今天先安排 1 次${scopeLabel}散步`,
      "先确定谁来带头提醒出门",
      `本周目标还要推进 ${goal.targetCount} 次节奏`
    ];
  }

  if (goal.title.includes("记录")) {
    return [
      `今天先完成 1 次${scopeLabel}记录`,
      "先把最容易漏掉的一项补上",
      `本周目标按 ${goal.targetCount} 次继续推进`
    ];
  }

  if (goal.title.includes("饮食")) {
    return [
      `今天先把${scopeLabel}饮食记录补齐`,
      "先稳住一顿，再扩展到全天",
      `本周目标继续按 ${goal.targetCount} 次累计`
    ];
  }

  if (goal.title.includes("运动")) {
    return [
      `今天先完成 1 次${scopeLabel}运动`,
      "先把时段定下来，再执行",
      `本周目标还要累计 ${goal.targetCount} 次`
    ];
  }

  return [
    `今天先推进 1 次${scopeLabel}目标动作`,
    "先做最小的一步，把节奏带起来",
    `本周目标继续朝 ${goal.targetCount} 次推进`
  ];
}

function resolveGoalMemberIds(scope: FamilyGoal["scope"]) {
  if (scope === "family") {
    return ["father", "mother", "daughter-1", "daughter-2"];
  }

  return [scope];
}

function resolveGoalScopePriority(scope: FamilyGoal["scope"]) {
  return scope === "family" ? 2 : 1;
}

export function goalMatchesRecord(goal: FamilyGoal, record: DailyRecord) {
  const memberIds = resolveGoalMemberIds(goal.scope);
  const category = resolveGoalCategory(goal.title);

  if (!memberIds.includes(record.memberId)) {
    return false;
  }

  return category ? record.category === category : true;
}

export function resolveGoalCategory(title: string) {
  if (title.includes("散步") || title.includes("运动")) {
    return "workout";
  }

  if (title.includes("饮食")) {
    return "meal";
  }

  if (title.includes("体重") || title.includes("称重")) {
    return "weight";
  }

  return null;
}

export function resolveGoalCheckInMemberId(scope: FamilyGoal["scope"]) {
  if (scope === "family") {
    return "father";
  }

  return scope;
}

export function calculateGoalProgress(
  goal: FamilyGoal,
  records: GoalRecord[]
) {
  const memberIds = resolveGoalMemberIds(goal.scope);
  const category = resolveGoalCategory(goal.title);
  const completedCount = records.filter((record) => {
    if (!memberIds.includes(record.memberId)) {
      return false;
    }

    return category ? record.category === category : true;
  }).length;
  const safeTargetCount = Math.max(goal.targetCount, 1);
  const progressRatio = completedCount / safeTargetCount;
  const remainingCount = Math.max(goal.targetCount - completedCount, 0);

  const statusText =
    progressRatio >= 1
      ? "已达标"
      : progressRatio >= 0.7
        ? "接近达标"
        : progressRatio > 0
          ? "进行中"
          : "今天还没起步";
  const badgeClass =
    progressRatio >= 1
      ? "bg-pine/10 text-pine"
      : progressRatio >= 0.7
        ? "bg-amber-100 text-amber-700"
        : progressRatio > 0
          ? "bg-sky-100 text-sky-700"
          : "bg-rose-100 text-rose-700";

  return {
    completedCount,
    progressRatio,
    remainingCount,
    statusText,
    badgeClass
  };
}

export function buildGoalAssignments(goal: FamilyGoal, records: GoalRecord[]) {
  const category = resolveGoalCategory(goal.title);
  const memberIds = resolveGoalMemberIds(goal.scope);

  return FAMILY_MEMBERS.filter((member) => memberIds.includes(member.id)).map((member) => {
    const completedCount = records.filter((record) => {
      if (record.memberId !== member.id) {
        return false;
      }

      return category ? record.category === category : true;
    }).length;

    return {
      id: member.id,
      name: member.name,
      completedCount,
      text: completedCount > 0 ? `${member.name}：已完成 ${completedCount} 次` : `${member.name}：待接力`
    };
  });
}

export function buildGoalWeeklySummary(
  goal: FamilyGoal,
  records: GoalRecord[]
) {
  const assignments = buildGoalAssignments(goal, records);
  const leadingAssignment = [...assignments].sort(
    (left, right) => right.completedCount - left.completedCount
  )[0];

  if (!leadingAssignment || leadingAssignment.completedCount === 0) {
    const firstAssignment = assignments[0];

    return firstAssignment
      ? `当前还没人起步，先推动${firstAssignment.name}开始第一步。`
      : "当前还没人起步，先把第一步带起来。";
  }

  return `${leadingAssignment.name}正在带头，下一步继续把这条目标往前推。`;
}

export function buildRecordGoalFeedback(
  goals: FamilyGoal[],
  records: DailyRecord[],
  record: DailyRecord
) {
  const matchedGoal = goals
    .filter((goal) => goalMatchesRecord(goal, record))
    .sort((left, right) => {
      const leftProgress = calculateGoalProgress(left, records);
      const rightProgress = calculateGoalProgress(right, records);

      if (leftProgress.progressRatio !== rightProgress.progressRatio) {
        return leftProgress.progressRatio - rightProgress.progressRatio;
      }

      if (resolveGoalScopePriority(left.scope) !== resolveGoalScopePriority(right.scope)) {
        return resolveGoalScopePriority(left.scope) - resolveGoalScopePriority(right.scope);
      }

      return rightProgress.remainingCount - leftProgress.remainingCount;
    })[0];

  if (!matchedGoal) {
    return null;
  }

  const progress = calculateGoalProgress(matchedGoal, records);
  const actions = deriveGoalActions(matchedGoal);
  const nextStep =
    progress.remainingCount === 0 ? "这条目标已达标，今天继续保持住。" : actions[0];

  return {
    summary: `已推进 ${matchedGoal.title}，当前 ${progress.completedCount} / ${matchedGoal.targetCount} 次。`,
    nextStep
  };
}
