import { FAMILY_MEMBERS } from "@/lib/constants";
import type { DailyTask, FamilyDashboardState } from "@/lib/types";

export function calculateCompletion(tasks: DailyTask[]): number {
  if (tasks.length === 0) {
    return 0;
  }

  const completed = tasks.filter((task) => task.status === "done").length;

  return Math.round((completed / tasks.length) * 100);
}

function extractMemberIdFromTaskId(taskId: string, dateKey: string): string | null {
  const matchedMember = FAMILY_MEMBERS.find((member) =>
    taskId.startsWith(`${dateKey}-${member.id}-`)
  );

  return matchedMember?.id ?? null;
}

function buildRecentDateKeys(dateKey: string, days: number): string[] {
  const baseDate = new Date(`${dateKey}T00:00:00`);

  return Array.from({ length: days }, (_, index) => {
    const currentDate = new Date(baseDate);
    currentDate.setDate(baseDate.getDate() - index);

    return currentDate.toISOString().slice(0, 10);
  });
}

function calculateMissingRecordStreak(
  state: FamilyDashboardState,
  memberId: string,
  dateKey: string,
  maxDays = 2
): number {
  const recentDateKeys = buildRecentDateKeys(dateKey, maxDays);
  let streak = 0;

  for (const currentDateKey of recentDateKeys) {
    const hasRecord = state.records.some(
      (record) => record.memberId === memberId && record.dateKey === currentDateKey
    );

    if (hasRecord) {
      break;
    }

    streak += 1;
  }

  return streak;
}

export function calculateFamilyHeat(
  state: FamilyDashboardState,
  dateKey = "2026-07-10"
): {
  score: number;
  status: string;
  executionCount: number;
  interactionCount: number;
  activeMemberCount: number;
} {
  const todayRecords = state.records.filter((record) => record.dateKey === dateKey);
  const todayCompletedTaskIds = state.completedTaskIds.filter((taskId) =>
    taskId.startsWith(`${dateKey}-`)
  );
  const executionCount = Math.max(todayRecords.length, todayCompletedTaskIds.length);
  const interactionCount = state.interactions.length;
  const interactionPoints = state.interactions.reduce((total, interaction) => {
    return total + (interaction.type === "encourage" ? 10 : 6);
  }, 0);
  const activeMemberIds = new Set<string>();

  todayRecords.forEach((record) => activeMemberIds.add(record.memberId));
  todayCompletedTaskIds.forEach((taskId) => {
    const memberId = extractMemberIdFromTaskId(taskId, dateKey);

    if (memberId) {
      activeMemberIds.add(memberId);
    }
  });
  state.interactions.forEach((interaction) => {
    activeMemberIds.add(interaction.memberId);

    if (interaction.targetMemberId) {
      activeMemberIds.add(interaction.targetMemberId);
    }
  });

  const score = Math.min(
    100,
    executionCount * 8 + interactionPoints + activeMemberIds.size * 5
  );
  const status =
    score >= 75 ? "全家配合很好" : score >= 40 ? "推进稳定" : "还需要带动";

  return {
    score,
    status,
    executionCount,
    interactionCount,
    activeMemberCount: activeMemberIds.size
  };
}

export function calculateMemberLeaderboard(
  state: FamilyDashboardState,
  dateKey = "2026-07-10"
): Array<{
  memberId: string;
  name: string;
  score: number;
  label: string;
  executionCount: number;
  encourageCount: number;
  remindCount: number;
}> {
  return FAMILY_MEMBERS.map((member) => {
    const todayRecords = state.records.filter(
      (record) => record.memberId === member.id && record.dateKey === dateKey
    );
    const todayCompletedTaskIds = state.completedTaskIds.filter((taskId) =>
      taskId.startsWith(`${dateKey}-${member.id}-`)
    );
    const memberInteractions = state.interactions.filter(
      (interaction) => interaction.memberId === member.id
    );
    const encourageCount = memberInteractions.filter(
      (interaction) => interaction.type === "encourage"
    ).length;
    const remindCount = memberInteractions.filter(
      (interaction) => interaction.type === "remind"
    ).length;
    const executionCount = Math.max(todayRecords.length, todayCompletedTaskIds.length);
    const score = executionCount * 8 + encourageCount * 10 + remindCount * 6;
    let label = "待带动";

    if (executionCount >= 2) {
      label = "坚持型成员";
    } else if (encourageCount > 0) {
      label = "鼓励型成员";
    } else if (remindCount > 0) {
      label = "推进型成员";
    } else if (score > 0) {
      label = "参与中";
    }

    return {
      memberId: member.id,
      name: member.name,
      score,
      label,
      executionCount,
      encourageCount,
      remindCount
    };
  }).sort((left, right) => right.score - left.score);
}

export function calculateWeeklyChampion(
  state: FamilyDashboardState,
  dateKey = "2026-07-10"
): {
  memberId: string | null;
  name: string;
  score: number;
  label: string;
  message: string;
} {
  const leaderboard = calculateMemberLeaderboard(state, dateKey);
  const champion = leaderboard[0];

  if (!champion) {
    return {
      memberId: null,
      name: "全家",
      score: 0,
      label: "待启动",
      message: "今天先完成第一条健康记录，把全家状态带起来。"
    };
  }

  return {
    memberId: champion.memberId,
    name: champion.name,
    score: champion.score,
    label: champion.label,
    message:
      champion.score > 0
        ? `${champion.name}现在领跑，全家再跟上一步，今天的节奏就能稳住。`
        : "今天先完成第一条健康记录，把全家状态带起来。"
  };
}

export function calculateSupportTarget(
  state: FamilyDashboardState,
  dateKey = "2026-07-10"
): {
  memberId: string | null;
  name: string;
  message: string;
} {
  const leaderboard = calculateMemberLeaderboard(state, dateKey);
  const champion = leaderboard[0];
  const staleCandidates = FAMILY_MEMBERS.filter((member) => member.id !== champion?.memberId)
    .map((member) => ({
      memberId: member.id,
      name: member.name,
      score: leaderboard.find((item) => item.memberId === member.id)?.score ?? 0,
      missingRecordStreak: calculateMissingRecordStreak(state, member.id, dateKey)
    }))
    .filter((member) => member.missingRecordStreak >= 2)
    .sort((left, right) => {
      if (right.missingRecordStreak !== left.missingRecordStreak) {
        return right.missingRecordStreak - left.missingRecordStreak;
      }

      if (left.score !== right.score) {
        return left.score - right.score;
      }

      return (
        FAMILY_MEMBERS.findIndex((member) => member.id === left.memberId) -
        FAMILY_MEMBERS.findIndex((member) => member.id === right.memberId)
      );
    })[0];
  const trailingMember = staleCandidates ?? leaderboard
    .filter((member) => member.memberId !== champion?.memberId)
    .sort((left, right) => {
      if (left.score !== right.score) {
        return left.score - right.score;
      }

      return (
        FAMILY_MEMBERS.findIndex((member) => member.id === left.memberId) -
        FAMILY_MEMBERS.findIndex((member) => member.id === right.memberId)
      );
    })[0];

  if (!champion || !trailingMember || trailingMember.memberId === champion.memberId) {
    return {
      memberId: null,
      name: "全家",
      message: "今天先把第一条记录做出来，再开始互相带动。"
    };
  }

  return {
    memberId: trailingMember.memberId,
    name: trailingMember.name,
    message:
      staleCandidates?.memberId === trailingMember.memberId
        ? `${trailingMember.name}已经连续两天没记录了，${champion.name}先去打个气。`
        : `${champion.name}先给${trailingMember.name}打个气，把今天第一步带起来。`
  };
}
