import { FAMILY_MEMBERS } from "@/lib/constants";
import type { DailyTaskType, FamilyDashboardState, FamilyMember } from "@/lib/types";

type EncourageReason =
  | "weigh-in"
  | "meal-log"
  | "habit-check"
  | "workout"
  | "hydration"
  | "sleep"
  | "generic";

const encouragementCopy: Record<
  string,
  Partial<Record<EncourageReason, string[]>> & { generic: string[] }
> = {
  father: {
    "weigh-in": [
      "爸爸，先上秤记一下，今天这一步你带个头。",
      "爸爸，先把体重记上，今天的节奏你先拉起来。",
      "爸爸，先完成称重这一下，后面全家更容易跟上。"
    ],
    "meal-log": [
      "爸爸，这顿先记上，节奏一稳后面就顺了。",
      "爸爸，先把这顿记下来，今天推进会更扎实。",
      "爸爸，饮食先补记录，后面几步就好接着做了。"
    ],
    "workout": [
      "爸爸，今天先把运动顶上，后面就更好推进了。",
      "爸爸，先把运动做掉，今天这一轮就稳了。",
      "爸爸，运动先完成，今天的进度就有底了。"
    ],
    "hydration": [
      "爸爸，先把水补够，状态稳了更容易坚持。",
      "爸爸，今天先把喝水跟上，身体状态会更在线。",
      "爸爸，先补够水，后面的执行会更轻松。"
    ],
    "sleep": [
      "爸爸，今晚早点休息，明天继续把节奏带起来。",
      "爸爸，今晚先早点睡，明天状态更好继续推进。",
      "爸爸，先把休息稳住，明天更容易把全家带起来。"
    ],
    generic: [
      "爸爸，今天先推进一小步，全家跟着你往前走。",
      "爸爸，今天先把第一步做出来，后面大家更好跟上。",
      "爸爸，你先往前走一步，今天这轮就好带了。"
    ]
  },
  mother: {
    "weigh-in": [
      "妈妈，先把今天体重记下，我们稳稳把节奏接回来。",
      "妈妈，今天先记一下体重，慢慢来，节奏会回来的。",
      "妈妈，先把称重补上，今天就算稳稳开了个头。"
    ],
    "meal-log": [
      "妈妈，今天这顿先记上，慢一点也没关系，我们稳稳来。",
      "妈妈，先把这顿记下来，今天就已经往前走了一步。",
      "妈妈，饮食先记上，不着急，我们按自己的节奏来。"
    ],
    "workout": [
      "妈妈，今天先活动一下，身体舒服了心里也更稳。",
      "妈妈，先动一动，今天的状态会慢慢顺起来。",
      "妈妈，今天先做一点运动，后面心里会更踏实。"
    ],
    "hydration": [
      "妈妈，今天喝水再补一补，整天状态会更顺一点。",
      "妈妈，先把水喝够，今天身体会舒服很多。",
      "妈妈，今天先补足喝水，小节奏就稳住了。"
    ],
    "sleep": [
      "妈妈，今晚早点睡，我们明天继续稳稳往前。",
      "妈妈，今晚先早点休息，明天再轻轻松松接上。",
      "妈妈，先把睡眠顾好，明天状态自然会回来。"
    ],
    generic: [
      "妈妈，今天先照顾好自己，稳稳往前就很好。",
      "妈妈，今天先完成一小步，慢慢来就已经很好了。",
      "妈妈，先把手头这一项做好，今天就算稳住了。"
    ]
  },
  "daughter-1": {
    "habit-check": [
      "芊洋，今天先把健康小任务完成，你自己定的小目标很快就能做到。",
      "芊洋，先把今天这项小任务拿下，你会看到自己越来越稳。",
      "芊洋，今天先把这一步做完，你离自己的目标又近一点了。"
    ],
    generic: [
      "芊洋，今天先完成一小步，你会看到自己越来越稳。",
      "芊洋，先把今天的第一步做好，后面会越来越顺。",
      "芊洋，今天先推进一点点，你会发现自己很有节奏。"
    ]
  },
  "daughter-2": {
    "habit-check": [
      "梓阳，先把今天的小任务打卡，我们来轻松拿下一分。",
      "梓阳，今天先完成这个小关卡，我们马上就能过关啦。",
      "梓阳，先把今天的小任务点亮，我们轻轻松松拿下它。"
    ],
    generic: [
      "梓阳，今天先动一下，像闯关一样把它完成。",
      "梓阳，先做今天这一小步，我们像玩游戏一样过关。",
      "梓阳，今天先把这项任务拿下，轻轻松松就赢一分。"
    ]
  }
};

function findMember(memberId: string): FamilyMember | undefined {
  return FAMILY_MEMBERS.find((member) => member.id === memberId);
}

function pickMessage(messages: string[], rotationKey: string): string {
  const hash = Array.from(rotationKey).reduce((total, char) => total + char.charCodeAt(0), 0);

  return messages[hash % messages.length];
}

export function resolveEncourageReasonFromTask(taskType?: DailyTaskType): EncourageReason {
  switch (taskType) {
    case "weigh-in":
    case "meal-log":
    case "habit-check":
    case "workout":
    case "hydration":
    case "sleep":
      return taskType;
    default:
      return "generic";
  }
}

export function resolveEncourageReasonFromState(
  state: FamilyDashboardState,
  memberId: string,
  dateKey = "2026-07-10"
): EncourageReason {
  const member = findMember(memberId);
  const todayRecords = state.records.filter(
    (record) => record.memberId === memberId && record.dateKey === dateKey
  );

  if (member?.mode === "healthy-participation") {
    return "habit-check";
  }

  if (!todayRecords.some((record) => record.category === "weight")) {
    return "weigh-in";
  }

  if (!todayRecords.some((record) => record.category === "meal")) {
    return "meal-log";
  }

  return "generic";
}

export function buildEncouragementMessage(
  memberId: string,
  reason: EncourageReason,
  dateKey = "2026-07-10"
): string {
  const member = findMember(memberId);
  const memberCopy = encouragementCopy[memberId];
  const rotationKey = `${dateKey}-${memberId}-${reason}`;

  if (memberCopy) {
    return pickMessage(memberCopy[reason] ?? memberCopy.generic, rotationKey);
  }

  if (member?.role === "daughter") {
    return `${member.name.slice(1)}，今天先动一下，跟着大家一起完成小目标。`;
  }

  return `${member?.role === "father" ? "爸爸" : "妈妈"}，今天再往前走一步，全家都在陪你。`;
}

export function resolveSuggestedEncourageTarget(
  state: FamilyDashboardState,
  memberId: string,
  dateKey = "2026-07-10"
) {
  return FAMILY_MEMBERS.filter((member) => member.id !== memberId)
    .map((member) => ({
      member,
      count: state.records.filter(
        (record) => record.memberId === member.id && record.dateKey === dateKey
      ).length
    }))
    .sort((left, right) => left.count - right.count)[0]?.member;
}
